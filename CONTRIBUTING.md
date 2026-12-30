# Contributing

Thank you for your interest in contributing. This document describes the contribution process.

## Workflow

This repository uses GitHub Flow with `main` as the default branch.

1. Open an issue to discuss significant changes before starting work.
2. Create a short-lived branch from `main`.
3. Make focused changes that address a single concern.
4. Open a pull request against `main`.
5. Complete the applicable review process and address any review feedback.
6. Pull requests are integrated with Squash and Merge.

Branch naming, Conventional Commits, pull request rules, and releases are defined in the [Git Workflow](docs/development/git-workflow.md).

## Issues and Pull Requests

- Use the Bug Report or Feature Request form to open an issue. Use a blank issue for technical work and other tasks the forms do not cover.
- Check existing issues first, and never include secrets or sensitive information.
- Complete every section of the pull request template. Report passed, failed, and unexecuted checks accurately, and justify any item that does not apply.
- Use a Conventional Commits pull request title.

## Standards

Follow the [Engineering Standards](docs/development/standards.md), including the Definition of Ready and the Definition of Done. Follow the formatting rules in [.editorconfig](.editorconfig).

## Validation

Before opening a pull request:

- Review your changes for accuracy, consistency, and unintended modifications.
- Check that links in documentation resolve correctly.
- Run `npm ci --ignore-scripts` once, then `npm run quality` and `npm run test:quality`, before opening a pull request. See [Repository Quality Checks](docs/development/testing.md#repository-quality-checks) for prerequisites, GitHub Actions, and limitations.
- Run any other checks described in the [Testing Strategy](docs/development/testing.md) that apply to your change.

All applicable automated checks must pass before a pull request is merged.

## Review

Maintainers review pull requests for correctness, clarity, and consistency with the repository's purpose. Keep pull requests small and descriptive to simplify review.

## Changelog

Record notable changes under the `[Unreleased]` section of [CHANGELOG.md](CHANGELOG.md), following [Keep a Changelog](https://keepachangelog.com/).

## Security

Do not report security vulnerabilities through public issues or pull requests. Follow the [Security Policy](SECURITY.md) instead.

## License

Contributions are licensed under the repository's license, as stated in [LICENSE](LICENSE).
