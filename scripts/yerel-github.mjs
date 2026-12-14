#!/usr/bin/env node
/**
 * YEREL TEST İÇİN GitHub API benzetimi (yalnızca 127.0.0.1). Üretimde KULLANILMAZ.
 *
 * İçerik API'sinin (public/cms-api) kullandığı uç noktaları, gerçek bir yerel git deposu
 * (.yerel-test/depo.git) üzerinde git komutlarıyla uygular:
 *   POST  /app/installations/:id/access_tokens   (JWT RS256 imzası açık anahtarla doğrulanır)
 *   GET   /repos/:o/:r/git/ref/heads/:dal
 *   GET   /repos/:o/:r/git/commits/:sha
 *   GET   /repos/:o/:r/git/trees/:sha?recursive=1
 *   GET   /repos/:o/:r/git/blobs/:sha
 *   POST  /repos/:o/:r/git/blobs | /git/trees | /git/commits
 *   PATCH /repos/:o/:r/git/refs/heads/:dal        (yalnızca ileri sarma; force reddedilir)
 *   GET   /repos/:o/:r/actions/runs?head_sha=
 *   GET   /repos/:o/:r/actions/runs/:id/jobs
 *
 * Dal her ilerlediğinde "yayın" benzetimi çalışır: commit dışa aktarılır, içerik doğrulayıcı
 * (scripts/icerik-dogrula.mjs) çalıştırılır; başarılıysa content/ ve public/uploads/ bu
 * proje klasörüne eşitlenir (localhost:3001'deki site güncellenir), başarısızsa site eski
 * hâlinde kalır. Gerçek GitHub Actions + FTP yayını bu betikte YOKTUR.
 *
 * Test yardımcıları (yalnızca yerel): POST /_test/yaris, POST /_test/yukleme-hatasi, GET /_test/istekler, POST /_test/sifirla-gunluk
 */
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEST = path.join(KOK, ".yerel-test");
const DEPO = path.join(TEST, "depo.git");
const AYAR = JSON.parse(fs.readFileSync(path.join(TEST, "github-benzetim.json"), "utf8"));
const ACIK_ANAHTAR = fs.readFileSync(path.join(TEST, "github-app.pub.pem"), "utf8");
const PORT = Number(process.env.PORT || 8092);
const GUNLUK = path.join(TEST, "github-istekleri.log");

const anahtarlar = new Map(); // token → { bitis, izinler }
const calismalar = new Map(); // commit sha → { kimlik, durum, sonuc, basarisizIs }
let calismaSayaci = 1000;
let yuklemeHatasi = false; // test: bir sonraki yayın "Hostinger'a yükle" işinde başarısız olsun
let yaris = null; // bir sonraki PATCH'ten önce yapılacak "başka biri commit'ledi" benzetimi

function git(args, girdi, ek = {}) {
  return execFileSync("git", ["--git-dir", DEPO, ...args], {
    input: girdi,
    env: { ...process.env, ...ek },
    maxBuffer: 64 * 1024 * 1024,
  });
}
const gitMetin = (args, girdi, ek) => git(args, girdi, ek).toString("utf8").trim();
const SHA = /^[0-9a-f]{40}$/;

function gunluk(satir) {
  fs.appendFileSync(GUNLUK, JSON.stringify({ zaman: new Date().toISOString(), ...satir }) + "\n");
}

function b64url(s) {
  return Buffer.from(s, "base64url");
}

function jwtDogrula(jwt) {
  const [b, g, i] = String(jwt || "").split(".");
  if (!b || !g || !i) return "JWT biçimi geçersiz";
  const baslik = JSON.parse(b64url(b).toString());
  if (baslik.alg !== "RS256") return "alg RS256 değil";
  const ok = crypto.verify("RSA-SHA256", Buffer.from(`${b}.${g}`), ACIK_ANAHTAR, b64url(i));
  if (!ok) return "imza geçersiz";
  const govde = JSON.parse(b64url(g).toString());
  const simdi = Math.floor(Date.now() / 1000);
  if (String(govde.iss) !== String(AYAR.app_id)) return "iss yanlış";
  if (!(govde.exp > simdi) || govde.exp - govde.iat > 660) return "süre geçersiz";
  return null;
}

function yanit(res, durum, veri) {
  res.writeHead(durum, { "content-type": "application/json; charset=utf-8" });
  res.end(veri === undefined ? "" : JSON.stringify(veri));
}

function dalBasi() {
  return gitMetin(["rev-parse", `refs/heads/${AYAR.dal}`]);
}

