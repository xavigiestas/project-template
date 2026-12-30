import { readFileSync } from "node:fs";
import { parseAllDocuments } from "yaml";
import { listFiles } from "./git-files.mjs";

const files = listFiles((file) => /\.ya?ml$/i.test(file));
let failures = 0;

for (const file of files) {
  const documents = parseAllDocuments(readFileSync(file, "utf8"), {
    version: "1.2",
    uniqueKeys: true,
  });
  for (const document of documents) {
    for (const problem of [...document.errors, ...document.warnings]) {
      const position = problem.linePos?.[0];
      const location = position ? `:${position.line}:${position.col}` : "";
      console.error(`${file}${location} ${problem.code}: ${problem.message.split("\n")[0]}`);
      failures += 1;
    }
  }
}

if (failures > 0) {
  console.error(`YAML validation failed: ${failures} problem(s).`);
  process.exit(1);
}
console.log(`YAML validation passed: ${files.length} file(s) checked.`);
