# skills

A collection of agent skills. Each skill is a directory of markdown that tells a coding agent how to do one kind of task, such as writing a PRD, holding a prose style, or scaffolding a workspace package.

Skills follow the [Agent Skills](https://code.claude.com/docs/en/skills) format: a `SKILL.md` with YAML frontmatter, plus any reference files the skill loads on demand.

## Layout

```
.claude-plugin/
  marketplace.json          the writing plugin, which ships only the output style
plugins/
  writing/
    styles/
      simplified-english.md the output style
skills/                     every skill, which the skills CLI installs
  writing-prose/            layered prose rules, plus structure for each kind of writing
    SKILL.md
    references/
      prd.md
      business-doc.md
      replies.md
      agent-instructions.md
      procedures.md
      anti-patterns.md
      markdown-gfm.md
  writing-code/             when a comment earns its place, in any language
    SKILL.md
    references/
      comments.md
  writing-tests/            tests that can fail, with a reference for each language
    SKILL.md
    references/
  answering-with-sources/   sourced answers with confidence levels
  writing-typescript/       file-level TypeScript conventions
  styling-ui/               Tailwind CSS utilities instead of hand-written CSS
    SKILL.md
    references/
      tailwind.md
  new-typescript-package/   workspace package scaffolding
  monorepo/                 workspace structure and dependency installs
    SKILL.md
    references/
      bun.md
  new-repo/                 setting up or checking a repository: tooling, GitHub, and the docs workflow
    SKILL.md
    references/
    scripts/
  building-with-effect/     Effect services, layers, runners, and the agent context an Effect project needs
    SKILL.md
    references/
      agent-context.md
      resources.md
  domain-modeling/          glossary and ADRs
  planning-features/        a feature from an idea to tasks
  coding-standards/         the rule table a reviewer enforces, and how rules are promoted and retired
  reviewing-behavior/       pre-check of the behavior the maintainer approves
  reviewing-code/           diff review that cites a rule ID on every finding
  reviewing-design/         design document review against its PRD
  reflect/                  route what a session taught to the file that should hold it
  where-we-at/              what changed, what waits on you, and what comes next
  milestone-report/         the report that closes a milestone
  working-with-issues/      addressing, filing, sizing, and organizing issues
    SKILL.md
    references/
  opening-pull-requests/    from a branch to a reviewed pull request that merges itself
    SKILL.md
    references/
  project-coordinator/      skills one project's coordinator loads
    coordinating-sessions/  workstreams and workers, the inbox it writes, and a tasklist script
  assistant/                skills the owner's cross-project assistant loads
    triaging-inbox/         one ranked batch of decisions and mail
    curating-lessons/       promoting lessons to the shared context
  learn-mcp-apps/           MCP Apps protocol, SDK, patterns, and host notes
    SKILL.md
    references/
  deploying-with-alchemy/   Cloudflare deploys with Alchemy: the shared state store, tags, releases, and recovery
    SKILL.md
    references/
```

See [`skills/README.md`](./skills/README.md) for what each skill covers.

Each skill directory stands alone. A skill never requires another, so any one of them can be copied out on its own.

## Coordinating projects and sessions

Three skills split the work of running several projects with agents: `coordinating-sessions` for the coordinator of one project, and `triaging-inbox` and `curating-lessons` for an assistant that works across them. They rest on a few ideas.

### How the work is shaped

- **One assistant across projects.** The owner talks to one assistant about everything that needs them. It reads an inbox every project writes to, ranks what waits on the owner into one short batch, and keeps the shared context that every project reads. It runs no project's work.
- **One coordinator per project.** A project coordinator owns one project and nothing else. Goals and the owner's answers come in, and decisions, mail, and lesson candidates go out. The owner can still talk to any coordinator directly for deep work on one project.
- **Workstreams with workers.** The coordinator cuts its project into workstreams, such as one feature each, so work that depends on other work stays together. One session runs each workstream: it holds the plan, hands code to worker subagents, and has a fresh worker review every change. A client may show that session as a thread.
- **Decisions short enough to answer.** An inbox decision reads in about 30 seconds, with the options, a recommendation, and links only for depth. Mail is for information and never interrupts.
- **Lessons climb, and projects never talk sideways.** A lesson starts in its project. It becomes a candidate for the shared context only when it can be stated without the project's names, and becomes shared only when a second project finds the same failure and fix on its own. A lesson that only adds or clarifies, can be undone alone, and stays off the owner's ground applies itself, so the owner sees only the rest.
- **Limits are defaults.** The caps on running sessions, the point at which a workstream splits, and when a coordinator compacts live in one table in `coordinating-sessions`, to change when data shows a better value.

### What your setup supplies

The skills name no harness, tool, or location. Your setup supplies the inbox and the shared context, and a short setup block, in the harness's system prompt or in `AGENTS.md`, that points to each and says what the role may do with it. [`setup.md`](./skills/project-coordinator/coordinating-sessions/references/setup.md) has a template. With no block, a session says so and keeps lessons in its project.

### When to use them

- **Use `coordinating-sessions` where nothing else coordinates**, such as a custom harness, or a plain Claude Code session you ask to run a milestone.
- **Use the assistant skills** once more than one project writes to a shared inbox.
- **Don't load `coordinating-sessions` in a Claude project.** The project chat already has its own coordinator, and the two sets of rules clash. Put only the parts that don't compete in the project's instructions instead:

```markdown
- A fresh worker reviews every change before it merges. No change merges on its author's review alone.
- Merge pull requests once CI passes, without asking me.
- Bring me only: new efforts, changes users would notice, security or trust boundaries, anything hard to undo, and the vision.
- Apply a lesson yourself when it only adds or clarifies, can be undone alone, reads clearly with no project context, and touches none of the above. Bring me the rest as one batch.
```

## Installing

### Skills

Vendor the skills into a repository with the [skills CLI](https://github.com/vercel-labs/skills), run from its root:

```sh
npx skills add josefaidt/skills -a claude-code codex -s '*'
```

The CLI copies each skill into `.agents/skills/`, links it into `.claude/skills/`, and pins its source in `skills-lock.json`. Commit them, so every session in the repository loads the same version, including one that sees only the repository, such as a Claude project. `npx skills update -p` takes later changes. To install only some skills, name each one with `-s`, such as `-s writing-prose writing-typescript`.

To install for every project on your computer instead, add `-g`. Claude Code loads a skill in `~/.claude/skills/` over a project skill with the same name, so a global copy hides the copy a repository vendors.

Skills from other repositories install the same way:

```sh
npx skills add pbakaus/impeccable -a claude-code codex -s impeccable
npx skills add emilkowalski/skills -a claude-code codex -s '*'
npx skills add fabricioctelles/skills -a claude-code codex -s okf-open-knowledge-format
```

Impeccable installed this way registers none of the hooks its own plugin adds, which run its design checker after every edit. For the hooks, install Impeccable's own plugin with `claude plugin marketplace add pbakaus/impeccable` and `claude plugin install impeccable@impeccable`.

### Output style

The repo is also a Claude Code plugin marketplace, `josefaidt-skills`, defined in [`.claude-plugin/marketplace.json`](./.claude-plugin/marketplace.json). Its one plugin, `writing`, ships the `Simplified English` output style and no skills:

```sh
claude plugin marketplace add josefaidt/skills
claude plugin install writing@josefaidt-skills
```

Then set `"outputStyle": "writing:Simplified English"` in a Claude Code settings file. The plugin has no version, so Claude Code takes each new commit on `main` as an update.

Skills with a `name` and `description` in frontmatter are discovered automatically either way. The agent reads the description to decide when a skill is relevant, so the description carries the trigger conditions.

## Development

The repo is a Bun workspace. It ships markdown, the scripts two skills install, and the tooling that keeps them formatted.

```sh
bun install       # installs tooling and configures the git hooks path
bun run fmt       # format with oxfmt
bun run fmt:check # verify formatting without writing
bun run lint      # lint with oxlint
bun run lint:fix  # lint and apply fixes
bun run check-skills # check each skill's limits, the marketplace, and links
```

CI runs the format check, the linter, and `check-skills` on each pull request and each push to `main`.

`bun install` runs the `prepare` script, which points `core.hooksPath` at `.git-hooks`. The pre-commit hook formats staged files with the repository's own oxfmt, runs its `oxlint --fix` over staged JavaScript and TypeScript, and re-stages the results. It stops with a message when `bun install` has not run, and exits early when `CI` is set. Formatting follows `.oxfmtrc.jsonc`, the same rules as Keyhaw.

Tool versions are pinned in the root `package.json` catalog. Reference them from a workspace package with `"oxlint": "catalog:"` rather than a literal version.

## GitHub calls use the REST API

Every GitHub call in the skills goes through `gh api` and GitHub's REST API, never `gh pr`, `gh issue`, `gh run`, or `gh api graphql`. Claude Code's cloud sessions, which run project threads and scheduled tasks, send GitHub traffic through a proxy that allows only REST. It refuses the porcelain commands and GraphQL, so a skill written with them fails in those sessions. REST works in a local terminal too, so one command serves both.

Three steps have no REST endpoint: marking a draft ready, turning auto-merge on or off, and listing or resolving review threads. For those, a skill gives the cloud session's own route under `repos/<owner>/<repo>/pulls/<n>/ccr/`, and the `gh` command to use elsewhere. `opening-pull-requests/references/commands.md` has the full table. A cloud session's refusal message names the routes it offers, so check it when a route changes.

## Adding a skill

1. Create `skills/<name>/SKILL.md`, or `skills/<role>/<name>/SKILL.md` for a skill one role loads, with `name` and `description` frontmatter. The `name` must match the directory, and be unique across role folders, since the CLI installs by name.
2. Write a description of at most 250 characters: what the skill does in a phrase, then when to load it, in words the user would say. Leave out what it covers. Claude Code drops whole descriptions when its list of skills runs out of room, so a long one can hide another skill.
3. Keep `SKILL.md` under 200 lines. State each rule's intent in a line or a table row rather than every case behind it, and put anything the skill needs only sometimes in `references/`, linked from `SKILL.md`, so the agent loads it on demand instead of up front.
4. Add `user-invocable: false` for skills an agent should load on its own, `disable-model-invocation: true` for skills used once per repository, which then run only when the user types their name, and `argument-hint` for skills a user invokes with arguments.
5. Keep the skill atomic: it works with no other skill installed, and names none. Say what to do, such as "review the design", and let that skill's description load it. A rule two skills share belongs in one of them, or the two skills belong together as one. A repository's `AGENTS.md` is where skills are named together, so a template for that file may name them. `check-skills` enforces this, and lists the few exceptions at the top of `scripts/check-skills.ts`.
6. Add a row to [`skills/README.md`](./skills/README.md).
7. Run `bun run check-skills`. No manifest lists the skills, since the skills CLI finds each `SKILL.md` on its own.
