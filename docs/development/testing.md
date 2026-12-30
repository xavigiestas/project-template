# Testing Strategy

Technology-independent testing practices and quality expectations. General standards are in [standards.md](standards.md).

## Approach

Use the testing pyramid as a reference, not a mandatory distribution: favor many fast, focused tests and fewer broad, slower ones. Choose the mix that gives the most confidence for the project.

## Test Types

| Type | Purpose |
| --- | --- |
| Unit | Verify a small unit of behavior in isolation. |
| Integration | Verify that components work together, including boundaries with external systems. |
| End-to-end | Verify essential user flows through the whole system. |
| Regression | Prevent previously fixed or working behavior from breaking. |
| Security | Verify input validation, authentication, authorization, and protection of sensitive data. |

Regression and security tests are defined by purpose, not by level. They can exist at the unit, integration, and end-to-end levels.

## Test Quality

- Tests are independent: they do not depend on execution order or shared state.
- Tests are deterministic: the same input always produces the same result. Control time, randomness, and external state where applicable, for example with fixed clocks, seeded generators, and test doubles.
- Use synthetic data. Never use real personal or sensitive data.
- Structure tests as Arrange-Act-Assert, or describe behavior as Given-When-Then.
- Name tests after the behavior they verify.

## Scenarios

Cover, as applicable:

- Valid and invalid input.
- Boundary values.
- Success and failure paths.

## Priorities

Prioritize testing for:

- Critical business rules.
- Authentication and authorization.
- Financial operations.
- Essential user flows.

## Requirements

- Changed behavior requires relevant tests.
- Bug fixes require a regression test that fails without the fix, where technically applicable. Document the justification when no such test is added.
- Do not impose a universal coverage threshold. Use coverage to find untested risk, not as a goal.
- Never weaken, disable, or remove tests to hide failures.

## Quality Checks

Run the applicable formatting, linting, build, testing, and security checks before integration. When reporting results, distinguish between checks that passed, checks that failed, and checks that were not executed. Do not report an unexecuted check as passed.

## Repository Quality Checks

This repository includes technology-independent quality checks that run locally and in GitHub Actions. The `package.json` file configures development tooling only. It is not an application stack, and it has no production dependencies.

### Prerequisites

- Node.js 24 or later (`>=24.14.0`) and npm.
- Git, because the checks use Git to select files.
- `tar`, which is built into Windows 10 and later, macOS, and most Linux distributions.
- Network access on first use, to download the formatting tool.

### Setup and Commands

Install the pinned dependencies from the lockfile without running dependency scripts:

```text
npm ci --ignore-scripts
```

| Command | Purpose |
| --- | --- |
| `npm run lint:markdown` | Markdown rules, using `markdownlint-cli2` and [.markdownlint-cli2.yaml](../../.markdownlint-cli2.yaml). |
| `npm run lint:yaml` | YAML 1.2 syntax and duplicate mapping keys, including multi-document files. |
| `npm run lint:format` | The rules in [.editorconfig](../../.editorconfig), using `editorconfig-checker`. |
| `npm run lint:conflicts` | Unresolved merge conflict markers. |
| `npm run quality` | All four checks. It runs every check and fails if any check fails. |
| `npm run test:quality` | Regression tests for the quality tooling. It is separate from `npm run quality`. |

The scripts are in `scripts/quality/` and the tests are in `tests/quality/`.

### File Selection

The checks cover tracked files and untracked files that Git does not ignore, so new files can be validated before staging. Git ignore rules, including the local exclude file, are respected. Deleted files, symbolic links, directories, and submodule entries are skipped. Files below a directory that is a symbolic link or Windows junction are skipped as well, so selected files always stay inside the repository. Paths are read null-delimited and passed to tools without a shell, so spaces and special characters are supported.

Binary files are excluded from formatting and conflict checks. A file is binary when a null byte appears in its first 8,000 bytes. `editorconfig-checker` also skips `package-lock.json` by default. It enforces character encoding, line endings, final newlines, trailing whitespace, indentation style, and indentation size. Markdown trailing-whitespace, Makefile tab, and Windows batch line-ending exceptions come from `.editorconfig`.

Paths are passed to tools in batches below a conservative command-line length. Markdown files are passed to `markdownlint-cli2` as literal paths (`--` and a `:` prefix), so names that contain glob characters or start with `-` are still validated.

### Verified Formatting Tool

`editorconfig-checker` is run as the upstream executable, not through its npm wrapper, because the wrapper downloads an unverified binary. `scripts/quality/tools.json` is the single source for the pinned version, the supported platforms, and the SHA-256 checksums. On each run, `scripts/quality/tools.mjs`:

1. Reuses the cached executable only if its SHA-256 matches the pinned value. A mismatch fails the run, and the cached file is never executed.
2. Otherwise downloads the pinned release archive, verifies its SHA-256 before extraction, extracts it, and verifies the executable again before installing it in `node_modules/.cache/quality-tools/`.
3. Fails on a missing checksum, an unsupported platform, a failed download, or any mismatch.

The cache is inside `node_modules/`, which Git ignores, and `npm ci` removes it. Set `QUALITY_TOOLS_CACHE_DIR` to use another cache location. Supported platforms are Windows (x64, arm64), Linux (x64, arm64), and macOS (x64, arm64). Other platforms fail with an explicit message.

#### Updating the Pinned Version

