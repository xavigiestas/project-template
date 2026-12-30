import { execFileSync } from "node:child_process";
import { closeSync, lstatSync, openSync, readSync } from "node:fs";
import { join } from "node:path";

const BINARY_PROBE_BYTES = 8000;

// Accepts a path only if every parent is a real directory and the final
// component is a regular file. lstat does not follow symbolic links or Windows
// junctions, so a link in any component rejects the path.
function isRegularFile(cwd, file, directories) {
  const parts = file.split("/");
  let path = cwd;
  for (const [index, part] of parts.entries()) {
    path = join(path, part);
    const isFinal = index === parts.length - 1;
    if (!isFinal && directories.has(path)) {
      if (directories.get(path)) continue;
      return false;
    }
    let stats;
    try {
      stats = lstatSync(path);
    } catch (error) {
      if (error.code === "ENOENT" || error.code === "ENOTDIR") return false;
      throw error;
    }
    if (isFinal) return stats.isFile();
    directories.set(path, stats.isDirectory());
    if (!stats.isDirectory()) return false;
  }
  return false;
}

// Lists tracked and non-ignored untracked regular files, relative to `cwd`.
// Deleted files, symbolic links, directories (including submodule entries),
// other non-regular entries, and files below a symbolic link or junction are
// excluded before the filter runs. `filter` receives the relative
// path and the absolute path.
export function listFiles(filter = () => true, cwd = process.cwd()) {
  const output = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const directories = new Map();
  return [...new Set(output.split("\0").filter(Boolean))].filter(
    (file) => isRegularFile(cwd, file, directories) && filter(file, join(cwd, file)),
  );
}

// Treats a file as binary when a null byte appears in its first 8,000 bytes.
export function isBinary(path) {
  const descriptor = openSync(path, "r");
  try {
    const buffer = Buffer.alloc(BINARY_PROBE_BYTES);
    const bytesRead = readSync(descriptor, buffer, 0, BINARY_PROBE_BYTES, 0);
    return buffer.subarray(0, bytesRead).includes(0);
  } finally {
    closeSync(descriptor);
  }
}
