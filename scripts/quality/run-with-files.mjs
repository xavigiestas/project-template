import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { isBinary, listFiles } from "./git-files.mjs";
import { installEditorconfigChecker, repositoryRoot } from "./tools.mjs";

// Runs a quality tool on tracked and non-ignored untracked files. Files are
// passed as arguments without a shell, in batches that stay below command-line
// length limits.
const MAX_BATCH_CHARACTERS = 16_000;

const tools = {
  markdown: {
    filter: (file) => /\.md$/i.test(file),
    // "--" stops option parsing and ":" marks a literal path, so names with glob
    // characters or a leading "-" are validated instead of being interpreted.
    resolve: async () => ({
      command: process.execPath,
      args: [
        join(repositoryRoot, "node_modules", "markdownlint-cli2", "markdownlint-cli2-bin.mjs"),
        "--",
      ],
      argument: (file) => `:${file}`,
    }),
  },
  format: {
    filter: (file, path) => !isBinary(path),
    // The executable is verified immediately before it is invoked.
    resolve: async () => ({
      command: await installEditorconfigChecker(),
      args: ["--"],
      argument: (file) => file,
    }),
  },
};

function batches(items, limit) {
  const result = [];
  let current = [];
  let size = 0;
  for (const item of items) {
    if (current.length > 0 && size + item.length + 1 > limit) {
      result.push(current);
      current = [];
      size = 0;
    }
    current.push(item);
    size += item.length + 1;
  }
  if (current.length > 0) result.push(current);
  return result;
}

const tool = tools[process.argv[2]];
if (!tool) {
  console.error(`Usage: node run-with-files.mjs <${Object.keys(tools).join("|")}>`);
  process.exit(2);
}

const files = listFiles(tool.filter);
if (files.length === 0) {
  console.log("No files to check.");
  process.exit(0);
}

let command;
try {
  command = await tool.resolve();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

let status = 0;
for (const batch of batches(files.map(command.argument), MAX_BATCH_CHARACTERS)) {
  const result = spawnSync(command.command, [...command.args, ...batch], { stdio: "inherit" });
  if (result.status !== 0) status = result.status ?? 1;
}
process.exit(status);
