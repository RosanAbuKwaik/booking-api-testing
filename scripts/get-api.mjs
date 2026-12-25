// Downloads a fixed version of Restful Booker into .api, so results stay comparable.
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const repo = "https://github.com/mwinteringham/restful-booker.git";
const commit = "619d03162c050baae7d22fdcf983a22f9da6faed";
const ready = `.api/ready-${commit}`;

if (!existsSync(ready)) {
  const run = (command) => execSync(command, { cwd: ".api", stdio: "inherit" });
  mkdirSync(".api", { recursive: true });
  run("git init -q");
  run(`git fetch -q --depth 1 ${repo} ${commit}`);
  run("git checkout -q -f FETCH_HEAD");
  run("npm ci --omit=dev --no-audit --no-fund --legacy-peer-deps=false");
  writeFileSync(ready, "");
}
