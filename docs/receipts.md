# The receipts: what this looks like after months of real use

Everything in this repo was pulled out of a private fleet of repositories that has run the
`BRAIN.md` discipline and the agent crew every working day since July 2026. This page is the
evidence: counts taken straight from those repos' brains, build logs and git history on
**2026-12-28**. The repos are private, so names are left out. The counting method is spelled out
under each number so you can judge how far to trust it.

Nothing here is estimated upward. Where a count is noisy, the method says so, and the number given
is the conservative one.

## The table

| What | Count | How it was counted |
|---|---:|---|
| Repos running the brain | **61** | Every git repo whose current commit has a brain file: 33 product, infrastructure and library repos plus 28 game repos. Worktrees and scratch copies are excluded (see below). |
| Time span | **171 days** | First commit that added a `BRAIN.md` (2026-07-10) to 2026-12-28. |
| Commits that touched a brain | **5,648** | `git log -- BRAIN.md BRAIN-ARCHIVE.md brain/` per repo, summed. That is **~39%** of all 14,527 commits in those repos. |
| §6 changelog entries | **~1,600** | Dated headings and dated bullets under every CHANGELOG heading, in `BRAIN.md`, its archive and any sub-brain files. A stricter pattern than in November (see below). |
| §5 gotchas | **~4,250** | `###` headings and top-level bullets under every GOTCHAS heading, in the same files. |
| §7 decisions | **~1,290** | The same, under every DECISIONS heading. |
| Repos keeping a `BUILD_LOG.md` | **25** | The repos the full builder → qa → reviewer crew works in. (Most game repos run a lighter crew without a build log.) |
| BUILD_LOG entries | **2,940** | Headings of level 2 to 4 that carry a date or task number. |
| Entries recording a **qa VALIDATED** | **509** | Entries containing `VALIDATED`. |
| Entries recording a **qa FAILED** | **71** | 84 entries have `qa`/`QA` followed by `FAILED`/`FAIL`/`FAILURES` within 80 characters on one line. All 84 were then read by hand, and 13 were taken out: later mentions of a failure already counted, and failures of the environment or the process rather than the work. |
| Entries recording a **reviewer PASS** | **290** | Entries where `review…` and `PASS` sit within 80 characters on one line. |
| Entries recording a **reviewer REVISE** | **447** | Entries containing `REVISE`. |
| Entries recording a **BLOCKED** task | **92** | Entries containing `BLOCKED`. |
| Largest single `BRAIN.md` | **~831 KB / ~3,990 lines** | Byte size of the committed file (a game). |
| Largest brain overall | **~4.2 MB** | One repo split its brain into a small hub plus per-area sub-brains and monthly changelog files. That repo has 3,756 commits, and 1,301 of them touched the brain. |
| Tests in the biggest repo | **18,896** | Tests passed in the full-suite run recorded in that repo's BUILD_LOG on 2026-12-28. The repo has 1,173 test files. |
| Repos with an agent crew installed | **53 of 61** | Repos with a `.claude/agents/` directory. |

## What the numbers mean

- **The gate catches real work, not hypotheticals.** In 71 build-log entries an independent `qa`
  agent ran the checks and **failed work that the builder had reported as done**. In 447 entries a
  reviewer's REVISE is on record. REVISE appears in more entries than PASS because a task often goes
  through several review rounds before the one that passes.
- **The brain is written all the time, not once.** More than one commit in three touches a brain.
  That is §0 doing its job: read first, write before ending, every session.
- **Gotchas pile up faster than anything else.** At ~4,250 gotchas against ~1,600 logged sessions, an
  average session writes down more than one hard-won lesson. Each of those is a mistake that
  should now happen only once. Some of the best ones are in the
  [Hall of Gotchas](hall-of-gotchas.md).
- **The brain grows with the product, and this kit was changed to cope.** The busiest repo's brain
  once passed 1 MB, which broke a tool that read it (gotcha #18 in the Hall). That repo then split its
  brain into a hub plus sub-brains. The rule became "keep only what is current in `BRAIN.md`,
  and move the rest verbatim to an archive".
- **The discipline survives a change of domain.** The same files and the same loop run in web
  apps, a desktop app, firmware, data pipelines, research code and game projects in four engines.

## What was counted, and what wasn't

- **Included:** every git repository directly under the fleet's two project folders whose current
  commit has a `BRAIN.md`, a `BRAIN-ARCHIVE.md` or a `brain/` folder.
- **Excluded:** git worktrees and scratch copies of an included repo (they would double-count the
  same history), one private reference library, repos with no brain, and directories that are not git
  repositories.
- **Since the November count:** six game projects were retired and deleted, so their history is no
  longer in these totals.
- **How the recount was checked:** the November script had not been kept, so a new one was written and
  first run against the repos as they stood on 2026-11-05. It gave 25 product repos (published: 25),
  3,037 brain commits (3,142), 2,559 gotchas (2,611), 363 VALIDATED (364), 297 REVISE (296) and 53 qa
  FAILED (57). Most of the gap is the retired projects. Changelog entries came out lower, 1,063
  against 1,490, so compare that row with November's with care.
- **What none of this shows:** time or money saved. That was never measured.
- **Undercounts:** seven game repos started with free-form brain files before the numbered layout
  (§5/§6/§7) existed. Their gotchas, changelog entries and decisions are only partly counted or not
  counted at all, but their brain commits are. Retired material moved verbatim into an archive
  file is counted once, where it now lives.
- **Verdict counts are per entry.** A build-log entry that mentions VALIDATED twice counts once.
  An entry can count toward more than one verdict, for example "qa FAILED on check 9, everything
  else VALIDATED". The regexes match the words people write in practice, so they can miss
  unusual phrasings. Treat these counts as lower bounds.
- Everything was read-only: file reads plus `git log`. No repository was modified to produce
  this page.

## Raw numbers

```json
{
  "as_of": "2026-12-28",
  "repos_with_brain": 61,
  "repos_by_kind": {
    "product_infra_library": 33,
    "game": 28
  },
  "first_brain_commit": "2026-07-10",
  "days_running": 171,
  "brain_commits": 5648,
  "all_commits_in_those_repos": 14527,
  "changelog_entries": 1604,
  "gotchas": 4251,
  "decisions": 1295,
  "repos_with_build_log": 25,
  "build_log_entries": 2940,
  "qa_validated_entries": 509,
  "qa_failed_entries_matched": 84,
  "qa_failed_entries_after_reading": 71,
  "reviewer_pass_entries": 290,
  "reviewer_revise_entries": 447,
  "blocked_entries": 92,
  "largest_single_brain_bytes": 830668,
  "largest_single_brain_lines": 3988,
  "largest_brain_total_bytes": 4171188,
  "biggest_repo_commits": 3756,
  "biggest_repo_brain_commits": 1301,
  "biggest_repo_tests_last_full_run": 18896,
  "biggest_repo_test_files": 1173,
  "repos_with_agent_crew": 53
}
```
