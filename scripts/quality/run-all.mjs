import { spawnSync } from "node:child_process";

// Runs every local check, reports all failures, and fails if any check failed.
const checks = ["lint:markdown", "lint:yaml", "lint:format", "lint:conflicts"];
const failed = [];

for (const check of checks) {
  console.log(`\n> ${check}`);
  const result = spawnSync(process.execPath, [process.env.npm_execpath, "run", check], {
    stdio: "inherit",
  });
  if (result.status !== 0) failed.push(check);
}

if (failed.length > 0) {
  console.error(`\nQuality checks failed: ${failed.join(", ")}`);
  process.exit(1);
}
console.log("\nAll quality checks passed.");
