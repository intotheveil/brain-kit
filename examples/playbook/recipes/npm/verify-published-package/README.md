---
slug: verify-published-package
title: Prove what a stranger gets from npm, not what is in your checkout
group: npm
kind: test
status: proven
source: brain-kit test/verify-published.sh (this is a small, generic version of it)
evidence:
  - brain-kit's CI runs the full version every week against the registry (.github/workflows/verify.yml)
  - this version run on 2026-12-28 against agent-brain-kit@0.2.0, 4 checks passed
tools: [bash, node 18+, npm]
env: []
updated: 2026-12-28
---

# Verify a published npm package

Installs the package from the registry into a throwaway directory and runs its command there. Your
working tree is never used, so a file missing from the `files` array, or a dependency that does not
exist, fails here the way it would fail for a user.

## Run it

```bash
bash src/verify-published.sh <package> <command> [file-that-must-ship ...]
bash src/verify-published.sh agent-brain-kit agent-brain-kit templates/BRAIN.template.md
```

Exit 0 when every check passes, 1 when one fails, 2 when called wrongly.

## Files

- `src/verify-published.sh`: the whole recipe.

## Gotchas

- **`npm view` can show an old version for minutes after a publish.** Install it before you say a
  publish is missing.
- **A package can be live and impossible to install.** brain-kit shipped an alias depending on a
  package that npm then refused to create. Only an install from the registry showed it.
- **On Windows, `mktemp -d` returns a path `node` cannot open.** The script stays inside the
  directory and uses relative paths for that reason.

## Adapting it

- The smoke test is `<command> --help`. If your command has no `--help`, change that line to
  something that exercises the real binary.
- Run it on a schedule as well as on push. The registry copy can break while the repo is healthy.
