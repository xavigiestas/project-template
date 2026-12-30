# Engineering Standards

Technology-independent standards for design, implementation, security, dependencies, documentation, and delivery. Testing is covered in [testing.md](testing.md). Branching, commits, pull requests, and releases are covered in [git-workflow.md](git-workflow.md).

## Design Principles

Apply these principles pragmatically. Do not add complexity without a concrete justification.

| Principle | Application |
| --- | --- |
| KISS | Prefer the simplest solution that meets the requirement. |
| SOLID | Apply the five principles below where they reduce coupling and ease change. |
| DRY | Keep one authoritative representation of each rule or piece of knowledge. Tolerate small duplication over a premature abstraction. |
| YAGNI | Implement only what is required now. |
| Clean Code | Write code that is readable, small in scope, and easy to change. |
| Separation of Concerns | Keep distinct responsibilities in distinct units. |
| Security by Design | Consider security from the start, not as a final step. |
| Testability | Design units so they can be verified in isolation. |
| Fail Fast | Detect invalid state and input early and report it explicitly. |
| Convention over Configuration | Prefer established conventions and sensible defaults over custom configuration. |

### SOLID

- **Single Responsibility:** a unit has one reason to change.
- **Open/Closed:** extend behavior without modifying stable code, where variation is real.
- **Liskov Substitution:** subtypes must be usable wherever their base type is expected.
- **Interface Segregation:** prefer small, focused interfaces over large general ones.
- **Dependency Inversion:** depend on abstractions rather than concrete implementations, where it aids testing or change.

Do not introduce abstractions for hypothetical needs.

## Language and Naming

- Write identifiers, comments, tests, documentation, database names, API endpoints, commits, issues, and pull requests in English.
- User-facing content and localization are project-specific.
- Use expressive, consistent names that describe purpose.
- Keep code readable and consistently formatted. Follow [.editorconfig](../../.editorconfig).
- Write comments that explain intent or non-obvious decisions, not obvious behavior.

## Error Handling

- Handle errors at the level that can act on them. Do not silence them.
- Return or log enough context to diagnose a failure.
- Do not expose sensitive information or internal implementation details in error messages.

## Security

- Validate all external input at system boundaries. Apply sanitization and output encoding according to the context in which data is used, and use parameterized operations (for example, for queries and commands) where applicable.
- Apply the principle of least privilege to people, services, credentials, and CI/CD permissions.
- Use established authentication and cryptographic solutions. Do not implement custom ones.
- Use secure defaults. Keep configuration separate from code, and manage secrets with a dedicated mechanism instead of the repository.
- Monitor dependencies for known vulnerabilities, and reference dependencies and CI/CD components in a controlled way, such as pinned versions.
- Use synthetic data in tests, examples, and demonstrations.
- Never commit secrets, credentials, or sensitive personal data, and keep them out of logs.
- Review changes before committing to prevent accidental exposure of sensitive data.
- For web applications, consider the [OWASP Top 10](https://owasp.org/www-project-top-ten/) as a baseline of common risks.

Report vulnerabilities as described in [SECURITY.md](../../SECURITY.md).

## Dependency Management

- Justify every new dependency. Prefer existing solutions already in the project or its platform.
- Assess maturity, maintenance activity, compatibility, licensing, and security before adopting a dependency.
- Require explicit justification for experimental or unstable dependencies.
- Control versions explicitly and use lockfiles where the ecosystem supports them.
- Assess major upgrades and known vulnerabilities before updating.
- Remove unused dependencies.

## Documentation

- Treat documentation as code: version it, review it, and update it with the behavior it describes.
- Keep a single source of truth for each rule. Link to it instead of duplicating it.
- Record significant architectural decisions in architectural decision records (ADRs), following the [ADR guide](../decisions/README.md).

## Development Lifecycle

Work moves through these stages, with feedback from each stage informing the next:

1. Requirements
2. Analysis
3. Design
4. Implementation
5. Testing
6. Review
7. Integration
8. Release
9. Feedback

## Definition of Ready

Work is ready to start when it has:

- A clear objective and defined scope.
- Acceptance criteria.
- Identified dependencies.
- Approved technical decisions.
- No material ambiguities remaining.
- A validation strategy.

## Definition of Done

Work is done when:

- All acceptance criteria are met and the change stays within scope.
- The change follows these standards.
- Relevant tests exist and pass.
- Applicable checks and builds pass, and any warnings are justified.
- Documentation is updated.
- Security has been considered, and no secrets or sensitive data are introduced.
- There are no known regressions.
- Known limitations are disclosed.
- Review is complete.
