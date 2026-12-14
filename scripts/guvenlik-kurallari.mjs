/**
 * Yayınlanan sitedeki güvenlik yapılandırmasının asgari kuralları.
 *
 * Hem kaynak (public/) hem derlenmiş çıktı (out/) için kullanılır:
 *   - scripts/icerik-dogrula.mjs  → public/   (derleme öncesi)
 *   - scripts/yayin-dogrula.mjs   → out/      (derleme sonrası, FTP yüklemesinden önce)
 * Bir kural sağlanmazsa yayın durur; canlı site önceki hâliyle kalır.
 *
 * Özellikle public/uploads/.htaccess: panelden yüklenen dosyaların bulunduğu
 * klasörde betik çalıştırılmasını engeller. Bu dosya silinir veya zayıflatılırsa
 * site yayınlanmaz.
 */
import fs from "node:fs";
import path from "node:path";

const KURALLAR = [
  {
    dosya: "uploads/.htaccess",
    aciklama: "yükleme klasöründe betik çalıştırma engeli",
    gerekli: [
      { ara: /^\s*Options\s+-Indexes/m, ad: "Options -Indexes (klasör listeleme kapalı)" },
      { ara: /^\s*RemoveHandler\s+.*\.php/m, ad: "RemoveHandler .php (PHP çalıştırma kapalı)" },
      { ara: /php_flag\s+engine\s+off/, ad: "php_flag engine off" },
      { ara: /<FilesMatch\s+"[^"]*php[^"]*">[\s\S]*?(Require all denied|Deny from all)[\s\S]*?<\/FilesMatch>/, ad: "betik dosyalarına erişim engeli (FilesMatch … denied)" },
      { ara: /X-Content-Type-Options\s+"nosniff"/, ad: "X-Content-Type-Options nosniff" },
    ],
  },
  {
    dosya: "admin/.htaccess",
    aciklama: "yönetim paneli başlıkları",
    gerekli: [
      { ara: /AddType\s+text\/yaml\s+\.yml/, ad: "AddType text/yaml .yml (panel ayarları doğru türde sunulmalı)" },
      { ara: /X-Robots-Tag\s+"noindex/, ad: "X-Robots-Tag noindex (panel arama motorlarına kapalı)" },
      { ara: /^\s*Options\s+-Indexes/m, ad: "Options -Indexes" },
    ],
  },
  {
    dosya: "cms-api/.htaccess",
    aciklama: "panel içerik API'si: yalnızca index.php erişilebilir",
    gerekli: [
      { ara: /^\s*Options\s+-Indexes/m, ad: "Options -Indexes" },
      { ara: /^\s*Require all denied/m, ad: "index.php dışındaki dosyalara erişim engeli (Require all denied)" },
      { ara: /<Files\s+"index\.php">\s*Require all granted\s*<\/Files>/, ad: "yalnızca index.php'ye izin" },
      { ara: /X-Robots-Tag\s+"noindex/, ad: "X-Robots-Tag noindex" },
    ],
  },
  {
    dosya: "cms-api/_lib/.htaccess",
    aciklama: "API kütüphane klasörü web'den kapalı",
    gerekli: [{ ara: /^\s*Require all denied/m, ad: "Require all denied" }],
  },
];

/* Yalnızca bu PHP dosyaları yayınlanabilir: iletişim formu ve panel içerik API'si.
   API'de web'den çağrılabilen tek dosya cms-api/index.php'dir; _lib/ .htaccess ile kapalıdır
   ve her dosya ARGE_API sabiti olmadan çalışmaz. */
const IZINLI_PHP = [
  "contact.php",
  "cms-api/index.php",
  "cms-api/_lib/baslat.php",
  "cms-api/_lib/Oturum.php",
  "cms-api/_lib/GitHub.php",
  "cms-api/_lib/Kurallar.php",
  "cms-api/_lib/Depo.php",
  "cms-api/_lib/DecapAdaptor.php",
];
/* Gizli bilgi taşıyabilecek dosyalar hiçbir koşulda yayınlanmaz (public_html dışında durmalı). */
const GIZLI_DOSYA = /(^|\/)(cms-api-config\.php|cms-auth-config\.php|contact-config\.php|kullanicilar\.json|\.env(\..*)?)$|\.(pem|key|p12)$/i;
const GORSEL = /\.(jpe?g|png|webp|gif|avif)$/i;
const TEHLIKELI_AD = /\.(php\d?|phtml|phar|pl|py|cgi|sh|html?|svgz?|js|mjs|htaccess|exe|asp|aspx|jsp)(\.|$)/i;

/** Dosyanın ilk baytları gerçekten bir görsele mi ait? */
function gorselImzasi(dosya) {
  const b = Buffer.alloc(16);
  const fd = fs.openSync(dosya, "r");
  try {
    fs.readSync(fd, b, 0, 16, 0);
  } finally {
    fs.closeSync(fd);
  }
  const a = (x, y) => b.subarray(x, y).toString("latin1");
  return (
    (b[0] === 0x89 && a(1, 4) === "PNG") ||
    (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) ||
    /^GIF8[79]a$/.test(a(0, 6)) ||
    (a(0, 4) === "RIFF" && a(8, 12) === "WEBP") ||
    (a(4, 8) === "ftyp" && /^avi[fs]$/.test(a(8, 12)))
  );
}

function gez(klasor) {
  if (!fs.existsSync(klasor)) return [];
  return fs.readdirSync(klasor, { withFileTypes: true }).flatMap((g) =>
    g.isDirectory() ? gez(path.join(klasor, g.name)) : [path.join(klasor, g.name)],
  );
}

/** @returns {string[]} Türkçe hata mesajları (boşsa sorun yok) */
export function denetle(kok, etiket) {
  const hatalar = [];
  for (const kural of KURALLAR) {
    const yol = path.join(kok, kural.dosya);
    if (!fs.existsSync(yol)) {
      hatalar.push(`${etiket}/${kural.dosya} bulunamadı (${kural.aciklama}). Bu dosya olmadan site yayınlanmaz.`);
      continue;
    }
    const metin = fs.readFileSync(yol, "utf8");
    for (const g of kural.gerekli) {
      if (!g.ara.test(metin)) hatalar.push(`${etiket}/${kural.dosya}: "${g.ad}" kuralı eksik (${kural.aciklama}).`);
    }
  }

  for (const dosya of gez(path.join(kok, "uploads"))) {
    const goreli = path.relative(kok, dosya).split(path.sep).join("/");
    if (goreli === "uploads/.htaccess") continue;
    const ad = path.basename(dosya);
    if (!GORSEL.test(goreli) || ad.startsWith(".") || TEHLIKELI_AD.test(ad))
      hatalar.push(`${etiket}/${goreli}: yükleme klasöründe yalnızca görsel dosyaları bulunabilir.`);
    else if (!gorselImzasi(dosya))
      hatalar.push(`${etiket}/${goreli}: dosya içeriği bir görsel değil (uzantısı değiştirilmiş olabilir). Dosyayı silin.`);
  }

  for (const dosya of gez(kok)) {
    const goreli = path.relative(kok, dosya).split(path.sep).join("/");
    if (GIZLI_DOSYA.test(goreli))
      hatalar.push(`${etiket}/${goreli}: gizli bilgi içerebilecek bu dosya yayınlanamaz (sunucuda public_html dışında durmalı).`);
    else if (/\.(php\d?|phtml|phar)$/i.test(goreli) && !IZINLI_PHP.includes(goreli))
      hatalar.push(`${etiket}/${goreli}: izin verilmeyen PHP dosyası. Yalnızca ${IZINLI_PHP.join(", ")} yayınlanabilir.`);
    else if (goreli.startsWith("cms-api/") && !IZINLI_PHP.includes(goreli) && !["cms-api/.htaccess", "cms-api/_lib/.htaccess", "cms-api/_lib/sema.json"].includes(goreli))
      hatalar.push(`${etiket}/${goreli}: içerik API klasöründe beklenmeyen dosya.`);
  }

  const config = path.join(kok, "admin/config.yml");
  if (fs.existsSync(config)) {
    const metin = fs.readFileSync(config, "utf8");
    if (/^\s*local_backend\s*:/m.test(metin))
      hatalar.push(`${etiket}/admin/config.yml: local_backend canlı yapılandırmada bulunmamalı.`);
    // Panel yalnızca sitenin kendi API'sine bağlanmalı (başka bir sunucuya içerik gönderilmez).
    if (!/^backend:\s*\n\s+name:\s*proxy\s*\n\s+[\s\S]*?proxy_url:\s*\/cms-api\/index\.php\?islem=decap\s*$/m.test(metin))
      hatalar.push(`${etiket}/admin/config.yml: backend "proxy" ve proxy_url "/cms-api/index.php?islem=decap" olmalı.`);
  }

  return hatalar;
}
