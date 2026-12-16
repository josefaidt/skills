# ADR format

An ADR (architecture decision record) is a short document that records a decision and the reason for it. ADRs live in a `docs/adr/` directory and take a four-digit sequence number and a slug, as in `0001-slug.md` and `0002-slug.md`. Create the directory lazily, when the first ADR is needed.

## Template

```md
---
type: ADR
title: { Short title of the decision }
description: { One sentence on what was decided }
---

# {Short title of the decision}

{One to three sentences on the context, what was decided, and why.}
```

That is the whole template, and an ADR can be a single paragraph. Its value lies in recording that a decision was made and why.

The frontmatter makes the ADR a concept in the repository's docs bundle, in the [Open Knowledge Format](https://github.com/GoogleCloudPlatform/open-knowledge-format) (OKF) v0.2. Its `type` is `ADR`, unless the repository's existing ADRs or its docs check use another value, such as `type: reference` with an `adr` tag. Then write theirs. Its `title` and `description` let a listing show the decision without opening the file. OKF reserves `index.md` and `log.md`, which a slug never produces, since every ADR filename starts with its number.

## Optional sections

Include these only when they add something a reader needs. Most ADRs need none of them.

- **Status**, when decisions get revisited. Write it as a line under the heading, such as `Status: superseded by ADR-0007`, with a value of `proposed`, `accepted`, `deprecated`, or `superseded by ADR-NNNN`. A superseded or deprecated ADR also sets `status: deprecated` in its frontmatter, the OKF value for a document kept only for links and history.
- **Considered options**, when the rejected alternatives are worth remembering.
- **Consequences**, when non-obvious downstream effects need calling out.

## Numbering

Scan the `docs/adr/` directory you are writing to for its highest number, and add one. Each ADR directory numbers its records on its own, so a context's first ADR is `0001` even when the root `docs/adr/` already holds others.

## What qualifies

The three tests in `SKILL.md` decide whether a decision earns an ADR. A decision that is easy to reverse needs no record, because you will reverse it when you need to. An unsurprising one leaves nobody wondering why, and one with no real alternative leaves nothing to record beyond doing the obvious thing.

Decisions that pass all three tend to fall into these kinds.

- **Architectural shape.** "We're using a monorepo." "The write model is event-sourced, and the read model is projected into Postgres."
- **Integration patterns between contexts.** "Ordering and Billing communicate through domain events, not synchronous HTTP."
- **Technology choices that carry lock-in**, such as a database, message bus, auth provider, or deployment target. A library qualifies only when swapping it out would take a quarter.
- **Boundary and scope decisions.** "Customer data is owned by the Customer context, and other contexts reference it by ID only." The explicit nos are as valuable as the yeses.
- **Deliberate deviations from the obvious path.** "We're using manual SQL instead of an ORM because X." Any choice where a reasonable reader would assume the opposite qualifies, and the record stops the next engineer from "fixing" something deliberate.
- **Constraints not visible in the code.** "We can't use AWS because of compliance requirements." "Response times must be under 200ms because of the partner API contract."
- **Rejected alternatives when the rejection is non-obvious.** If you considered GraphQL and picked REST for subtle reasons, record it, or someone will suggest GraphQL again in six months.
