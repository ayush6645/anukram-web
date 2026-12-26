// Finds broken JavaScript, and links to files that do not exist. Run: node .github/check.mjs
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const files = readdirSync(".", { recursive: true }).map(String).filter((file) => !file.startsWith(".") && !/^cloudflare.(node_modules|site|\.)/.test(file));
const problems = [];

for (const file of files.filter((name) => name.endsWith(".js"))) {
  const code = readFileSync(file, "utf8"), type = /^\s*(import|export|.*\bawait\b)/m.test(code) ? "module" : "commonjs";
  const check = spawnSync(process.execPath, ["--check", `--input-type=${type}`, "-"], { input: code, encoding: "utf8" });
  if (check.status) problems.push(`${file}: ${check.stderr.split("\n").find((line) => line.includes("Error"))}`);
}

const LINK = /(?:\b(?:src|href|poster)=|\bfrom |\bimport |url\()["']?([^"'\s)>]+)/g;
for (const file of files.filter((name) => /\.(html|css|js)$/.test(name))) {
  for (const [, link] of readFileSync(file, "utf8").matchAll(LINK)) {
    const path = link.split(/[?#]/)[0];
    if (!/^[\w./-]+\.(html|css|js|svg|png|jpg|webp|mp4|vtt|woff2)$/.test(path)) continue; // another website, or made by code
    const from = file.endsWith(".js") && !link.startsWith(".") ? "." : dirname(file); // a page uses the links that its scripts write
    if (!existsSync(join(from, path))) problems.push(`${file}: ${link} does not exist`);
  }
}

console.log(problems.length ? problems.join("\n") : `${files.length} files checked, no problems`);
process.exitCode = problems.length ? 1 : 0;
