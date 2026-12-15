# Scaffold

The files the docs workflow step writes, for each workflow. Adapt the paths to the ones settled with the user, and replace `<maintainer>` with the maintainer's GitHub handle.

The `AGENTS.md` sections and CI steps below call the scripts as `bun run docs:guard` and `bun run docs:coverage`, which need the `package.json` scripts further down. A repository with no root `package.json`, such as a Rust project, gets no `package.json` from this skill. In that case write the commands as `bun scripts/behavior-guard.ts` and `bun scripts/criteria-coverage.ts` in the `AGENTS.md` section and the CI steps instead.

## `AGENTS.md` section, RFC workflow

```markdown
## Requirements and design

Each feature is an RFC in `docs/rfcs/<feature>.md`, holding its motivation, its behavior as `MUST`, `SHOULD`, and `MAY` statements with IDs such as `RESET-3.2`, and its design. Load `writing-prose` to write one. The maintainer approves the behavior of a new feature and every change a user would notice. The coordinator approves, on the maintainer's behalf, a change that only records the maintainer's decision or that no user would notice, as `coordinating-sessions` sets out. Agents own the design.

| Status | Who acts | What happens |
| :-- | :-- | :-- |
| `draft` | Agent | Writes the Summary, Motivation, and Behavior sections in a pull request, runs `reviewing-behavior` until it comes back clean, then sets `stage: review` |
| `draft` with `stage: review` | Maintainer, or the coordinator for the changes above | Hears the decisions in plain English in chat. The RFC stays a draft until the approver commits `status: stable` and removes `stage` as the last change to the behavior, then merges |
| `stable` | Agent | Writes the Design section in a new pull request, runs `reviewing-design` until it comes back clean, then cuts tasks from it with `working-with-issues` |
| `stable` with `stage: implemented` | Agent | Set once every `MUST` statement has shipped with a test |

- A change to the Behavior section of a `stable` RFC sets its status back to `draft` with `stage: review` in the same pull request, and it is approved there the same way. `bun run docs:guard` fails a pull request whose behavior changed after the last move from `draft` to `stable`. A dropped or replaced RFC is never deleted, and never retyped so it stops reading as an RFC. It gets `status: deprecated`, plus `superseded-by` when another RFC replaces it.
- A test names each behavior it covers by ID. In TypeScript the ID opens the title, as in `test("RESET-3.2 rejects a used link", ...)`. In Rust it opens the function name in snake_case, as in `fn reset_3_2_rejects_a_used_link()`, and a test that covers a second behavior names it in a doc comment above the function, as in `/// Also covers RESET-3.3.` `bun run docs:coverage` lists every untested behavior, and fails when a `MUST` in an RFC with `stage: implemented` has no test. Code review blocks a pull request that claims a `MUST` with no test.
- Every document in `docs/` is an [OKF v0.2](https://github.com/GoogleCloudPlatform/open-knowledge-format) concept: frontmatter with a `type` such as `RFC`, `PRD`, `Design Document`, or `ADR`, a `title`, and a one-sentence `description`, above the workflow's own keys. Never name a document `index.md` or `log.md`, which OKF reserves. `writing-prose` has the rules.
- `planning-features` runs these steps for a feature, from whichever one it has reached. Code review loads `reviewing-code`. A milestone ends with `milestone-report`.
```

When the maintainer wants sessions to accept their own RFCs, add a standing approval to that section, in the maintainer's words where they gave them, and name the few things still kept for the maintainer:

```markdown
**Standing approval.** The maintainer approves in advance every RFC and every change to an RFC's behavior that a session writes ("<the maintainer's words>", <date>). The session that writes one accepts it itself: once `reviewing-behavior` comes back clean, it takes its own recommendation on each open question, commits `status: stable` and removes `stage` in a commit of its own that quotes this rule, and merges once checks pass. This is the maintainer's approval, recorded, and not a session approving itself. Only these wait on the maintainer: <the short list>.
```

## `AGENTS.md` section, PRD workflow

```markdown
## Requirements and design

Each feature has a PRD in `docs/prd/<feature>.md`, with acceptance criteria IDs such as `RESET-3.2`, and a design document in `docs/design/<feature>.md`. Load `writing-prose` to write either. The maintainer approves the PRD, and agents own the design.

1. An agent drafts the PRD in a pull request with `status: draft` and runs `reviewing-behavior` until it comes back clean.
2. The maintainer approves the PRD by setting `status: stable` and merging. A later change to a merged PRD goes through the maintainer the same way.
3. An agent writes the design document in a new pull request, runs `reviewing-design` until it comes back clean, then cuts tasks from it with `working-with-issues`.

- A test names each criterion it covers by ID. In TypeScript the ID opens the title, as in `test("RESET-3.2 rejects a used link", ...)`. In Rust it opens the function name in snake_case, as in `fn reset_3_2_rejects_a_used_link()`, and a test that covers a second criterion names it in a doc comment above the function, as in `/// Also covers RESET-3.3.` `bun run docs:coverage` lists every untested criterion, and fails when a P0 criterion in a PRD with `stage: implemented` has no test. An agent sets `stage: implemented` once every P0 criterion has shipped with a test.
- Every document in `docs/` is an [OKF v0.2](https://github.com/GoogleCloudPlatform/open-knowledge-format) concept: frontmatter with a `type` such as `RFC`, `PRD`, `Design Document`, or `ADR`, a `title`, and a one-sentence `description`, above the workflow's own keys. Never name a document `index.md` or `log.md`, which OKF reserves. `writing-prose` has the rules.
- `planning-features` runs these steps for a feature, from whichever one it has reached. Code review loads `reviewing-code`. A milestone ends with `milestone-report`.
```

## `package.json` scripts

```json
{
  "scripts": {
    "docs:coverage": "bun scripts/criteria-coverage.ts",
    "docs:guard": "bun scripts/behavior-guard.ts"
  }
}
```

Leave out `docs:guard` in the PRD workflow, since the guard reads RFCs only.

A repository with no root `package.json` gets none from this skill, since a `package.json` in a Rust project suggests a JavaScript toolchain that is not there. Call the scripts directly instead, with the same flags:

```sh
bun scripts/behavior-guard.ts --base origin/main
bun scripts/criteria-coverage.ts
```

## How tests name behavior

`criteria-coverage.ts` reads two kinds of test, and the `AGENTS.md` sections above teach both:

| Language | Which files | What counts as a test | How a test names `RESET-3.2` |
| :-- | :-- | :-- | :-- |
| TypeScript, JavaScript | `*.test.*`, `*.spec.*`, and `*.e2e.*`, such as `tests/e2e/checkout.e2e.ts` | Anything in the file | The ID anywhere in the file, usually the title |
| Rust | Every tracked `.rs` file, so inline `#[cfg(test)] mod tests` in `src/` and files in `tests/` | A function marked `#[test]` or by a path ending in `::test`, such as `#[tokio::test]` or `#[gpui::test]`, with other attributes allowed between | The function name starts with `reset_3_2` followed by `_` or the end of the name, as in `fn reset_3_2_rejects_a_used_link()`. A second behavior goes in the function's own doc comment in the ID's normal form: `/// Also covers RESET-3.3.` |

A Rust name prefix counts only when its key, `reset` here, belongs to a document, so `fn parse_1_0_header()` is never read as an ID. When the key matches but the number is not in the document, the ID is reported as unknown, as a mistyped ID in a TypeScript test is. A function that is not a test never counts, whatever it is named.

## CI steps

Fetch the full history at checkout, so the guard can read every commit on the branch:

```yaml
- uses: actions/checkout@v6
  with:
    fetch-depth: 0
```

Then add the steps beside the other checks:

```yaml
- name: Behavior guard
  if: ${{ !cancelled() && github.event_name == 'pull_request' }}
  run: bun run docs:guard --base origin/${{ github.base_ref }}

- name: Behavior coverage
  if: ${{ !cancelled() }}
  run: bun run docs:coverage
```

Without a root `package.json`, the commands are `bun scripts/behavior-guard.ts --base origin/${{ github.base_ref }}` and `bun scripts/criteria-coverage.ts`. The job needs Bun, such as through `oven-sh/setup-bun`, since a Rust job does not install it.

## `CODEOWNERS`

```
/docs/rfcs/            @<maintainer>
/docs/prd/             @<maintainer>
/CODING_STANDARDS.md   @<maintainer>
```

Use the document paths settled with the user. `CODING_STANDARDS.md` is listed because only the maintainer changes a rule's status.
