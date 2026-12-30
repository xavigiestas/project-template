import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
export const repositoryRoot = join(scriptsDirectory, "..", "..");
export const defaultManifest = JSON.parse(
  readFileSync(join(scriptsDirectory, "tools.json"), "utf8"),
)["editorconfig-checker"];

const SHA256 = /^[0-9a-f]{64}$/;

export class IntegrityError extends Error {}

export function defaultCacheDirectory() {
  return (
    process.env.QUALITY_TOOLS_CACHE_DIR ??
    join(repositoryRoot, "node_modules", ".cache", "quality-tools")
  );
}

export function sha256(data) {
  return createHash("sha256").update(data).digest("hex");
}

function verify(data, expected, label) {
  const actual = sha256(data);
  if (actual !== expected) {
    throw new IntegrityError(
      `Integrity check failed for ${label}: expected SHA-256 ${expected}, got ${actual}.`,
    );
  }
}

export function selectAsset(manifest, platform = process.platform, arch = process.arch) {
  const key = manifest.platforms[`${platform}-${arch}`];
  const asset = key && manifest.assets[key];
  if (!asset) {
    throw new Error(`Unsupported platform for editorconfig-checker: ${platform}-${arch}.`);
  }
  for (const field of ["archiveSha256", "executableSha256"]) {
    if (!SHA256.test(asset[field] ?? "")) {
      throw new Error(`Missing or invalid ${field} for ${key} in tools.json.`);
    }
  }
  return { key, ...asset };
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

function extract(archive, directory, member) {
  // Prefer the system tar on Windows: other tar builds can misread drive letters.
  const tar =
    process.platform === "win32"
      ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe")
      : "tar";
  const result = spawnSync(tar, ["-xzf", archive, "-C", directory, member], {
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(`Could not extract ${member}: ${result.stderr || result.error}`);
  }
}

// Returns the path of a verified editorconfig-checker executable. Archives are
// verified before extraction, and executables are verified before every use.
// Any failure throws, so an unverified file is never returned.
export async function installEditorconfigChecker({
  manifest = defaultManifest,
  cacheDirectory = defaultCacheDirectory(),
  fetchArchive = download,
  platform = process.platform,
  arch = process.arch,
} = {}) {
  const asset = selectAsset(manifest, platform, arch);
  const directory = join(cacheDirectory, "editorconfig-checker", manifest.version, asset.key);
  const executable = join(directory, asset.executable);

  if (existsSync(executable)) {
    try {
      verify(readFileSync(executable), asset.executableSha256, `cached ${executable}`);
    } catch (error) {
      if (error instanceof IntegrityError) {
        error.message += ` Remove ${directory} to reinstall.`;
      }
      throw error;
    }
    return executable;
  }

  const url = `https://github.com/${manifest.repository}/releases/download/${manifest.version}/${asset.archive}`;
  const archive = await fetchArchive(url);
  verify(archive, asset.archiveSha256, asset.archive);

  mkdirSync(cacheDirectory, { recursive: true });
  const temporary = mkdtempSync(join(cacheDirectory, ".tmp-"));
  try {
    const archivePath = join(temporary, asset.archive);
    writeFileSync(archivePath, archive);
    extract(archivePath, temporary, asset.executable);
    const extracted = join(temporary, asset.executable);
    verify(readFileSync(extracted), asset.executableSha256, `${asset.archive} contents`);
    chmodSync(extracted, 0o755);
    mkdirSync(directory, { recursive: true });
    renameSync(extracted, executable);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
  return executable;
}
