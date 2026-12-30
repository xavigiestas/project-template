import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { isBinary, listFiles } from "../../scripts/quality/git-files.mjs";
import {
  IntegrityError,
  defaultManifest,
  installEditorconfigChecker,
  selectAsset,
  sha256,
} from "../../scripts/quality/tools.mjs";

const root = join(import.meta.dirname, "..", "..");
const scripts = join(root, "scripts", "quality");
const isWindows = process.platform === "win32";
const platformKey = `${process.platform}-${process.arch}`;

// Isolate temporary repositories from inherited Git variables (for example when
// the tests run from a Git hook) and from user and system Git configuration.
for (const name of Object.keys(process.env)) {
  if (name.toUpperCase().startsWith("GIT_")) delete process.env[name];
}
const gitConfigDirectory = mkdtempSync(join(tmpdir(), "quality-gitconfig-"));
writeFileSync(join(gitConfigDirectory, "config"), "");
process.env.GIT_CONFIG_GLOBAL = join(gitConfigDirectory, "config");
process.env.GIT_CONFIG_NOSYSTEM = "1";
after(() => rmSync(gitConfigDirectory, { recursive: true, force: true }));

// ---------------------------------------------------------------- helpers

function git(cwd, ...args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
  return result.stdout;
}

function temporaryDirectory(t, prefix) {
  const directory = mkdtempSync(join(tmpdir(), `quality-${prefix}-`));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  return directory;
}

// Creates an isolated Git repository. Files in `track` are added to the index.
function createRepo(t, files = {}, track = []) {
  const directory = temporaryDirectory(t, "repo");
  git(directory, "init", "-q");
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(directory, name)), { recursive: true });
    writeFileSync(join(directory, name), content);
  }
  if (track.length > 0) git(directory, "add", "--", ...track);
  return directory;
}

