# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-30

### Added

- Repository foundation: EditorConfig, Git attributes for LF normalization, CRLF Windows scripts and binary files, generic Git ignore rules, and the MIT license.
- Repository overview, usage, and customization guidance in `README.md`, with contribution guidelines in `CONTRIBUTING.md`, a private vulnerability reporting policy in `SECURITY.md`, and this changelog.
- Engineering standards with a Definition of Ready and a Definition of Done, a testing strategy, and Git workflow, commit, pull request, and release conventions in `docs/development/`.
- Documentation index in `docs/README.md`.
- Architecture documentation guide with an optional C4 model reference in `docs/architecture/README.md`.
- Architecture Decision Record conventions in `docs/decisions/README.md` and a reusable template in `docs/decisions/0000-adr-template.md`.
- GitHub issue forms for bug reports and feature requests, issue configuration enabling blank issues, and a pull request template aligned with the engineering standards.
- Local quality checks for Markdown, YAML, formatting, and merge conflict markers, configured as npm development tooling with a verified, pinned `editorconfig-checker` executable.
- Regression tests for the quality tooling, run with the Node.js test runner.
- Quality workflow for GitHub Actions that runs the quality checks and tooling tests and validates workflows with actionlint.
