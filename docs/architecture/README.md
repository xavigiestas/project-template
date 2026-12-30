# Architecture Documentation

Guide for documenting the architecture of a project. It is technology-independent and does not describe any specific system.

## Principles

- Grow the documentation progressively with the complexity and actual needs of the project. A small project may need only a short overview.
- Document only what exists or has been decided. Do not create empty or speculative documents.
- Keep each fact in one place and link to it elsewhere.
- Record the reasoning behind significant decisions in [Architecture Decision Records](../decisions/README.md).

## Topics

Cover the following topics as they become relevant:

| Topic | Content |
| --- | --- |
| System context | The purpose of the system, its users, and the external systems it interacts with. |
| Architecture overview | The main structure of the system and how its parts fit together. |
| Components and responsibilities | The major components and what each is responsible for. |
| Data architecture | The main data, where it is stored, and how it flows. |
| Integrations | Interfaces with external systems, including protocols and ownership. |
| Security architecture | Trust boundaries, authentication, authorization, and protection of sensitive data. |
| Deployment architecture | How and where the system runs, and how changes reach production. |
| Quality attributes | The qualities that matter most, such as reliability, performance, and maintainability. |
| Constraints | Technical, organizational, or regulatory limits on the design. |
| Trade-offs | The compromises made between competing qualities or constraints. |
| Architectural decisions | Links to the relevant ADRs. |

## C4 Model

The [C4 model](https://c4model.com/) is an optional reference for describing architecture at four levels of detail:

1. **System Context:** the system, its users, and the other systems it interacts with.
2. **Container:** the separately runnable or deployable parts of the system, such as applications and data stores.
3. **Component:** the major building blocks inside a container and their responsibilities.
4. **Code:** the implementation detail of a component, usually derived from the code itself.

Use only the levels that add value. Documentation at every level is not required, and no diagramming tool is mandated.
