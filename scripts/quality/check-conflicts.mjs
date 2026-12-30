import { readFileSync } from "node:fs";
import { isBinary, listFiles } from "./git-files.mjs";

// A line of exactly seven "=" is a valid Markdown heading underline, so it is
// only reported inside a conflict block opened by "<<<<<<<".
const START = /^<{7}( |$)/;
const BASE = /^\|{7}( |$)/;
const MIDDLE = /^={7}$/;
const END = /^>{7}( |$)/;

const files = listFiles((file, path) => !isBinary(path));
let failures = 0;

function report(file, line, message) {
  console.error(`${file}:${line} ${message}`);
  failures += 1;
}

for (const file of files) {
  let open = 0;
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((text, index) => {
      const line = index + 1;
      if (START.test(text)) {
        if (open) report(file, open, "Unterminated conflict marker.");
        open = line;
        report(file, line, "Unresolved merge conflict marker (<<<<<<<).");
      } else if (open && BASE.test(text)) {
        report(file, line, "Unresolved merge conflict marker (|||||||).");
      } else if (open && MIDDLE.test(text)) {
        report(file, line, "Unresolved merge conflict marker (=======).");
      } else if (END.test(text)) {
        report(file, line, "Unresolved merge conflict marker (>>>>>>>).");
        open = 0;
      }
    });
}

if (failures > 0) {
  console.error(`Conflict marker check failed: ${failures} marker(s).`);
  process.exit(1);
}
console.log(`Conflict marker check passed: ${files.length} file(s) checked.`);