function yayinBenzetimi(sha) {
  const kimlik = ++calismaSayaci;
  calismalar.set(sha, { kimlik, durum: "in_progress", sonuc: null });
  const hedef = fs.mkdtempSync(path.join(TEST, "yayin-"));
  const bitir = (sonuc, not, basarisizIs = sonuc === "failure" ? "Derle ve doğrula" : null) => {
    calismalar.set(sha, { kimlik, durum: "completed", sonuc, basarisizIs });
    gunluk({ yayin: sha.slice(0, 7), sonuc, not });
    fs.rmSync(hedef, { recursive: true, force: true });
  };
  try {
    const arsiv = git(["archive", "--format=tar", sha]);
    execFileSync("tar", ["-x", "-C", hedef], { input: arsiv, maxBuffer: 256 * 1024 * 1024 });
    fs.symlinkSync(path.join(KOK, "node_modules"), path.join(hedef, "node_modules"));
  } catch (e) {
    bitir("failure", "dışa aktarılamadı");
    return;
  }
  const p = spawn(process.execPath, ["scripts/icerik-dogrula.mjs"], { cwd: hedef, stdio: ["ignore", "pipe", "pipe"] });
  let cikti = "";
  p.stdout.on("data", (d) => (cikti += d));
  p.stderr.on("data", (d) => (cikti += d));
  p.on("close", (kod) => {
    if (kod !== 0) {
      fs.writeFileSync(path.join(TEST, `yayin-${sha.slice(0, 7)}.log`), cikti);
      bitir("failure", "içerik doğrulaması başarısız; site eski hâliyle kalır");
      return;
    }
    // Yalnızca en güncel commit "yayınlanır" (eski bir çalışma yenisini ezmesin).
    if (dalBasi() !== sha) {
      bitir("cancelled", "daha yeni commit var");
      return;
    }
    if (yuklemeHatasi) {
      yuklemeHatasi = false;
      bitir("failure", "benzetim: FTP yüklemesi yarıda kaldı", "Hostinger'a yükle");
      return;
    }
    try {
      for (const klasor of ["content", "public/uploads"]) {
        execFileSync("rsync", ["-a", "--delete", `${path.join(hedef, klasor)}/`, `${path.join(KOK, klasor)}/`]);
      }
      bitir("success", "content/ ve public/uploads/ yerel siteye eşitlendi");
    } catch (e) {
      bitir("failure", "eşitleme başarısız");
    }
  });
}

async function govdeOku(req) {
  const parcalar = [];
  let boyut = 0;
  for await (const p of req) {
    boyut += p.length;
    if (boyut > 64 * 1024 * 1024) throw new Error("çok büyük");
    parcalar.push(p);
  }
  const ham = Buffer.concat(parcalar).toString("utf8");
  return ham ? JSON.parse(ham) : {};
}

function agacOlustur(taban, girdiler) {
  const index = path.join(TEST, `index-${crypto.randomBytes(6).toString("hex")}`);
  const ek = { GIT_INDEX_FILE: index };
  try {
    git(["read-tree", taban], undefined, ek);
    for (const g of girdiler) {
      if (typeof g.path !== "string" || g.path.startsWith("/") || g.path.includes("..")) throw new Error("yol");
      // GitHub'daki gibi sha: null → dosya silinir (çıplak depoda --index-info ile)
      if (g.sha === null) git(["update-index", "--index-info"], `0 ${"0".repeat(40)}\t${g.path}\n`, ek);
      else {
        if (!SHA.test(g.sha) || g.mode !== "100644" || g.type !== "blob") throw new Error("girdi");
        git(["update-index", "--add", "--cacheinfo", `100644,${g.sha},${g.path}`], undefined, ek);
      }
    }
    return gitMetin(["write-tree"], undefined, ek);
  } finally {
    fs.rmSync(index, { force: true });
  }
}