1. Select a release of `editorconfig-checker/editorconfig-checker`, and confirm that it passes `gh release verify <tag> --repo editorconfig-checker/editorconfig-checker`.
2. For each archive in `tools.json`, confirm `gh release verify-asset <tag> <archive> --repo editorconfig-checker/editorconfig-checker`, and compare its SHA-256 with the release's `checksums.txt`.
3. Extract each verified archive, and record the SHA-256 of its executable.
4. Update only `tools.json`: the version, the archive checksums, and the executable checksums.
5. Run `npm run quality` and `npm run test:quality`.

Never take a checksum from an unverified download alone. `tools.json` is the authoritative source for the pinned version and checksums.

#### Updating Other Pinned Tools

- **GitHub Actions:** choose a published (not pre-release) version from the official upstream repository, and resolve its tag to a full commit SHA, dereferencing annotated tags. Confirm that the commit belongs to the upstream repository. Update the SHA and its version comment together.
- **actionlint:** update `ACTIONLINT_VERSION` and `ACTIONLINT_SHA256` in the workflow together. Take the checksum from the upstream release's checksum file, and confirm it matches the digest GitHub reports for the asset.
- **After any update:** run `npm run quality` and `npm run test:quality`, and run `actionlint` locally.

### GitHub Actions

The Quality workflow ([quality.yml](../../.github/workflows/quality.yml)) runs on pushes to `main`, on pull requests targeting `main`, and on manual dispatch. It runs the `Quality` job on Linux with read-only permissions, which:

1. Installs dependencies with `npm ci --ignore-scripts`.
2. Runs `npm run quality`.
3. Runs `npm run test:quality`.
4. Installs a pinned, checksum-verified `actionlint` and validates the workflows.

Actions are pinned to full commit SHAs. Configure the `Quality` check as a required status check in repository settings; the template does not do this.

### Local actionlint

`actionlint` is not an npm dependency, so the local commands do not run it. To validate workflows locally, [install actionlint](https://github.com/rhysd/actionlint) and run `actionlint` from the repository root.

### Regression Tests

`npm run test:quality` uses the Node.js test runner and the standard library only. Each test runs in an isolated temporary directory or Git repository that is removed afterward, and the tests need no network access. The tests ignore inherited `GIT_*` variables and user and system Git configuration. They cover file selection, binary detection, YAML and conflict-marker validation, Markdown and formatting integration, exit-code propagation, and integrity verification, including rejection of invalid checksums and altered cached executables before any execution. Tests that need a platform capability or an installed tool are skipped with a reason, for example symbolic links where they cannot be created, junction tests outside Windows, or formatting integration before `npm run lint:format` has installed the verified tool. An integrity failure or other unexpected error in the installed tool fails the run instead of skipping.

### Known Limitations

- YAML validation checks syntax and duplicate keys only. It does not validate GitHub Issue Forms or workflow schemas, and it does not confirm how GitHub renders them. `actionlint` covers workflows only.
- The conflict marker check is a heuristic. It reports `<<<<<<<` and `>>>>>>>` at the start of a line, and `=======` or `|||||||` inside a conflict block. Documentation that shows these markers at the start of a line is reported.
- The binary heuristic can misclassify a file whose first null byte appears after 8,000 bytes.
- Integrity verification protects the download and the cache. It does not protect against someone who can already modify files and scripts in the working tree.
- The formatting tool is supported on the platforms listed above, but the GitHub Actions workflow runs on Linux only. Other platforms and architectures are not independently validated by this repository's CI.

### Dependency Advisory: KaTeX (GHSA-238p-pmpm-9mq7)

`npm audit` reports four low-severity entries for one advisory: GHSA-238p-pmpm-9mq7 (CVE-2026-103923, CWE-807) in `katex` versions `>=0.11.0 <0.18.2`. The other three entries (`micromark-extension-math`, `markdownlint`, and `markdownlint-cli2`) are reported only because they depend on `katex`. The installed chain is `markdownlint-cli2` 0.25.0, `markdownlint` 0.42.2, `micromark-extension-math` 3.1.0, and `katex` 0.16.47.

- **Prerequisites and impact:** the advisory describes a read-side prototype pollution gadget. It applies only when `Object.prototype` has already been polluted by other software, or an attacker controls the options object, and KaTeX then renders attacker-controlled math. Exploitation needs the rendered output to be inserted into a web page without sanitization.
- **Reachability:** `markdownlint` imports only the `math` syntax extension, which tokenizes math. The package that loads `katex` also exports an HTML renderer, but neither `markdownlint` nor `markdownlint-cli2` calls it, so `katex` rendering is never invoked. The checks produce text diagnostics and no HTML.
- **Untrusted pull requests:** linting Markdown from a pull request tokenizes it without rendering, and the workflow has read-only permissions and no secrets.
- **Fix availability:** KaTeX 0.18.2 fixes the advisory, but `micromark-extension-math` 3.1.0, the latest release, depends on `katex ^0.16.0`. No compatible fix exists in the current `markdownlint` or `markdownlint-cli2` releases. The only fix offered by `npm audit` is a breaking downgrade to `markdownlint-cli2` 0.16.0, which is not applied. No overrides or suppressions are used.
- **Residual risk:** low. The vulnerable function is not reachable through the quality checks.
- **Reassess when:** `markdownlint` or `micromark-extension-math` allows `katex` 0.18.2 or later, a new advisory affects the chain, or the tooling starts rendering math or producing HTML from Markdown. This assessment was based on the GitHub advisory, npm registry metadata, and inspection of the installed packages.

### Extending the Pipeline

Projects built from this template can add technology-specific checks, such as language linters, builds, tests, and security scans, as further npm scripts or workflow steps. Add them to the `quality` script or the workflow, and document them here.
