#!/usr/bin/env node
/**
 * YEREL TEST: geliştiricinin kod değişikliklerini yerel "GitHub" deposuna (.yerel-test/depo.git)
 * commit eder — gerçek projede bunun karşılığı geliştiricinin `git push` yapmasıdır.
 * İçerik (content/, public/uploads/) depodaki hâliyle korunur; --icerik-dahil verilirse
 * çalışma klasöründeki içerik de gönderilir.
 *   node scripts/yerel-gelistirici-commit.mjs "mesaj" [--icerik-dahil]
 */
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEPO = path.join(KOK, ".yerel-test/depo.git");
const index = path.join(KOK, ".yerel-test", "index-" + crypto.randomBytes(4).toString("hex"));
const env = { ...process.env, GIT_INDEX_FILE: index, GIT_AUTHOR_NAME: "Gelistirici", GIT_AUTHOR_EMAIL: "dev@example.invalid", GIT_COMMITTER_NAME: "Gelistirici", GIT_COMMITTER_EMAIL: "dev@example.invalid" };
const g = (args, girdi) => execFileSync("git", ["--git-dir", DEPO, "--work-tree", KOK, ...args], { cwd: KOK, env, input: girdi }).toString().trim();
const mesaj = process.argv.slice(2).find((a) => !a.startsWith("--")) || "Geliştirici değişikliği";
try {
  const bas = g(["rev-parse", "main"]);
  g(["read-tree", "main"]);
  g(process.argv.includes("--icerik-dahil") ? ["add", "-A", "--", "."] : ["add", "-A", "--", ".", ":!content", ":!public/uploads"]);
  const agac = g(["write-tree"]);
  if (agac === g(["rev-parse", "main^{tree}"])) {
    console.log("Değişiklik yok.");
    process.exit(0);
  }
  const commit = g(["commit-tree", agac, "-p", bas, "-F", "-"], mesaj);
  g(["update-ref", "refs/heads/main", commit, bas]);
  console.log(`✓ ${commit.slice(0, 7)} ${mesaj}\n` + g(["diff", "--stat", bas, commit]).split("\n").slice(-12).join("\n"));
} finally {
  fs.rmSync(index, { force: true });
}