const sunucu = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const yol = url.pathname;
  let durum = 0;
  const yetki = String(req.headers.authorization || "");
  const gonder = (d, v) => {
    durum = d;
    yanit(res, d, v);
  };
  try {
    // ── test yardımcıları ──
    if (yol === "/_test/yukleme-hatasi" && req.method === "POST") {
      yuklemeHatasi = true;
      return gonder(200, { tamam: true });
    }
    if (yol === "/_test/yaris" && req.method === "POST") {
      yaris = await govdeOku(req);
      return gonder(200, { tamam: true });
    }
    if (yol === "/_test/istekler") {
      return gonder(200, fs.existsSync(GUNLUK) ? fs.readFileSync(GUNLUK, "utf8").trim().split("\n").filter(Boolean).map((s) => JSON.parse(s)) : []);
    }
    if (yol === "/_test/sifirla-gunluk" && req.method === "POST") {
      fs.writeFileSync(GUNLUK, "");
      return gonder(200, { tamam: true });
    }

    const m0 = yol.match(/^\/app\/installations\/(\d+)\/access_tokens$/);
    if (m0 && req.method === "POST") {
      const hata = yetki.startsWith("Bearer ") ? jwtDogrula(yetki.slice(7)) : "Bearer yok";
      if (hata) return gonder(401, { message: "A JSON web token could not be decoded", ayrinti: hata });
      if (m0[1] !== String(AYAR.kurulum_id)) return gonder(404, { message: "Not Found" });
      const g = await govdeOku(req);
      const izin = g.permissions || {};
      const fazla = Object.keys(izin).filter((k) => !["contents", "actions"].includes(k));
      if (fazla.length || (izin.actions && izin.actions !== "read")) return gonder(422, { message: "izin fazla" });
      if (JSON.stringify(g.repositories) !== JSON.stringify([AYAR.depo])) return gonder(422, { message: "depo kısıtı yok" });
      const token = "ghs_yerel" + crypto.randomBytes(16).toString("hex");
      const bitis = new Date(Date.now() + 3600e3);
      anahtarlar.set(token, { bitis: bitis.getTime(), izinler: izin });
      return gonder(201, { token, expires_at: bitis.toISOString(), permissions: izin, repository_selection: "selected" });
    }

    const m = yol.match(/^\/repos\/([^/]+)\/([^/]+)(\/.*)$/);
    if (!m) return gonder(404, { message: "Not Found" });
    const t = anahtarlar.get(yetki.replace(/^token /, ""));
    if (!yetki.startsWith("token ") || !t || t.bitis < Date.now()) return gonder(401, { message: "Bad credentials" });
    if (m[1] !== AYAR.sahip || m[2] !== AYAR.depo) return gonder(404, { message: "Not Found" });
    const alt = m[3];
    const yaz = req.method !== "GET";
    if (yaz && t.izinler.contents !== "write") return gonder(403, { message: "Resource not accessible by integration" });

    let mm;
    if (req.method === "GET" && (mm = alt.match(/^\/git\/ref\/heads\/(.+)$/))) {
      if (mm[1] !== AYAR.dal) return gonder(404, { message: "Not Found" });
      return gonder(200, { ref: `refs/heads/${AYAR.dal}`, object: { sha: dalBasi(), type: "commit" } });
    }
    if (req.method === "GET" && (mm = alt.match(/^\/git\/commits\/([0-9a-f]{40})$/))) {
      const ham = gitMetin(["cat-file", "commit", mm[1]]);
      const agac = ham.match(/^tree ([0-9a-f]{40})/m)[1];
      return gonder(200, { sha: mm[1], tree: { sha: agac } });
    }
    if (req.method === "GET" && (mm = alt.match(/^\/git\/trees\/([0-9a-f]{40})$/))) {
      const satirlar = gitMetin(["ls-tree", "-r", "-l", "-z", mm[1]]).split("\0").filter(Boolean);
      const tree = satirlar.map((s) => {
        const [bilgi, p] = s.split("\t");
        const [mode, type, sha, size] = bilgi.split(/\s+/);
        return { path: p, mode, type, sha, size: Number(size) };
      });
      return gonder(200, { sha: mm[1], tree, truncated: false });
    }
    if (req.method === "GET" && (mm = alt.match(/^\/git\/blobs\/([0-9a-f]{40})$/))) {
      const bayt = git(["cat-file", "blob", mm[1]]);
      return gonder(200, { sha: mm[1], content: bayt.toString("base64").replace(/(.{60})/g, "$1\n"), encoding: "base64", size: bayt.length });
    }
    if (req.method === "POST" && alt === "/git/blobs") {
      const g = await govdeOku(req);
      if (g.encoding !== "base64") return gonder(422, { message: "encoding" });
      const sha = gitMetin(["hash-object", "-w", "--stdin"], Buffer.from(g.content, "base64"));
      return gonder(201, { sha });
    }
    if (req.method === "POST" && alt === "/git/trees") {
      const g = await govdeOku(req);
      try {
        return gonder(201, { sha: agacOlustur(g.base_tree, g.tree || []) });
      } catch (e) {
        return gonder(422, { message: "GitRPC::BadObjectState" });
      }
    }
    if (req.method === "POST" && alt === "/git/commits") {
      const g = await govdeOku(req);
      if (!SHA.test(g.tree) || !Array.isArray(g.parents) || g.parents.length !== 1) return gonder(422, { message: "commit" });
      const a = g.author || {};
      const sha = gitMetin(["commit-tree", g.tree, "-p", g.parents[0], "-F", "-"], g.message, {
        GIT_AUTHOR_NAME: a.name || "bot",
        GIT_AUTHOR_EMAIL: a.email || "bot@example.invalid",
        GIT_COMMITTER_NAME: "arge-panel[bot]",
        GIT_COMMITTER_EMAIL: "bot@users.noreply.github.com",
      });
      return gonder(201, { sha });
    }
    if (req.method === "PATCH" && (mm = alt.match(/^\/git\/refs\/heads\/(.+)$/))) {
      const g = await govdeOku(req);
      if (mm[1] !== AYAR.dal || !SHA.test(g.sha)) return gonder(422, { message: "ref" });
      if (g.force === true) {
        gunluk({ uyari: "FORCE PUSH DENEMESİ" });
        return gonder(422, { message: "force kapalı (benzetim)" });
      }
      if (yaris) {
        // Başka birinin aynı anda commit'lediğini benzet: dal, PATCH'ten hemen önce ilerler.
        const y = yaris;
        yaris = null;
        const once = dalBasi();
        const agac = agacOlustur(gitMetin(["rev-parse", `${once}^{tree}`]), [
          { path: y.path, mode: "100644", type: "blob", sha: gitMetin(["hash-object", "-w", "--stdin"], y.icerik) },
        ]);
        const dis = gitMetin(["commit-tree", agac, "-p", once, "-m", "Dış değişiklik (yarış benzetimi)"], undefined, {
          GIT_AUTHOR_NAME: "Baska Kisi", GIT_AUTHOR_EMAIL: "baska@example.invalid",
          GIT_COMMITTER_NAME: "Baska Kisi", GIT_COMMITTER_EMAIL: "baska@example.invalid",
        });
        git(["update-ref", `refs/heads/${AYAR.dal}`, dis, once]);
        gunluk({ yaris: y.path, dis: dis.slice(0, 7) });
      }
      const eski = dalBasi();
      try {
        git(["merge-base", "--is-ancestor", eski, g.sha]);
      } catch {
        return gonder(422, { message: "Update is not a fast forward" });
      }
      try {
        git(["update-ref", `refs/heads/${AYAR.dal}`, g.sha, eski]);
      } catch {
        return gonder(422, { message: "Reference cannot be updated" });
      }
      yayinBenzetimi(g.sha);
      return gonder(200, { ref: `refs/heads/${AYAR.dal}`, object: { sha: g.sha } });
    }
    if (req.method === "GET" && alt === "/actions/runs") {
      if (!t.izinler.actions) return gonder(403, { message: "Resource not accessible by integration" });
      const sha = url.searchParams.get("head_sha");
      const c = calismalar.get(sha);
      return gonder(200, {
        total_count: c ? 1 : 0,
        workflow_runs: c
          ? [{ id: c.kimlik, name: "Siteyi yayınla (benzetim)", head_sha: sha, status: c.durum, conclusion: c.sonuc, html_url: "http://127.0.0.1/benzetim" }]
          : [],
      });
    }
    const isYolu = req.method === "GET" && alt.match(/^\/actions\/runs\/(\d+)\/jobs$/);
    if (isYolu) {
      if (!t.izinler.actions) return gonder(403, { message: "Resource not accessible by integration" });
      const c = [...calismalar.values()].find((x) => x.kimlik === Number(isYolu[1]));
      if (!c) return gonder(404, { message: "Not Found" });
      const sonuc = (ad) => (c.durum !== "completed" ? null : c.basarisizIs === ad ? "failure" : c.basarisizIs === "Derle ve doğrula" ? "skipped" : c.sonuc);
      return gonder(200, { total_count: 2, jobs: ["Derle ve doğrula", "Hostinger'a yükle"].map((ad) => ({ name: ad, conclusion: sonuc(ad) })) });
    }
    return gonder(404, { message: "Not Found" });
  } catch (e) {
    return gonder(500, { message: "benzetim hatası" });
  } finally {
    gunluk({ yontem: req.method, yol: yol.replace(/[0-9a-f]{40}/g, "…"), durum, yetki: yetki ? yetki.split(" ")[0] : "yok" });
  }
});

sunucu.listen(PORT, "127.0.0.1", () => console.log(`GitHub benzetimi: http://127.0.0.1:${PORT} (depo: ${path.relative(KOK, DEPO)})`));
