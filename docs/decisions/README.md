# Architecture Decision Records

Conventions for recording significant architectural decisions. For general architecture documentation, see the [Architecture Documentation](../architecture/README.md).

## Purpose

An Architecture Decision Record (ADR) captures a significant decision, its context, and its consequences. ADRs preserve the reasoning behind a design so that future contributors understand why it was chosen and when it can be reconsidered.

## When to Create an ADR

Create an ADR for a decision that is significant, hard to reverse, or affects the structure or quality attributes of the system. Examples include:

- Choosing or replacing a major technology, framework, or platform.
- Defining system boundaries, integration approaches, or data storage strategy.
- Establishing security, deployment, or compatibility approaches.
- Adopting a convention that affects the whole project.

Do not create ADRs for routine implementation choices.

## File Naming

Each ADR is a Markdown file named `NNNN-short-decision-title.md`:

- `NNNN` is a sequential four-digit number.
- The title is lowercase, hyphen-separated, and in English.
- Example: `0001-record-architecture-decisions.md`

Number `0000` is reserved for the [ADR template](0000-adr-template.md). Actual decisions start at `0001`. Never reuse the number of an existing ADR.

## Status

| Status | Meaning |
| --- | --- |
| Proposed | The decision is under discussion. |
| Accepted | The decision has been approved and applies. |
| Deprecated | The decision no longer applies, and nothing replaces it. |
| Superseded | A newer ADR replaces the decision. |

## Maintaining ADRs

- Preserve accepted decisions and their historical rationale.
- To change a decision, create a new ADR. Mark the old ADR as Superseded and link it to its replacement, and reference the old ADR from the new one.
- Status and cross-reference updates are allowed. Do not rewrite the historical context, decision, or rationale.

## Creating an ADR

1. Copy [0000-adr-template.md](0000-adr-template.md) to a new file using the next available number.
2. Complete each section, following the instructions in the template, and remove the instructions.
3. Set the status to Proposed.
4. Submit the ADR in a pull request. When the decision is approved, update the status to Accepted.
