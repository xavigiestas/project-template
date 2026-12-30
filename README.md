# project-template

A technology-agnostic repository foundation for consistent, maintainable, and professional software projects.

## Versions and Releases

This repository follows [Semantic Versioning](https://semver.org/). Published versions and their release notes are listed on the [Releases page](https://github.com/xavigiestas/project-template/releases). Notable changes for each version are recorded in the [changelog](CHANGELOG.md).

## Purpose and Audience

This repository is a reusable foundation for professional software projects. It is intended for developers and teams who want consistent repository conventions from the first commit, without committing to a specific language, framework, or hosting provider.

It is not an application and contains no application source code.

## Available Features

- Consistent editor formatting through [.editorconfig](.editorconfig): UTF-8, LF line endings, two-space indentation, and final newlines.
- Line-ending normalization and binary file handling through [.gitattributes](.gitattributes).
- A generic [.gitignore](.gitignore) covering operating system files, local IDE settings, temporary files, logs, local environment files, and private keys and credentials.
- The [MIT License](LICENSE).
- An [architecture documentation guide](docs/architecture/README.md) with an optional C4 model reference.
- [Architecture Decision Record](docs/decisions/README.md) conventions and a reusable [ADR template](docs/decisions/0000-adr-template.md).
- Engineering standards, a Definition of Ready, and a Definition of Done in [docs/development/standards.md](docs/development/standards.md).
- A testing strategy and quality expectations in [docs/development/testing.md](docs/development/testing.md).
- Branching, commit, pull request, and release conventions in [docs/development/git-workflow.md](docs/development/git-workflow.md).
- A [documentation index](docs/README.md).
- Local and GitHub Actions quality checks for Markdown, YAML, formatting, merge conflict markers, and workflows, with a verified formatting tool and regression tests for the tooling. See [Repository Quality Checks](docs/development/testing.md#repository-quality-checks).
- GitHub issue forms for bug reports and feature requests, and a [pull request template](.github/PULL_REQUEST_TEMPLATE.md), in [.github/](.github/).
- Contribution guidelines in [CONTRIBUTING.md](CONTRIBUTING.md).
- A private vulnerability reporting policy in [SECURITY.md](SECURITY.md).
- A record of notable changes, following Keep a Changelog, in [CHANGELOG.md](CHANGELOG.md).

## Repository Structure

```text
.github/
  ISSUE_TEMPLATE/
    bug_report.yml
    config.yml
    feature_request.yml
  workflows/
    quality.yml
  PULL_REQUEST_TEMPLATE.md
docs/
  architecture/
    README.md
  decisions/
    0000-adr-template.md
    README.md
  development/
    git-workflow.md
    standards.md
    testing.md
  README.md
scripts/
  quality/
    check-conflicts.mjs
    check-yaml.mjs
    git-files.mjs
    run-all.mjs
    run-with-files.mjs
    tools.json
    tools.mjs
tests/
  quality/
    quality.test.mjs
.editorconfig
.gitattributes
.gitignore
.markdownlint-cli2.yaml
CHANGELOG.md
CONTRIBUTING.md
LICENSE
package-lock.json
package.json
README.md
SECURITY.md
```

## Usage

### Create a Repository from the Template

This repository is a GitHub template repository.

1. Select **Use this template** on the repository page, then **Create a new repository**. Alternatively, run `gh repo create my-project --template xavigiestas/project-template --private`. Here, `my-project` is an example repository name; use `--public` instead of `--private` when a public repository is intended.
2. Customize the new repository as described below.
3. Configure the new repository's settings.

### Reuse the Files Manually

1. Clone or download this repository.
2. Copy the required public template files into your new repository.
3. Customize the documentation as described below.
4. Make your first commit in the new repository.

## Customization

- Replace the project name and description in `README.md`.
- Choose an appropriate license for your new project. Preserve the original copyright and MIT license notices for reused material where required.
- Review `CONTRIBUTING.md`, `SECURITY.md`, and the documents in `docs/`, and adapt them to your project and reporting channels.
- Create the `bug` and `enhancement` labels used by the issue forms if your new repository does not already have them.
- Configure your repository's settings, required status checks, and security reporting features yourself. They are not inherited from a template; see the recommendations in the [Git Workflow](docs/development/git-workflow.md).
- Start a new `CHANGELOG.md` for your project, keeping the `[Unreleased]` section.
- Keep or adapt the quality tooling as a set: the workflow `.github/workflows/quality.yml`, `package.json` and `package-lock.json`, `scripts/quality/`, `tests/quality/`, `.markdownlint-cli2.yaml`, and `.editorconfig`. Preserve the `node_modules/` exclusion in `.gitignore` when you keep the tooling. It is development tooling, not an application stack. See [Repository Quality Checks](docs/development/testing.md#repository-quality-checks).
- Extend `.editorconfig` and `.gitignore` with the conventions of your chosen technology stack.

## Project Information

- [Documentation](docs/README.md)
- [Contributing](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [License](LICENSE)
