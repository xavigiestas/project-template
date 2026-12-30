# Git Workflow

Branching, commits, pull requests, and releases. General standards are in [standards.md](standards.md).

## Branching

This repository uses GitHub Flow. `main` is the default branch and is always releasable. Create short-lived branches from `main` and integrate them through pull requests. There is no permanent `develop` branch.

Branch names are lowercase and hyphen-separated, with one of these prefixes:

| Prefix | Use |
| --- | --- |
| `feat/` | New functionality |
| `fix/` | Bug fixes |
| `refactor/` | Code restructuring without behavior change |
| `docs/` | Documentation |
| `test/` | Tests |
| `chore/` | Maintenance |
| `ci/` | Continuous integration |
| `perf/` | Performance improvements |
| `hotfix/` | Urgent production fixes |

Example: `docs/update-contribution-guide`

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/): `<type>[optional scope]: <description>`.

| Type | Use |
| --- | --- |
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation changes only |
| `style` | Formatting changes that do not affect meaning |
| `refactor` | Restructuring without a feature or fix |
| `perf` | A performance improvement |
| `test` | Adding or correcting tests |
| `build` | Build system or dependency changes |
| `ci` | Continuous integration configuration |
| `chore` | Maintenance not covered by another type |
| `revert` | Reverting a previous commit |

- Write the description in the imperative mood, without a trailing period.
- Keep each commit a focused, logical change.

Examples:

```text
feat(auth): add password reset
fix: handle empty input
docs: clarify setup steps
refactor(parser): extract validation
revert: revert "feat(auth): add password reset"
```

### Breaking Changes

Mark a breaking change with `!` before the colon, a `BREAKING CHANGE:` footer, or both:

```text
feat(api)!: remove deprecated endpoint

BREAKING CHANGE: the deprecated endpoint is no longer available.
```

## Pull Requests

- Integrate into `main` through a pull request.
- Applicable checks must pass.
- Resolve all conversations.
- Review the pull request before merging. In collaborative repositories, this means approval from another contributor. In solo-maintained repositories, another contributor's approval is not required; the maintainer reviews the diff and the results of the applicable checks.
- Use Squash and Merge. Confirm that the squash commit message is a valid Conventional Commit.

## Recommended Repository Settings

Repository settings are configured separately in GitHub. They are not inherited automatically from a template, so apply them to each new repository:

- Require pull requests and applicable status checks before merging.
- Require linear history.
- Block force pushes and branch deletion on `main`.
- Delete merged branches automatically.
- Allow squash merging only.

## Issues

Use issues to track significant features, bugs, technical work, and documentation changes.

## Releases

- Use [Semantic Versioning](https://semver.org/).
- Tag releases with a `v` prefix, for example `v1.0.0`.
- Publish each release as a GitHub Release with release notes.
- Record notable changes in [CHANGELOG.md](../../CHANGELOG.md).
- Release automation is optional and not required.

### Versioning

Versions use the form `MAJOR.MINOR.PATCH`:

- **MAJOR:** incompatible changes to the public contract.
- **MINOR:** backward-compatible new functionality.
- **PATCH:** backward-compatible bug fixes.

Versions `0.y.z` are for initial development, and anything may change. The first stable public contract is released as `1.0.0`.

Conventional Commits inform the version increment: `feat` suggests MINOR, `fix` suggests PATCH, and a breaking change suggests MAJOR. The actual compatibility impact on users determines the released version.

### Changelog

Follow [Keep a Changelog](https://keepachangelog.com/). Use these categories, and omit any that are empty:

- `Added`: new features.
- `Changed`: changes to existing functionality.
- `Deprecated`: features to be removed in a future release.
- `Removed`: features removed in this release.
- `Fixed`: bug fixes.
- `Security`: vulnerability fixes.
