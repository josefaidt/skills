# Docs as an OKF bundle

A repository's docs directory is a bundle in the [Open Knowledge Format](https://github.com/GoogleCloudPlatform/open-knowledge-format) (OKF) v0.2, a tree of markdown files that people and agents read with no parser beyond YAML. Each document in the bundle is a concept: one file about one thing, opening with frontmatter that says what kind of document it is. The bundle is `docs/` unless the repository's `AGENTS.md` names another directory. Write every document in it to the rules below.

Before writing a document, read the frontmatter of an existing document of the same kind, and the repository's docs check when it has one. Where they use other `type` or `status` values than this file, write theirs. The values here are the default for a repository that has none.

Files outside the bundle, such as `README.md`, `AGENTS.md`, `CODING_STANDARDS.md`, and `GLOSSARY.md`, are not concepts and take no OKF frontmatter.

## Frontmatter

```yaml
---
type: RFC
title: Password reset
description: How a user who forgot their password regains access through a single-use emailed link.
---
```

- **`type`** is required and never empty. Take the value for the document's kind from the table below.
- **`title`** is the document's name, without a kind suffix such as "RFC" or "PRD".
- **`description`** is one sentence that tells a reader scanning a list whether to open the document.
- **Other keys** stay beside these. OKF allows any extra key, so a workflow's `key`, `stage`, `prd`, and `superseded-by` keep their meaning.
- **`tags`** is a YAML list for cross-cutting topics. Add it only when the repository already tags its docs.
- **`sources`** lists the outside material the document states facts from, such as a vendor's rate limits or a standard. Give each entry an `id`, a `resource`, and a `title`, and cite it from the sentence that uses it with a footnote:

  ```markdown
  ---
  type: Design Document
  title: Password reset design
  description: Token issue and redemption flows for single-use reset links.
  sources:
    - id: owasp-reset
      resource: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
      title: OWASP Forgot Password Cheat Sheet
  ---

  A reset token is single use and expires.[^owasp-reset]

  [^owasp-reset]: OWASP Forgot Password Cheat Sheet
  ```

Leave out the trust fields `generated`, `verified`, and `stale_after` unless the repository's `AGENTS.md` asks for them. Never write a `verified` entry for a person who did not review the document.

## Types

| Document          | `type`              |
| :---------------- | :------------------ |
| RFC               | `RFC`               |
| PRD               | `PRD`               |
| Design document   | `Design Document`   |
| ADR               | `ADR`               |
| Tutorial          | `Tutorial`          |
| How-to            | `How-to`            |
| Reference         | `Reference`         |
| Explanation       | `Explanation`       |
| Business document | `Business Document` |
| Proposal          | `Proposal`          |

A document of another kind takes a short type that names the kind, such as `Runbook`. Every document of one kind uses the same value.

## Status

OKF's `status` field takes `draft`, `stable`, or `deprecated`, and a document without one counts as `stable`. Every document uses only these values. Leave `status` out of a current document, set `draft` while it is unfinished, and set `deprecated` when it stays only for links and history.

An RFC or PRD adds a `stage` key for the steps of its approval workflow that OKF has no value for: `stage: review` on a draft that waits on the maintainer, and `stage: implemented` on a stable document whose required behavior has all shipped with tests. Write `status` and `stage` only as [rfc.md](rfc.md) and [prd.md](prd.md) describe, since the docs scripts read both.

## Links

Link one document to another with a relative markdown link, as in `[the reset design](../design/password-reset.md)`. OKF prefers links that start with `/` at the bundle root, but GitHub resolves those from the repository root, so they break when the bundle is `docs/`. A link to a document nobody has written yet is allowed.

## Reserved files

`index.md` and `log.md` are reserved at every level of the bundle, so never give a document either name.

- **`index.md`** lists the documents in its directory, one bullet each with the document's description, and has no frontmatter. The one exception is the bundle root's `index.md`, which may open with `okf_version: "0.2"`. Create no index just for the format, but when a directory has one, add a line for each document you add.
- **`log.md`** holds the bundle's change history, newest first, under ISO 8601 date headings such as `## 2026-11-28`. A change history for one document stays in that document, as [revising.md](revising.md) describes.

## Conformance

A bundle conforms when every `.md` file other than `index.md` and `log.md` opens with frontmatter that parses and has a non-empty `type`, and every `index.md` and `log.md` follows the structure above. When the `okf-open-knowledge-format` skill is installed, load it to validate a bundle or to convert existing docs.
