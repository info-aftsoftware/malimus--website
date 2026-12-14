#!/usr/bin/env node
/**
 * Yerel panel + site test ortamı: `pnpm cms:yerel`  (yalnızca 127.0.0.1)
 *
 *  - Yönetim paneli + içerik API'si (PHP)  → http://127.0.0.1:8090/admin/
 *  - GitHub API benzetimi                   → http://127.0.0.1:8092  (yerel git deposu)
 *  - Site (Next.js geliştirme sunucusu)     → http://127.0.0.1:${SITE_PORT:-3000}
 *
 * Panelde kaydedilen değişiklik önce yerel "GitHub deposuna" commit edilir; benzetilen
 * yayın adımı doğrulamadan geçerse content/ ve public/uploads/ bu klasöre eşitlenir ve
 * site güncellenir. İlk çalıştırmada test ortamı kurulur (scripts/yerel-kurulum.mjs).
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_PORT = process.env.SITE_PORT || "3000";

if (!fs.existsSync(path.join(KOK, ".yerel-test/depo.git")) || !fs.existsSync(path.join(KOK, "cms-api-config.php"))) {
  execFileSync(process.execPath, [path.join(KOK, "scripts/yerel-kurulum.mjs")], { stdio: "inherit" });
}

const ortak = { cwd: KOK, stdio: "inherit" };
const surecler = [
  spawn(process.execPath, ["scripts/yerel-github.mjs"], { ...ortak, env: { ...process.env, PORT: "8092" } }),
  spawn("php", ["-S", "127.0.0.1:8090", "-t", "public", "scripts/yerel-php-yonlendirici.php"], ortak),
  spawn(path.join(KOK, "node_modules/.bin/next"), ["dev", "-H", "127.0.0.1", "-p", SITE_PORT], ortak),
];

console.log(`\nPanel: http://127.0.0.1:8090/admin/   Site: http://127.0.0.1:${SITE_PORT}\nTest hesapları: .yerel-test/test-kullanicilari.txt\n`);

const kapat = () => {
  for (const s of surecler) s.kill("SIGTERM");
  process.exit(0);
};
process.on("SIGINT", kapat);
process.on("SIGTERM", kapat);
for (const s of surecler) s.on("exit", (kod) => kod && kod !== 0 && console.error("Bir süreç durdu, kod:", kod));
