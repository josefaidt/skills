# skills

A collection of agent skills. Each skill is a directory of markdown that tells a coding agent how to do one kind of task, such as writing a PRD, holding a prose style, or scaffolding a workspace package.

Skills follow the [Agent Skills](https://code.claude.com/docs/en/skills) format: a `SKILL.md` with YAML frontmatter, plus any reference files the skill loads on demand.

## Layout

```
.claude-plugin/
  marketplace.json          the plugins: each group of skills, three pinned upstream plugins, and all
plugins/
  all/                      the plugin that installs every other plugin as a dependency
skills/                     the folder every plugin of this repository is read from
  styles/
    simplified-english.md   the output style the writing plugin ships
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
  coordinating-sessions/    one coordinator handing work to child sessions, with a tasklist script
    SKILL.md
    references/
    scripts/
  learn-mcp-apps/           MCP Apps protocol, SDK, patterns, and host notes
    SKILL.md
    references/
  deploying-with-alchemy/   Cloudflare deploys with Alchemy: the shared state store, tags, releases, and recovery
    SKILL.md
    references/
```

See [`skills/README.md`](./skills/README.md) for what each skill covers.

Each skill directory stands alone. A skill never requires another, so any one of them can be copied out on its own.

## Installing

### Claude Code plugins

The repo is a Claude Code plugin marketplace, `josefaidt-skills`, defined in [`.claude-plugin/marketplace.json`](./.claude-plugin/marketplace.json). Each plugin bundles the skills of one group:

| Plugin | Skills |
| :-- | :-- |
| `writing` | `writing-prose`, `writing-code`, `writing-tests`, and the `Simplified English` output style for every reply |
| `answering` | `answering-with-sources` |
| `typescript` | `writing-typescript`, `styling-ui`, `new-typescript-package`, `monorepo` |
| `design` | `domain-modeling` |
| `review` | `planning-features`, `coding-standards`, `reviewing-behavior`, `reviewing-design`, `reviewing-code` |
| `agents` | `reflect`, `where-we-at`, `milestone-report` |
| `learn-mcp-apps` | `learn-mcp-apps` |
| `issues` | `working-with-issues`, `opening-pull-requests`, `coordinating-sessions` |
| `setup` | `new-repo` |
| `deploys` | `deploying-with-alchemy` |
| `impeccable` | Paul Bakaus's [Impeccable](https://github.com/pbakaus/impeccable) skill, from `plugin/skills/impeccable`, without the hooks and agents its own plugin adds |
| `emil-kowalski` | Emil Kowalski's [skills](https://github.com/emilkowalski/skills) for animation, gestures, and interface taste |
| `okf` | Fabricio Telles's [`okf-open-knowledge-format`](https://github.com/fabricioctelles/skills/tree/main/skills/okf-open-knowledge-format), for the docs bundle the docs skills write |
| `all` | None of its own. It depends on every plugin above, so one install brings them all |

The three upstream plugins are read from their own repositories at a pinned commit, the `sha` in each entry's `source`. Upstream changes reach you only when that `sha` moves, which matters because a plugin can run code. To take an upstream update, read its diff since the pinned commit, then set the `sha` to the new commit.

The `impeccable` entry reads only the skill folder, so it registers none of the hooks that Impeccable's own plugin does. Those hooks run Impeccable's design checker, a binary the skill downloads from GitHub into `~/.impeccable/` unless `IMPECCABLE_HOME` points elsewhere, after every `Edit` or `Write` in every project and again at the end of each turn. Without them, the skill asks the agent to run the checker once at the end of a UI change instead. For the hooks, install Impeccable's own plugin with `claude plugin marketplace add pbakaus/impeccable` and `claude plugin install impeccable@impeccable`.

Install everything with one command:

```sh
claude plugin install all@josefaidt-skills --marketplace josefaidt/skills
```

Or install one plugin at a time from inside Claude Code:

```
/plugin install writing --marketplace josefaidt/skills
/plugin install answering --marketplace josefaidt/skills
/plugin install typescript --marketplace josefaidt/skills
/plugin install design --marketplace josefaidt/skills
/plugin install review --marketplace josefaidt/skills
/plugin install agents --marketplace josefaidt/skills
/plugin install learn-mcp-apps --marketplace josefaidt/skills
/plugin install issues --marketplace josefaidt/skills
/plugin install setup --marketplace josefaidt/skills
/plugin install deploys --marketplace josefaidt/skills
```

A plugin's skills take its name as a prefix, so `new-repo` runs as `/setup:new-repo`. Each plugin in this repository has its own version. Claude Code updates an installed plugin only when its version goes up.

To name the skills a project uses, declare the marketplace and its plugins in the project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "josefaidt-skills": {
      "source": { "source": "github", "repo": "josefaidt/skills" }
    }
  },
  "enabledPlugins": {
    "writing@josefaidt-skills": true,
    "typescript@josefaidt-skills": true
  }
}
```

Once someone trusts the folder, Claude Code adds the marketplace, but each person still installs the plugins, such as with `claude plugin install typescript@josefaidt-skills --scope project`. Until they do, `/plugin` reports each one as enabled in project settings but not installed.

### Copies in a repository

For an agent other than Claude Code, such as Codex, or to pin a skill's text inside a repository, vendor the skills with the [skills CLI](https://github.com/vercel-labs/skills). It copies each one into `.agents/skills/`, links it into `.claude/skills/`, and pins its source in `skills-lock.json`:

```sh
bunx skills add josefaidt/skills --skill writing-prose --skill writing-typescript -a claude-code -a codex -y
```

Skills with a `name` and `description` in frontmatter are discovered automatically either way. The agent reads the description to decide when a skill is relevant, so the description carries the trigger conditions.

## Development

The repo is a Bun workspace. It ships markdown, the scripts two skills install, and the tooling that keeps them formatted.

```sh
bun install       # installs tooling and configures the git hooks path
bun run fmt       # format with oxfmt
bun run fmt:check # verify formatting without writing
bun run lint      # lint with oxlint
bun run lint:fix  # lint and apply fixes
bun run check-skills # check each skill's limits, manifest entries, and links
```

CI runs the format check, the linter, and `check-skills` on each pull request and each push to `main`.

`bun install` runs the `prepare` script, which points `core.hooksPath` at `.git-hooks`. The pre-commit hook formats staged files with the repository's own oxfmt, runs its `oxlint --fix` over staged JavaScript and TypeScript, and re-stages the results. It stops with a message when `bun install` has not run, and exits early when `CI` is set. Formatting follows `.oxfmtrc.jsonc`, the same rules as Keyhaw.

Tool versions are pinned in the root `package.json` catalog. Reference them from a workspace package with `"oxlint": "catalog:"` rather than a literal version.

## Versions

Each plugin here, apart from the pinned upstream ones, has its own version. A pull request never changes one, and `bun run check-version origin/main` fails in CI when it does. After CI passes on `main`, two jobs release what changed:

1. `Plan release` finds each plugin whose skills, output style, or marketplace entry changed since its last tag, such as `writing-v2.0.3`. It reads the next version from the titles of the commits that changed it. A title with `!`, or a `BREAKING CHANGE:` footer, raises the major version. A `feat` title raises the minor version. Any other title raises the patch version.
2. `Release` commits those versions to `main` and tags each plugin. It skips the release when `main` has moved on, because the newer commit's run releases both.

So the pull request title decides the version, since a squash merge uses it as the commit title. To see what the next release would be, run `bun run plan-release`.

`v1.0.0` marks the last commit before versions were recorded. `v2.0.0` to `v2.0.2` are the versions every plugin shared before each had its own.

The `Release` job pushes to `main` past its required check, which the built-in `GITHUB_TOKEN` cannot do. It pushes over SSH with a deploy key that has write access. The private key is the secret `RELEASE_DEPLOY_KEY` in the `release` environment, which only `main` can use, so a workflow changed on another branch cannot read it. The `main` ruleset lists deploy keys as able to bypass it. Without the secret, the job fails and says so. Nothing is lost: once the secret is added, the next run releases every change since each plugin's tag.

A pull request that changes `.github/` waits for the owner instead of merging itself, because a changed workflow could read the release key. Two things hold it back:

- The `Workflow guard` check fails on any pull request that changes `.github/`, or whose changed files it cannot list in full, and the `main` ruleset requires it. It runs from [`.github/workflows/guard.yml`](./.github/workflows/guard.yml) as that file is on `main`, so a pull request cannot change the guard to let itself through.
- [`.github/CODEOWNERS`](./.github/CODEOWNERS) makes the owner the code owner of `.github/`, and the `main` ruleset requires a code owner's review. This holds pull requests from anyone else. It does not hold the owner's own, since GitHub never asks an author to review their own pull request.

To merge one, the owner reads the change, then merges it as an admin: `gh pr merge <number> --squash --admin`.

## Adding a skill

1. Create `skills/<name>/SKILL.md` with `name` and `description` frontmatter. The `name` must match the directory.
2. Write a description of at most 250 characters: what the skill does in a phrase, then when to load it, in words the user would say. Leave out what it covers. Claude Code drops whole descriptions when its list of skills runs out of room, so a long one can hide another skill.
3. Keep `SKILL.md` under 200 lines. State each rule's intent in a line or a table row rather than every case behind it, and put anything the skill needs only sometimes in `references/`, linked from `SKILL.md`, so the agent loads it on demand instead of up front.
4. Add `user-invocable: false` for skills an agent should load on its own, `disable-model-invocation: true` for skills used once per repository, which then run only when the user types their name, and `argument-hint` for skills a user invokes with arguments.
5. Keep the skill atomic: it works with no other skill installed, and names none. Say what to do, such as "review the design", and let that skill's description load it. A rule two skills share belongs in one of them, or the two skills belong together as one. A repository's `AGENTS.md` is where skills are named together, so a template for that file may name them. `check-skills` enforces this, and lists the few exceptions at the top of `scripts/check-skills.ts`.
6. Add a row to [`skills/README.md`](./skills/README.md).
7. Add the skill's path, `./<name>`, to one plugin's `skills` list in [`.claude-plugin/marketplace.json`](./.claude-plugin/marketplace.json), or add a plugin for a new group, and the row to the plugin table above. A new plugin has `"source": "./skills"`, since Claude Code runs a package install in a plugin's folder that holds a `package.json` and a lockfile, and the repository root holds both. It also goes in the `dependencies` of [`plugins/all/.claude-plugin/plugin.json`](./plugins/all/.claude-plugin/plugin.json). Then run `claude plugin validate .`, which checks the manifest's shape, and `bun run check-skills`, which checks that each skill path exists.
