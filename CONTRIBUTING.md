# Contributing

Thank you for your interest in contributing. This document describes the contribution process.

## Workflow

This repository uses GitHub Flow with `main` as the default branch.

1. Open an issue to discuss significant changes before starting work.
2. Create a short-lived branch from `main`.
3. Make focused changes that address a single concern.
4. Open a pull request against `main`.
5. Address review feedback until the pull request is approved.
6. Pull requests are integrated with Squash and Merge.

## Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and pull request titles. Because pull requests are squash-merged, use the pull request title as the basis for the final squash commit message and confirm it before merging.

Examples:

```text
feat: add issue templates
fix: correct a broken documentation link
docs: clarify customization steps
chore: update repository configuration
```

## Validation

Before opening a pull request:

- Review your changes for accuracy, consistency, and unintended modifications.
- Follow the formatting rules in [.editorconfig](.editorconfig).
- Check that links in documentation resolve correctly.
- Run any automated quality checks that apply to your change.

All applicable automated checks must pass before a pull request is merged.

## Review

Maintainers review pull requests for correctness, clarity, and consistency with the repository's purpose. Keep pull requests small and descriptive to simplify review.

## Changelog

Record notable changes under the `[Unreleased]` section of [CHANGELOG.md](CHANGELOG.md), following [Keep a Changelog](https://keepachangelog.com/).

## Security

Do not report security vulnerabilities through public issues or pull requests. Follow the [Security Policy](SECURITY.md) instead.

## License

Contributions are licensed under the repository's license, as stated in [LICENSE](LICENSE).
