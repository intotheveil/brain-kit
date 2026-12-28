# Playbook

Recipes that worked, kept where every project can reach them. A `BRAIN.md` remembers one repo;
this remembers what you would otherwise solve again in the next one.

Start at **[INDEX.md](INDEX.md)**.

## Using a recipe

1. Read its README, including **Gotchas**.
2. Copy its `src/` into your project and change what **Adapting it** lists.
3. Note in your own `BRAIN.md` which recipe you lifted. If you improved it, bring that back here.

## The rules

1. **Proven means evidence.** A commit, a shipped output or a passing run. Otherwise it is
   `partial` (some of it worked) or `written-only` (never run for real). Say which.
2. **Abandoned recipes stay**, with `why`. They stop the next project walking into the same wall.
3. **Never a secret.** Environment variable NAMES only. Recipes get copied, and so would the key.
4. **Copy in, don't link out.** The scripts live in `src/`, so a recipe outlives the project it
   came from. Name the origin in `source`.
5. **Only what you may redistribute.** No paid assets, model weights or third-party code whose
   licence forbids it. Reference those instead.
6. **The index is generated.** After any change: `npx agent-brain-kit playbook index`, then
   `npx agent-brain-kit playbook check`.

## Layout

```
recipes/<group>/<slug>/README.md   front matter, how to run it, gotchas, how to adapt it
recipes/<group>/<slug>/src/        the working scripts
tools/<tool>.md                    optional: versions, paths and gotchas many recipes share
```

Groups are yours to choose: by platform, by language, by kind of work.
