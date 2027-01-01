/*
  Checks what `claude plugin validate` does not: that each skill fits the limits in the README and
  stands alone, and that the marketplace, the READMEs, and the links between files still name things
  that exist.

  Claude Code shortens the skill list when it runs out of room, and drops whole descriptions, so a
  long description in one skill can hide another skill's.
*/
import type { Dirent } from "node:fs"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { YAML } from "bun"
import { z } from "zod"

/*
  The folder every skill lives in, where the skills CLI finds them: `skills/<name>/`, or
  `skills/<role>/<name>/` for skills grouped by the role that loads them. A role folder holds no
  SKILL.md of its own, since the CLI lets a shallower one hide the skills below it.
*/
const SOURCE = "skills"

const MAX_DESCRIPTION = 250
const MAX_LINES = 200

/*
  Claude Code's own slash commands and bundled skills. One wins over a skill with the same name, so
  a skill named like one of these never loads.
*/
const BUILT_IN_COMMANDS = new Set([
  "add-dir",
  "agents",
  "bug",
  "clear",
  "code-review",
  "compact",
  "config",
  "context",
  "cost",
  "doctor",
  "export",
  "help",
  "hooks",
  "ide",
  "init",
  "login",
  "logout",
  "mcp",
  "memory",
  "model",
  "permissions",
  "pr-comments",
  "release-notes",
  "resume",
  "review",
  "rewind",
  "run",
  "security-review",
  "simplify",
  "status",
  "statusline",
  "terminal-setup",
  "todos",
  "upgrade",
  "usage",
  "vim",
])

/*
  Repositories that install these skills. A skill shared across repositories names none of them,
  since a lesson only one repository needs belongs in that repository.
*/
const CONSUMER_REPOSITORIES = /\b(?:keyhaw|amoeba|josef\.ai|demo-mcp-apps)\b/i

/*
  GitHub CLI commands that go through GraphQL, which some sessions refuse. A skill may name one only
  on the line that gives the `gh api` call for the same step.
*/
const PORCELAIN = /`gh (?:pr|issue|run) [a-z]/

/*
  Files that may name another skill: the templates for a repository's AGENTS.md, an example row of a
  table whose column holds skill names, and a message that runs a skill which only its typed name
  can start.
*/
const NAMES_SKILLS = [
  "skills/new-repo/references/typescript-monorepo/agents.md",
  "skills/new-repo/references/docs-workflow/scaffold.md",
  "skills/coding-standards/references/format.md",
  "skills/project-coordinator/coordinating-sessions/references/reflections.md",
] as const

const Marketplace = z.object({
  plugins: z.array(
    z.object({
      name: z.string(),
      source: z.string(),
      outputStyles: z.array(z.string()).default([]),
    }),
  ),
})
const Frontmatter = z.object({ name: z.string(), description: z.string().min(1) })

const root = join(import.meta.dirname, "..")
/*
  Skills for one language or its ecosystem. Every other skill is language-neutral: its SKILL.md states
  rules that hold in any language, and leaves each language's tools and syntax to a reference file,
  so an agent in a Rust repository never reads TypeScript as the house style.
*/
const LANGUAGE_SKILLS = new Set([
  "building-with-effect",
  "deploying-with-alchemy",
  "learn-mcp-apps",
  "monorepo",
  "new-typescript-package",
  "styling-ui",
  "writing-typescript",
])

/* A code fence in one language's syntax. */
const LANGUAGE_FENCE = /^\s*```(?:typescript|ts|tsx|javascript|js|jsx|rust|rs)\b/

/* A code span that names one language's tool or config file. */
const LANGUAGE_TOOL =
  /^(?:bunx?|oxlint|oxfmt|vitest|cargo|clippy|rustfmt|tokio)\b|(?:^|\/)(?:package\.json|tsconfig[\w.-]*|Cargo\.(?:toml|lock)|clippy\.toml|rust-toolchain\.toml|\.oxlintrc[\w.]*)$/

/*
  A row of a table that routes each language to its reference, whose first cell names the language,
  and a line that runs a script that ships with the skills, which runs on Bun in a repository of any
  language.
*/
const LANGUAGE_ROW = /^\|[^|]*\b(?:TypeScript|JavaScript|Rust|language)\b/
const OWN_SCRIPT = /`[^`]*scripts\/[\w-]+\.ts\b/

const problems: string[] = []

function read(path: string): string {
  return readFileSync(join(root, path), "utf8")
}

function isFolder(entry: Dirent): boolean {
  return entry.isDirectory()
}

/* A skill's name and its folder under the repository root, such as `skills/project-coordinator/coordinating-sessions`. */
interface Skill {
  name: string
  folder: string
}

function findSkills(): Skill[] {
  const found: Skill[] = []
  for (const entry of readdirSync(join(root, SOURCE), { withFileTypes: true }).filter(isFolder)) {
    const folder = `${SOURCE}/${entry.name}`
    if (existsSync(join(root, folder, "SKILL.md"))) {
      found.push({ name: entry.name, folder })
      continue
    }
    const nested = readdirSync(join(root, folder), { withFileTypes: true }).filter(isFolder)
    if (nested.length === 0) {
      problems.push(`${folder}: no SKILL.md, and no skill folders inside it`)
    }
    for (const child of nested) {
      found.push({ name: child.name, folder: `${folder}/${child.name}` })
    }
  }
  return found
}

function skillOf(path: string): Skill | undefined {
  return skills.find((skill) => path.startsWith(`${skill.folder}/`))
}

