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
