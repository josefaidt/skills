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

const MAX_DESCRIPTION = 250
const MAX_LINES = 200

/*
  Files that may name another skill: the router to the setup skills, the templates for a
  repository's AGENTS.md, an example row of a table whose column holds skill names, and a message
  that runs a skill which only its typed name can start.
*/
const NAMES_SKILLS = [
  "skills/new-repo/SKILL.md",
  "skills/new-typescript-monorepo/references/agents.md",
  "skills/setup-docs-workflow/references/scaffold.md",
  "skills/coding-standards/references/format.md",
  "skills/coordinating-sessions/references/reflections.md",
] as const

const Marketplace = z.object({
  plugins: z.array(z.object({ name: z.string(), skills: z.array(z.string()).default([]) })),
})
const Bundle = z.object({ dependencies: z.array(z.string()) })
const Frontmatter = z.object({ name: z.string(), description: z.string().min(1) })

const root = join(import.meta.dirname, "..")
const problems: string[] = []

function read(path: string): string {
  return readFileSync(join(root, path), "utf8")
}

function isFolder(entry: Dirent): boolean {
  return entry.isDirectory()
}

function checkLinks(path: string): void {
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
      }
    }
  }
}

const { plugins } = Marketplace.parse(JSON.parse(read(".claude-plugin/marketplace.json")))
const { dependencies } = Bundle.parse(JSON.parse(read("plugins/all/.claude-plugin/plugin.json")))
const listed = plugins.flatMap((plugin) => plugin.skills)
const rootReadme = read("README.md")
const skillsReadme = read("skills/README.md")
const names = readdirSync(join(root, "skills"), { withFileTypes: true })
  .filter(isFolder)
  .map((entry) => entry.name)
const documents = readdirSync(join(root, "skills"), { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".md"))
  .map((file) => `skills/${file}`)

function checkSkill(name: string): void {
  const path = `skills/${name}/SKILL.md`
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
  const uses = listed.filter((skill) => skill === `./skills/${name}`).length
  if (uses !== 1) {
    problems.push(`${path}: in ${uses} plugins in marketplace.json, and it must be in one`)
  }
  if (!skillsReadme.includes(`](./${name}/)`)) {
    problems.push(`${path}: no row in skills/README.md`)
  }
  if (!rootReadme.includes(`\`${name}\``)) {
    problems.push(`${path}: not in the plugin table in README.md`)
  }
}

function checkStandsAlone(path: string): void {
  const own = path.split("/")[1]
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

for (const name of names) {
  checkSkill(name)
}

for (const skill of listed) {
  if (!existsSync(join(root, skill, "SKILL.md"))) {
    problems.push(`.claude-plugin/marketplace.json: lists ${skill}, which does not exist`)
  }
}

for (const { name } of plugins) {
  if (name !== "all" && !dependencies.includes(name)) {
    problems.push(`plugins/all/.claude-plugin/plugin.json: does not depend on ${name}`)
  }
}

checkLinks("README.md")
for (const path of documents) {
  checkLinks(path)
  checkStandsAlone(path)
}

for (const problem of problems) {
  console.error(problem)
}
console.log(`${names.length} skills, ${problems.length} problems`)
process.exit(problems.length === 0 ? 0 : 1)
