# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- EditorConfig defining UTF-8, LF line endings, two-space indentation, and final newlines.
- Git attributes for LF normalization, CRLF Windows scripts, and binary file handling.
- Generic Git ignore rules for operating system files, local IDE settings, temporary files, logs, local environment files, and private keys and credentials.
- MIT license.
- Repository overview, usage, and customization guidance in `README.md`.
- Contribution guidelines in `CONTRIBUTING.md`.
- Private vulnerability reporting policy in `SECURITY.md`.
- Changelog following Keep a Changelog.
- Engineering standards with a Definition of Ready and a Definition of Done in `docs/development/standards.md`.
- Testing strategy and quality expectations in `docs/development/testing.md`.
- Git workflow, commit, pull request, and release conventions in `docs/development/git-workflow.md`.
- Documentation index in `docs/README.md`.
- Architecture documentation guide with an optional C4 model reference in `docs/architecture/README.md`.
- Local quality checks for Markdown, YAML, formatting, and merge conflict markers, configured as npm development tooling.
- Quality workflow for GitHub Actions that runs the local checks and validates workflows with actionlint.
- GitHub issue forms for bug reports and feature requests, with issue configuration enabling blank issues.
- Pull request template aligned with the engineering standards, testing strategy, and Git workflow.
- Architecture Decision Record conventions in `docs/decisions/README.md` and a reusable template in `docs/decisions/0000-adr-template.md`.