function run(script, args, cwd, env = {}) {
  return spawnSync(process.execPath, [join(scripts, script), ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

class NotInstalled extends Error {}

// Returns the verified cached executable, or the reason it is unavailable.
// Integrity failures and unexpected errors are rethrown so they are never
// reported as a missing executable.
async function cachedChecker() {
  try {
    selectAsset(defaultManifest);
  } catch (error) {
    if (/^Unsupported platform/.test(error.message)) {
      return { reason: `no editorconfig-checker release is pinned for ${platformKey}` };
    }
    throw error;
  }
  try {
    const executable = await installEditorconfigChecker({
      fetchArchive: async () => {
        throw new NotInstalled();
      },
    });
    return { executable };
  } catch (error) {
    if (error instanceof NotInstalled) {
      return { reason: "verified editorconfig-checker is not installed; run `npm run lint:format` first" };
    }
    throw error;
  }
}

function tarCommand() {
  return isWindows ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";
}

// A harmless archive that contains a text file named like the real executable.
// The fixture is never executed.
function createArchiveFixture(t) {
  const directory = temporaryDirectory(t, "archive");
  const executable = isWindows ? "editorconfig-checker.exe" : "editorconfig-checker";
  const content = "fixture executable";
  writeFileSync(join(directory, executable), content);
  const archivePath = join(directory, "fixture.tar.gz");
  const result = spawnSync(tarCommand(), ["-czf", archivePath, "-C", directory, executable]);
  if (result.status !== 0) return null;
  const archive = readFileSync(archivePath);
  return {
    archive,
    executable,
    manifest: {
      version: "v0.0.0",
      repository: "example/fixture",
      platforms: { [platformKey]: "fixture" },
      assets: {
        fixture: {
          archive: "fixture.tar.gz",
          archiveSha256: sha256(archive),
          executable,
          executableSha256: sha256(content),
        },
      },
    },
  };
}

function withManifest(fixture, changes) {
  const manifest = structuredClone(fixture.manifest);
  Object.assign(manifest.assets.fixture, changes);
  return manifest;
}

function cacheIsEmpty(cacheDirectory) {
  return !existsSync(cacheDirectory) || readdirSync(cacheDirectory).length === 0;
}

// -------------------------------------------------------- file selection

describe("file selection", () => {
  it("includes tracked and non-ignored untracked files and excludes ignored files", (t) => {
    const repo = createRepo(
      t,
      { ".gitignore": "ignored.txt\n", "tracked.txt": "a\n", "new.txt": "b\n", "ignored.txt": "c\n" },
      [".gitignore", "tracked.txt"],
    );
    assert.deepEqual(listFiles(undefined, repo).sort(), [".gitignore", "new.txt", "tracked.txt"]);
  });

  it("respects the local Git exclude file", (t) => {
    const repo = createRepo(t, { "kept.txt": "a\n", "private.txt": "b\n" });
    writeFileSync(join(repo, ".git", "info", "exclude"), "/private.txt\n");
    assert.deepEqual(listFiles(undefined, repo), ["kept.txt"]);
  });

  it("excludes tracked files that were deleted", (t) => {
    const repo = createRepo(t, { "gone.txt": "a\n", "kept.txt": "b\n" }, ["gone.txt", "kept.txt"]);
    rmSync(join(repo, "gone.txt"));
    assert.deepEqual(listFiles(undefined, repo), ["kept.txt"]);
  });

  it("supports spaces, option-like names, and special characters", (t) => {
    const names = [
      "with space.txt",
      "-option-like.txt",
      "--also-option.txt",
      "brackets[1].txt",
      "braces{a,b}.txt",
      "(paren).txt",
      "#hash.txt",
      "!bang.txt",
      "quote'.txt",
      "amp&semi;.txt",
      "dollar$.txt",
      "uni\u00e7ode.txt",
      "dir with space/nested file.txt",
    ];
    if (!isWindows) names.push("star*.txt", "question?.txt", 'dq".txt');
    const repo = createRepo(t, Object.fromEntries(names.map((name) => [name, "x\n"])));
    assert.deepEqual(listFiles(undefined, repo).sort(), [...names].sort());
  });

  it("excludes directories and submodule entries", (t) => {
    const repo = createRepo(t, { "file.txt": "a\n" });
    mkdirSync(join(repo, "submodule"));
    git(
      repo,
      "update-index",
      "--add",
      "--cacheinfo",
      "160000,1111111111111111111111111111111111111111,submodule",
    );
    assert.deepEqual(listFiles(undefined, repo), ["file.txt"]);
  });

  it("excludes symbolic links", (t) => {
    const repo = createRepo(t, { "target.txt": "a\n" });
    try {
      symlinkSync("target.txt", join(repo, "link.txt"));
    } catch (error) {
      t.skip(`cannot create symbolic links on this platform: ${error.code}`);
      return;
    }
    assert.deepEqual(listFiles(undefined, repo), ["target.txt"]);
  });

  it("does not follow symbolic links outside the repository", (t) => {
    const outside = temporaryDirectory(t, "outside");
    writeFileSync(join(outside, "secret.txt"), "outside\n");
    const repo = createRepo(t, { "inside.txt": "a\n" });
    try {
      symlinkSync(outside, join(repo, "linked-directory"), "dir");
    } catch (error) {
      t.skip(`cannot create symbolic links on this platform: ${error.code}`);
      return;
    }
    assert.deepEqual(listFiles(undefined, repo), ["inside.txt"]);
  });

  it("selects tracked files in nested directories", (t) => {
    const repo = createRepo(t, { "a/b/c/deep.txt": "x\n", "a/top.txt": "y\n" }, ["a/b/c/deep.txt"]);
    assert.deepEqual(listFiles(undefined, repo).sort(), ["a/b/c/deep.txt", "a/top.txt"]);
  });

  // A tracked file whose parent directory was replaced by a link to a directory
  // outside the repository must not be selected, and must not reach the filter.
  const linkedParent = (type) => (t) => {
    const outside = temporaryDirectory(t, "outside");
    writeFileSync(join(outside, "file.txt"), "outside\n");
    const repo = createRepo(t, { "linked/file.txt": "inside\n", "kept/file.txt": "ok\n" }, [
      "linked/file.txt",
      "kept/file.txt",
    ]);
    rmSync(join(repo, "linked"), { recursive: true });
    try {
      symlinkSync(outside, join(repo, "linked"), type);
    } catch (error) {
      t.skip(`cannot create ${type} links: ${error.code}`);
      return;
    }
    assert.equal(readFileSync(join(repo, "linked", "file.txt"), "utf8"), "outside\n");
    const filtered = [];
    const selected = listFiles((file) => filtered.push(file) > 0, repo);
    assert.deepEqual(selected, ["kept/file.txt"]);
    assert.deepEqual(filtered, ["kept/file.txt"], "the filter must not see excluded paths");
  };

  it("excludes tracked files below a directory replaced by a symbolic link", linkedParent("dir"));
  it(
    "excludes tracked files below a directory replaced by a Windows junction",
    { skip: isWindows ? false : "junctions exist only on Windows" },
    linkedParent("junction"),
  );

  it("returns an empty list when there are no applicable files", (t) => {
    assert.deepEqual(listFiles(undefined, createRepo(t)), []);
  });

  it("applies the filter to relative and absolute paths", (t) => {
    const repo = createRepo(t, { "a.md": "a\n", "b.txt": "b\n" });
    const seen = [];
    const result = listFiles((file, path) => {
      seen.push(path);
      return file.endsWith(".md");
    }, repo);
    assert.deepEqual(result, ["a.md"]);
    assert.ok(seen.every((path) => path.startsWith(repo)));
  });
});

// ------------------------------------------------------ binary detection

describe("binary detection", () => {
  const probe = (t, content) => {
    const file = join(temporaryDirectory(t, "binary"), "file");
    writeFileSync(file, content);
    return isBinary(file);
  };

  it("treats an empty file as text", (t) => assert.equal(probe(t, ""), false));
  it("treats a short text file as text", (t) => assert.equal(probe(t, "hi\n"), false));
  it("detects a null byte at the start", (t) => assert.equal(probe(t, Buffer.from([0, 1, 2])), true));
  it("detects a null byte at the last probed byte", (t) => {
    const content = Buffer.alloc(8000, 0x61);
    content[7999] = 0;
    assert.equal(probe(t, content), true);
  });
  it("does not inspect bytes beyond the first 8,000", (t) => {
    const content = Buffer.alloc(9000, 0x61);
    content[8000] = 0;
    assert.equal(probe(t, content), false);
  });
  it("reports errors instead of swallowing them", (t) => {
    const missing = join(temporaryDirectory(t, "binary"), "missing");
    assert.throws(() => isBinary(missing), { code: "ENOENT" });
  });
});

// ----------------------------------------------------------- YAML check

describe("YAML validation", () => {
  const yaml = (t, files) => run("check-yaml.mjs", [], createRepo(t, files));

  it("passes valid single-document and multi-document files", (t) => {
    const result = yaml(t, { "one.yml": "a: 1\n", "two.yaml": "a: 1\n---\nb: 2\n" });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /2 file\(s\) checked/);
  });

  it("includes untracked files and paths with spaces", (t) => {
    const result = yaml(t, { "dir with space/bad file.yml": "a: [\n" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /dir with space\/bad file\.yml:\d+:\d+/);
  });

  it("fails on invalid YAML and reports the file and position", (t) => {
    const result = yaml(t, { "bad.yml": "a: [\n" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /bad\.yml:\d+:\d+ /);
  });

  it("fails on duplicate mapping keys", (t) => {
    const result = yaml(t, { "dup.yml": "a: 1\na: 2\n" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /DUPLICATE_KEY/);
  });

  it("detects problems in a later document of a multi-document file", (t) => {
    const result = yaml(t, { "multi.yml": "a: 1\n---\nb: 1\nb: 2\n" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /DUPLICATE_KEY/);
  });

  it("ignores ignored files and non-YAML files", (t) => {
    const result = yaml(t, {
      ".gitignore": "ignored/\n",
      "ignored/bad.yml": "a: [\n",
      "notes.txt": "a: [\n",
    });
    assert.equal(result.status, 0, result.stderr);
  });

  it("succeeds when there are no YAML files", (t) => {
    const result = yaml(t, { "readme.txt": "x\n" });
    assert.equal(result.status, 0);
    assert.match(result.stdout, /0 file\(s\) checked/);
  });
});

// ------------------------------------------------- merge conflict check

describe("merge conflict marker detection", () => {
  const conflicts = (t, files) => run("check-conflicts.mjs", [], createRepo(t, files));

  it("reports every marker with file and line number", (t) => {
    const result = conflicts(t, {
      "conflict.txt": "x\n<<<<<<< HEAD\na\n=======\nb\n>>>>>>> branch\n",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /conflict\.txt:2 /);
    assert.match(result.stderr, /conflict\.txt:4 /);
    assert.match(result.stderr, /conflict\.txt:6 /);
  });

  it("detects markers in files with CRLF line endings", (t) => {
    const result = conflicts(t, { "crlf.txt": "<<<<<<< HEAD\r\na\r\n=======\r\nb\r\n>>>>>>> x\r\n" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /crlf\.txt:1 /);
  });

  it("detects diff3 base markers inside a conflict block", (t) => {
    const result = conflicts(t, {
      "diff3.txt": "<<<<<<< HEAD\na\n||||||| base\nb\n=======\nc\n>>>>>>> x\n",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /diff3\.txt:3 /);
  });

  it("reports an unterminated start marker", (t) => {
    const result = conflicts(t, { "open.txt": "<<<<<<< HEAD\na\n" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /open\.txt:1 /);
  });

  it("accepts legitimate Markdown separators and ordinary text", (t) => {
    const result = conflicts(t, {
      "doc.md": "Title\n=======\n\ntext\n\n---\n\n=======\n\n<<<<<<<< eight\n>>>>>>>>> nine\n",
    });
    assert.equal(result.status, 0, result.stderr);
  });

  it("ignores binary files and ignored files", (t) => {
    const result = conflicts(t, {
      ".gitignore": "ignored.txt\n",
      "binary.bin": Buffer.from("\0<<<<<<< HEAD\n=======\n>>>>>>> x\n"),
      "ignored.txt": "<<<<<<< HEAD\n",
    });
    assert.equal(result.status, 0, result.stderr);
  });
});

// ---------------------------------------- real Markdown tool integration

describe("Markdown validation", () => {
  const repoWithConfig = (t, files) => {
    const repo = createRepo(t, files);
    copyFileSync(join(root, ".markdownlint-cli2.yaml"), join(repo, ".markdownlint-cli2.yaml"));
    return repo;
  };
  const markdown = (repo) => run("run-with-files.mjs", ["markdown"], repo);

  it("passes valid files, hard line breaks, HTML comments, and ignores ignored files", (t) => {
    const repo = repoWithConfig(t, {
      ".gitignore": "ignored.md\n",
      "good.md": "# Title\n\n<!-- comment -->\n\nHard break  \nnext line\n",
      "ignored.md": "#bad\n",
    });
    const result = markdown(repo);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  });

  it("fails on rule violations with file and rule diagnostics", (t) => {
    const result = markdown(repoWithConfig(t, { "bad.md": "#Bad\n\n```\ncode\n```\n" }));
    assert.equal(result.status, 1);
    const output = result.stdout + result.stderr;
    assert.match(output, /bad\.md:1:1 error MD018/);
    assert.match(output, /bad\.md:3 error MD040/);
  });

  it("validates files whose names contain glob characters or start with a dash", (t) => {
    const names = ["a[1].md", "-option.md", "#hash.md", "!bang.md", "{a,b}.md", "a (b).md", "sp ace.md"];
    if (!isWindows) names.push("star*.md", "question?.md");
    const repo = repoWithConfig(t, Object.fromEntries(names.map((name) => [name, "#bad\n"])));
    const result = markdown(repo);
    assert.equal(result.status, 1);
    const output = result.stdout + result.stderr;
    for (const name of names) assert.ok(output.includes(`${name}:1`), `${name} was not validated`);
  });

  it("succeeds when there are no Markdown files", (t) => {
    const result = markdown(repoWithConfig(t, { "a.txt": "x\n" }));
    assert.equal(result.status, 0);
  });
});

// ------------------------------------- real formatting tool integration

describe("formatting validation", async () => {
  const checker = await cachedChecker();
  const skip = checker.reason ?? false;
  const format = (t, files) => {
    const repo = createRepo(t, files);
    copyFileSync(join(root, ".editorconfig"), join(repo, ".editorconfig"));
    return run("run-with-files.mjs", ["format"], repo);
  };

  it("passes files that follow the rules and honors the documented exceptions", { skip }, (t) => {
    const result = format(t, {
      "ok.txt": "text\n",
      "doc.md": "hard break  \nnext\n",
      Makefile: "all:\n\techo ok\n",
      "run.bat": "@echo off\r\n",
      "nested/file with space.yml": "a:\n  b: 1\n",
      "image.png": Buffer.from("\0\r\n  \u0000"),
    });
    assert.equal(result.status, 0, result.stdout + result.stderr);
  });

  it("detects missing final newlines, trailing whitespace, and wrong line endings", { skip }, (t) => {
    const result = format(t, {
      "nofinal.txt": "no newline",
      "trailing.txt": "trailing  \n",
      "crlf.txt": "a\r\nb\r\n",
    });
    assert.equal(result.status, 1);
    for (const name of ["nofinal.txt", "trailing.txt", "crlf.txt"]) {
      assert.ok(result.stdout.includes(name), `${name} was not reported`);
    }
  });

  it("detects indentation and encoding violations", { skip }, (t) => {
    const result = format(t, {
      "three.yml": "a:\n   b: 1\n",
      "tab.yml": "a:\n\tb: 1\n",
      "latin1.txt": Buffer.from("caf\u00e9\n", "latin1"),
    });
    assert.equal(result.status, 1);
    for (const name of ["three.yml", "tab.yml", "latin1.txt"]) {
      assert.ok(result.stdout.includes(name), `${name} was not reported`);
    }
  });

  it("validates option-like names and excludes ignored files", { skip }, (t) => {
    const result = format(t, {
      ".gitignore": "ignored.txt\n",
      "-option.txt": "trailing  \n",
      "ignored.txt": "trailing  \n",
    });
    assert.equal(result.status, 1);
    assert.ok(result.stdout.includes("-option.txt"));
    assert.ok(!result.stdout.includes("ignored.txt"));
  });
});

// -------------------------------------------------- binary integrity

describe("verified tool installation", () => {
  const noDownload = async () => {
    throw new Error("unexpected download");
  };

  it("installs from a verified archive and reuses the verified cache", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    const cacheDirectory = join(temporaryDirectory(t, "cache"), "cache");
    const executable = await installEditorconfigChecker({
      manifest: fixture.manifest,
      cacheDirectory,
      fetchArchive: async () => fixture.archive,
    });
    assert.equal(readFileSync(executable, "utf8"), "fixture executable");
    assert.deepEqual(readdirSync(cacheDirectory), ["editorconfig-checker"]);
    const again = await installEditorconfigChecker({
      manifest: fixture.manifest,
      cacheDirectory,
      fetchArchive: noDownload,
    });
    assert.equal(again, executable);
  });

  it("requests the pinned release URL", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    let requested;
    await installEditorconfigChecker({
      manifest: fixture.manifest,
      cacheDirectory: join(temporaryDirectory(t, "cache"), "cache"),
      fetchArchive: async (url) => {
        requested = url;
        return fixture.archive;
      },
    });
    assert.equal(
      requested,
      "https://github.com/example/fixture/releases/download/v0.0.0/fixture.tar.gz",
    );
  });

  it("rejects an invalid archive checksum before extraction", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    const cacheDirectory = join(temporaryDirectory(t, "cache"), "cache");
    await assert.rejects(
      installEditorconfigChecker({
        manifest: withManifest(fixture, { archiveSha256: "0".repeat(64) }),
        cacheDirectory,
        fetchArchive: async () => fixture.archive,
      }),
      IntegrityError,
    );
    assert.equal(existsSync(cacheDirectory), false, "nothing may be written before verification");
  });

  it("rejects tampered download content", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    const cacheDirectory = join(temporaryDirectory(t, "cache"), "cache");
    await assert.rejects(
      installEditorconfigChecker({
        manifest: fixture.manifest,
        cacheDirectory,
        fetchArchive: async () => Buffer.concat([fixture.archive, Buffer.from("tamper")]),
      }),
      IntegrityError,
    );
    assert.equal(existsSync(cacheDirectory), false);
  });

  it("rejects an archive whose executable does not match and leaves no files", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    const cacheDirectory = join(temporaryDirectory(t, "cache"), "cache");
    await assert.rejects(
      installEditorconfigChecker({
        manifest: withManifest(fixture, { executableSha256: "1".repeat(64) }),
        cacheDirectory,
        fetchArchive: async () => fixture.archive,
      }),
      IntegrityError,
    );
    assert.ok(cacheIsEmpty(cacheDirectory));
  });

  it("rejects an altered cached executable without replacing it", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    const cacheDirectory = join(temporaryDirectory(t, "cache"), "cache");
    const executable = await installEditorconfigChecker({
      manifest: fixture.manifest,
      cacheDirectory,
      fetchArchive: async () => fixture.archive,
    });
    writeFileSync(executable, "altered");
    await assert.rejects(
      installEditorconfigChecker({
        manifest: fixture.manifest,
        cacheDirectory,
        fetchArchive: noDownload,
      }),
      (error) => error instanceof IntegrityError && /cached/.test(error.message),
    );
    assert.equal(readFileSync(executable, "utf8"), "altered");
  });

  it("fails when the download fails", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    const cacheDirectory = join(temporaryDirectory(t, "cache"), "cache");
    await assert.rejects(
      installEditorconfigChecker({
        manifest: fixture.manifest,
        cacheDirectory,
        fetchArchive: async () => {
          throw new Error("network down");
        },
      }),
      /network down/,
    );
    assert.ok(cacheIsEmpty(cacheDirectory));
  });

  it("fails on unsupported platforms and missing or malformed checksums", async (t) => {
    const fixture = createArchiveFixture(t);
    if (!fixture) return t.skip("tar is not available");
    const options = { cacheDirectory: temporaryDirectory(t, "cache"), fetchArchive: noDownload };
    await assert.rejects(
      installEditorconfigChecker({ ...options, manifest: fixture.manifest, platform: "plan9" }),
      /Unsupported platform/,
    );
    for (const changes of [
      { archiveSha256: undefined },
      { executableSha256: undefined },
      { archiveSha256: "abc" },
      { executableSha256: "G".repeat(64) },
    ]) {
      await assert.rejects(
        installEditorconfigChecker({ ...options, manifest: withManifest(fixture, changes) }),
        /Missing or invalid/,
      );
    }
  });

  it("never invokes a cached executable that fails verification (production path)", (t) => {
    const asset = selectAsset(defaultManifest);
    const cacheDirectory = temporaryDirectory(t, "cache");
    const directory = join(cacheDirectory, "editorconfig-checker", defaultManifest.version, asset.key);
    mkdirSync(directory, { recursive: true });
    const marker = join(cacheDirectory, "executed");
    const executable = join(directory, asset.executable);
    writeFileSync(executable, isWindows ? "not an executable" : `#!/bin/sh\ntouch "${marker}"\n`);
    chmodSync(executable, 0o755);

    const repo = createRepo(t, { "file.txt": "ok\n" });
    const result = run("run-with-files.mjs", ["format"], repo, { QUALITY_TOOLS_CACHE_DIR: cacheDirectory });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Integrity check failed/);
    assert.equal(existsSync(marker), false, "the unverified executable must not run");
  });

  it("has a complete, well-formed pinned manifest", () => {
    assert.match(defaultManifest.version, /^v\d+\.\d+\.\d+$/);
    for (const [platform, key] of Object.entries(defaultManifest.platforms)) {
      const [os, arch] = platform.split("-");
      const asset = selectAsset(defaultManifest, os, arch);
      assert.equal(asset.key, key);
      assert.ok(asset.archive.endsWith(".tar.gz"));
      assert.equal(asset.executable.endsWith(".exe"), os === "win32");
    }
  });
});

// ------------------------------------------------- aggregate command

describe("aggregate quality command", () => {
  const npmExecPath = process.env.npm_execpath;
  const skip = npmExecPath ? false : "npm_execpath is not set; run through `npm run test:quality`";
  const aggregate = (t, failing) => {
    const scriptsJson = Object.fromEntries(
      ["lint:markdown", "lint:yaml", "lint:format", "lint:conflicts"].map((name) => [
        name,
        failing.includes(name) ? "node -e \"process.exit(3)\"" : "node -e \"process.exit(0)\"",
      ]),
    );
    const repo = createRepo(t, { "package.json": JSON.stringify({ private: true, scripts: scriptsJson }) });
    return run("run-all.mjs", [], repo, { npm_execpath: npmExecPath });
  };

  it("runs every check and succeeds when all pass", { skip }, (t) => {
    const result = aggregate(t, []);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  });

  it("runs every check and fails when any check fails", { skip }, (t) => {
    const result = aggregate(t, ["lint:yaml", "lint:conflicts"]);
    assert.equal(result.status, 1);
    for (const name of ["lint:markdown", "lint:yaml", "lint:format", "lint:conflicts"]) {
      assert.ok(result.stdout.includes(`> ${name}`), `${name} did not run`);
    }
    assert.match(result.stderr, /failed: lint:yaml, lint:conflicts/);
  });
});
