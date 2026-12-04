// Checks what `claude plugin validate` does not: that each skill fits the limits in the README, and
// that the marketplace, the READMEs, and the links between files still name things that exist.
//
// Claude Code shortens the skill list when it runs out of room, and drops whole descriptions, so a
// long description in one skill can hide another skill's.

import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"

const MAX_DESCRIPTION = 250
const MAX_LINES = 200

type Marketplace = {
  plugins: { name: string; source: unknown; skills?: string[] }[]
}

const root = join(import.meta.dirname, "..")
const problems: string[] = []

function read(path: string): string {
  return readFileSync(join(root, path), "utf8")
}

function readField(frontmatter: string, field: string): string | undefined {
  const raw = frontmatter.match(new RegExp(`^${field}: (.*)$`, "m"))?.[1]?.trim()
  if (raw?.startsWith("'") && raw.endsWith("'")) {
    return raw.slice(1, -1).replaceAll("''", "'")
  }
  if (raw?.startsWith('"') && raw.endsWith('"')) {
    return raw.slice(1, -1).replaceAll('\\"', '"')
  }
  return raw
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

const marketplace = JSON.parse(read(".claude-plugin/marketplace.json")) as Marketplace
const listed = marketplace.plugins.flatMap((plugin) => plugin.skills ?? [])
const bundled = (
  JSON.parse(read("plugins/all/.claude-plugin/plugin.json")) as { dependencies: string[] }
).dependencies
const rootReadme = read("README.md")
const skillsReadme = read("skills/README.md")
const names = readdirSync(join(root, "skills"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

for (const name of names) {
  const path = `skills/${name}/SKILL.md`
  if (!existsSync(join(root, path))) {
    problems.push(`${path}: missing`)
    continue
  }
  const text = read(path)
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1]
  if (frontmatter === undefined) {
    problems.push(`${path}: no frontmatter`)
    continue
  }
  if (readField(frontmatter, "name") !== name) {
    problems.push(`${path}: the name must be ${name}, like its folder`)
  }
  // YAML reads " #" in an unquoted value as the start of a comment, and drops the rest
  if (/^description: [^'"].* #/m.test(frontmatter)) {
    problems.push(`${path}: quote the description, since " #" cuts an unquoted one short`)
  }
  const description = readField(frontmatter, "description") ?? ""
  if (description === "") {
    problems.push(`${path}: no description`)
  }
  if (description.length > MAX_DESCRIPTION) {
    problems.push(
      `${path}: the description is ${description.length} characters, over ${MAX_DESCRIPTION}`,
    )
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

for (const skill of listed) {
  if (!existsSync(join(root, skill, "SKILL.md"))) {
    problems.push(`.claude-plugin/marketplace.json: lists ${skill}, which does not exist`)
  }
}

for (const { name } of marketplace.plugins) {
  if (name !== "all" && !bundled.includes(name)) {
    problems.push(`plugins/all/.claude-plugin/plugin.json: does not depend on ${name}`)
  }
}

const documents = [
  "README.md",
  ...readdirSync(join(root, "skills"), { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".md"))
    .map((file) => `skills/${file}`),
]
for (const path of documents) {
  checkLinks(path)
}

for (const problem of problems) {
  console.error(problem)
}
console.log(`${names.length} skills, ${problems.length} problems`)
process.exit(problems.length === 0 ? 0 : 1)
