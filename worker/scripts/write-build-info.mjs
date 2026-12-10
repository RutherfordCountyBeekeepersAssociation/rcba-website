import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const sha = (() => {
  const cf = process.env.WORKERS_CI_COMMIT_SHA || process.env.CF_PAGES_COMMIT_SHA;
  if (cf) return cf.slice(0, 7);
  try { return execSync("git rev-parse --short HEAD").toString().trim(); }
  catch { return "dev"; }
})();
const time = new Date().toISOString();
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "build-info.ts");
writeFileSync(out, `export const BUILD_SHA = ${JSON.stringify(sha)};\nexport const BUILD_TIME = ${JSON.stringify(time)};\n`);
console.log(`build-info: ${sha} ${time}`);
