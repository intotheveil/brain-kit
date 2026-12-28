---
slug: claim-unscoped-name
title: Trusting a 404 from npm view to mean the package name is free
group: npm
kind: deploy
status: abandoned
source: brain-kit BRAIN.md §5
why: npm compares new names with existing ones only at publish time, so a name can look free on every read and still be refused
evidence:
  - npm refused `brain-kit` as too similar to the existing `brainkit`, after every lookup had returned 404
tools: [npm]
env: []
updated: 2026-12-28
---

# Trusting a 404 to mean a name is free

Kept because it looks right, and everyone tries it first.

## Run it

Don't. What it was: `npm view <name>`, get a 404, announce the name, publish, get a 403.

## Files

None.

## Gotchas

- **404 means unregistered, not publishable.** The similarity check has no read-only version.
- **An abandoned, empty package blocks its neighbours too.**
- **Publish the main package before any alias of it.** An alias that depends on a name you then fail
  to get is live, broken, and cannot be withdrawn after 72 hours.

## Adapting it

Do this instead: publish a real first version under the name before you write it anywhere, or use a
scoped name (`@you/thing`), which skips the similarity check.
