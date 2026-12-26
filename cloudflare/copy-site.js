// Copies the files that go online into ./site. Anything not named here stays private.
import { cpSync, globSync, rmSync } from "node:fs";

rmSync("site", { recursive: true, force: true });
for (const path of [...globSync("*.html", { cwd: ".." }), "css", "js", "media"]) cpSync(`../${path}`, `site/${path}`, { recursive: true });
cpSync("_headers", "site/_headers");