function checkLinks(path: string): void {
  // A skill is installed alone, so a link out of its folder breaks wherever it is installed
  const folder = skillOf(path)?.folder
  let isFenced = false
  for (const line of read(path).split("\n")) {
    if (/^\s*```/.test(line)) {
      isFenced = !isFenced
      continue
    }
    // An example of good or bad writing may link to a file nobody wrote
    if (isFenced || /^\s*- (?:Avoid|Prefer):/.test(line)) {
      continue
    }
    for (const [, target] of line.replaceAll(/`[^`]*`/g, "").matchAll(/\]\(([^)\s]+)\)/g)) {
      if (target === undefined || /^(?:[a-z]+:|#)/.test(target)) {
        continue
      }
      const file = join(dirname(path), target.split("#")[0] ?? "")
      if (!existsSync(join(root, file))) {
        problems.push(`${path}: links to ${target}, which does not exist`)
      } else if (folder !== undefined && !file.startsWith(`${folder}/`)) {
        problems.push(`${path}: links to ${target}, outside its skill's folder`)
      }
    }
  }
}

const { plugins } = Marketplace.parse(JSON.parse(read(".claude-plugin/marketplace.json")))
const skillsReadme = read("skills/README.md")
const skills = findSkills()
const names = skills.map((skill) => skill.name)
const documents = readdirSync(join(root, SOURCE), { recursive: true, encoding: "utf8" })
  .map((file) => `${SOURCE}/${file}`)
  .filter((file) => file.endsWith(".md") && skillOf(file) !== undefined)
  .concat(`${SOURCE}/README.md`)

function checkSkill({ name, folder }: Skill): void {
  const path = `${folder}/SKILL.md`
  if (!existsSync(join(root, path))) {
    problems.push(`${path}: missing`)
    return
  }
  const text = read(path)
  const source = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1]
  if (source === undefined) {
    problems.push(`${path}: no frontmatter`)
    return
  }
  const parsed = Frontmatter.safeParse(YAML.parse(source))
  if (!parsed.success) {
    problems.push(`${path}: ${z.prettifyError(parsed.error)}`)
    return
  }
  const frontmatter = parsed.data
  if (frontmatter.name !== name) {
    problems.push(`${path}: the name must be ${name}, like its folder`)
  }
  if (BUILT_IN_COMMANDS.has(name)) {
    problems.push(`${path}: ${name} is a Claude Code command, which loads in place of the skill`)
  }
  // YAML reads " #" in an unquoted value as the start of a comment, and drops the rest
  if (/^description: [^'"].* #/m.test(source)) {
    problems.push(`${path}: quote the description, since " #" cuts an unquoted one short`)
  }
  const { length } = frontmatter.description
  if (length > MAX_DESCRIPTION) {
    problems.push(`${path}: the description is ${length} characters, over ${MAX_DESCRIPTION}`)
  }
  const lines = text.trimEnd().split("\n").length
  if (lines > MAX_LINES) {
    problems.push(`${path}: ${lines} lines, over ${MAX_LINES}`)
  }
  if (!skillsReadme.includes(`](./${folder.slice(SOURCE.length + 1)}/)`)) {
    problems.push(`${path}: no row in skills/README.md`)
  }
}

function checkText(path: string): void {
  for (const [index, line] of read(path).split("\n").entries()) {
    if (CONSUMER_REPOSITORIES.test(line)) {
      problems.push(`${path}:${index + 1}: names a repository that installs the skills`)
    }
    if (PORCELAIN.test(line) && !line.includes("`gh api")) {
      problems.push(`${path}:${index + 1}: a gh porcelain command with no gh api call beside it`)
    }
  }
}

function checkLanguageNeutral({ name, folder }: Skill): void {
  if (LANGUAGE_SKILLS.has(name)) {
    return
  }
  const path = `${folder}/SKILL.md`
  if (!existsSync(join(root, path))) {
    return
  }
  for (const [index, line] of read(path).split("\n").entries()) {
    if (LANGUAGE_ROW.test(line) || OWN_SCRIPT.test(line)) {
      continue
    }
    const where = `${path}:${index + 1}`
    if (LANGUAGE_FENCE.test(line)) {
      problems.push(
        `${where}: a language's code in a language-neutral skill; move it to a reference`,
      )
    }
    for (const [, span] of line.matchAll(/`([^`]+)`/g)) {
      if (span !== undefined && LANGUAGE_TOOL.test(span)) {
        problems.push(
          `${where}: names ${span}, one language's tool; move it to a reference or a Language table`,
        )
      }
    }
  }
}

function checkStandsAlone(path: string): void {
  const own = skillOf(path)?.name
  if (path === "skills/README.md" || NAMES_SKILLS.some((file) => file === path)) {
    return
  }
  for (const [index, line] of read(path).split("\n").entries()) {
    for (const name of names) {
      if (name !== own && new RegExp(`\`/?(?:[a-z-]+:)?${name}\\b(?!-)[^\`]*\``).test(line)) {
        problems.push(`${path}:${index + 1}: names ${name}, and a skill must stand alone`)
      }
    }
  }
}

const seen = new Set<string>()
for (const skill of skills) {
  if (seen.has(skill.name)) {
    problems.push(
      `${skill.folder}: another skill is named ${skill.name}, and the CLI installs by name`,
    )
  }
  seen.add(skill.name)
  checkSkill(skill)
  checkLanguageNeutral(skill)
}

for (const { name, source, outputStyles } of plugins) {
  for (const style of outputStyles) {
    if (!existsSync(join(root, source, style))) {
      problems.push(`.claude-plugin/marketplace.json: ${name} lists ${style}, which does not exist`)
    }
  }
}

checkLinks("README.md")
for (const path of documents) {
  checkLinks(path)
  checkText(path)
  checkStandsAlone(path)
}

for (const problem of problems) {
  console.error(problem)
}
console.log(`${names.length} skills, ${problems.length} problems`)
process.exit(problems.length === 0 ? 0 : 1)
