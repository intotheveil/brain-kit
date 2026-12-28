// playbook.mjs — `agent-brain-kit playbook <init|new|index|check>`: a library of recipes that
// WORKED, shared across repos.
//
// BRAIN.md is the memory of ONE repo. It cannot answer "how did we do this last time, in the
// other project?", so the second repo solves it again from nothing. A playbook is that missing
// layer: one folder per recipe, with its scripts, its gotchas, and what to change when you lift it.
//
//   playbook/
//     README.md                          the rules (yours after init)
//     INDEX.md                           GENERATED from the recipes, never hand-edited
//     recipes/<group>/<slug>/README.md   one recipe: front matter + how to run and adapt it
//     recipes/<group>/<slug>/src/        the working scripts, copied in
//     tools/*.md                         optional: notes on tools many recipes share
//
// THE RULE THAT MAKES IT WORTH READING: "proven" NEEDS EVIDENCE. A library that mixes what
// worked with what somebody once wrote down is the same trap as a brain updated "usually": you
// cannot trust it, so you redo the work anyway. `check` therefore refuses a proven recipe with
// no evidence, and an abandoned one that does not say why. Abandoned recipes stay, because the
// dead end you deleted is the one the next project walks into.
//
// Exit codes: 0 ok · 1 a real problem · 2 inconclusive (nothing to check is not a pass).

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { c } from './term.mjs';

export const STATUSES = ['proven', 'partial', 'written-only', 'abandoned'];
const REQUIRED = ['slug', 'title', 'group', 'kind', 'status', 'source', 'updated'];
const SECTIONS = ['Run it', 'Gotchas', 'Adapting it'];
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TODO = /<TODO\b/;

// Key-shaped strings. Recipes are copied BETWEEN repos, so one secret in a script becomes a
// secret in every repo that lifts it. The value is never printed, only the file and line.
const SECRETS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bsk-[A-Za-z0-9_-]{20,}/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/,
  /\bgithub_pat_[A-Za-z0-9_]{30,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bxox[abprs]-[A-Za-z0-9-]{20,}/,
  /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}/,
];

const USAGE = `usage:
  agent-brain-kit playbook init                        start a playbook in ./playbook
  agent-brain-kit playbook new <group>/<slug>          add a recipe from the template
  agent-brain-kit playbook index                       regenerate INDEX.md
  agent-brain-kit playbook check                       fail on a bad recipe or a stale index
  (--dir DIR points at a playbook somewhere else)`;

const lf = (s) => s.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
const read = (p) => lf(readFileSync(p, 'utf8'));
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
const list = (p) => (isDir(p) ? readdirSync(p).filter((n) => !n.startsWith('.')).sort() : []);

/** Front matter: `key: value`, `key: [a, b]`, or `key:` followed by `  - item` lines. */
export function frontMatter(text) {
  const m = lf(text).match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!m) return null;
  // Only ' # ' starts a comment here. Strict YAML would also cut "PR #12" down to "PR", and
  // evidence that silently loses its reference is worse than a comment that survives.
  const clean = (v) => v.replace(/(^|\s)#(\s.*)?$/, '').trim().replace(/^(["'])(.*)\1$/, '$2');
  const out = {};
  let key = null;
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z_]+):(?:\s+(.*))?$/);
    if (kv) {
      key = kv[1];
      const v = clean(kv[2] ?? '');
      const arr = v.match(/^\[(.*)\]$/);
      out[key] = arr ? arr[1].split(',').map((x) => clean(x.trim())).filter(Boolean) : v;
      continue;
    }
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && key) {
      if (!Array.isArray(out[key])) out[key] = out[key] ? [out[key]] : [];
      const v = clean(item[1]);
      if (v) out[key].push(v);
    }
  }
  return out;
}

const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);

function realDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function filesUnder(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...filesUnder(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
}

/** Read every recipe. Returns the rows for the index and every problem found on the way. */
export function scan(root) {
  const recipes = [];
  const problems = [];
  const base = join(root, 'recipes');
  for (const group of list(base)) {
    const gdir = join(base, group);
    if (!isDir(gdir)) continue;
    // A recipe dropped one level too high would otherwise be skipped IN SILENCE: its scripts
    // read as slugs, and the index simply never mentions it.
    if (existsSync(join(gdir, 'README.md')) && frontMatter(read(join(gdir, 'README.md')))) {
      problems.push(`${group}: a recipe directly under recipes/ — move it to recipes/<group>/${group}/`);
      continue;
    }
    if (!NAME.test(group)) problems.push(`${group}: group names are lower-case-with-dashes`);
    for (const slug of list(gdir)) {
      const dir = join(gdir, slug);
      if (!isDir(dir)) continue;
      const id = `${group}/${slug}`;
      const say = (msg) => problems.push(`${id}: ${msg}`);
      const readme = join(dir, 'README.md');
      if (!existsSync(readme)) { say('no README.md'); continue; }
      const text = read(readme);
      const fm = frontMatter(text);
      if (!fm) { say('no front matter (the --- block at the top)'); continue; }

      if (!NAME.test(slug)) say('slugs are lower-case-with-dashes');
      for (const k of REQUIRED) if (!asList(fm[k]).length) say(`missing "${k}"`);
      if (fm.slug && fm.slug !== slug) say(`slug says "${fm.slug}"`);
      if (fm.group && fm.group !== group) say(`group says "${fm.group}"`);
      if (fm.status && !STATUSES.includes(fm.status)) say(`status "${fm.status}" is not one of ${STATUSES.join(', ')}`);
      if (fm.status === 'proven' && !asList(fm.evidence).length) say('"proven" with no evidence — name a commit, a shipped output or a passing run, or call it partial');
      if (fm.status === 'abandoned' && !asList(fm.why).length) say('"abandoned" with no "why" — the reason is what stops the next project repeating it');
      if (asList(fm.updated).length && !realDate(String(fm.updated))) say(`updated "${fm.updated}" is not a YYYY-MM-DD date`);
      if (asList(fm.env).some((e) => !/^[A-Za-z_][A-Za-z0-9_]*$/.test(e))) say('"env" holds variable NAMES only, never values');
      if (TODO.test(text)) say('unfilled <TODO> left from the template');
      const headings = text.split('\n').filter((l) => /^## /.test(l)).map((l) => l.slice(3).trim().toLowerCase());
      for (const s of SECTIONS) if (!headings.some((h) => h.startsWith(s.toLowerCase()))) say(`no "## ${s}" section`);

      for (const f of filesUnder(dir)) {
        if (statSync(f).size > 2_000_000) continue;
        const lines = readFileSync(f, 'utf8').split('\n');
        lines.forEach((l, i) => {
          if (SECRETS.some((re) => re.test(l))) say(`key-shaped string at ${relative(dir, f).replace(/\\/g, '/')}:${i + 1} — replace it with an environment lookup`);
        });
      }
      recipes.push({ ...fm, group, slug });
    }
  }
  return { recipes, problems };
}

/** INDEX.md, as a pure function of the recipes: no timestamp, or `check` could never pass. */
export function renderIndex(root, recipes) {
  const cell = (v) => asList(v).join(', ').replace(/\\/g, '\\\\').replace(/([|[\]])/g, '\\$1');
  const n = (s) => recipes.filter((r) => r.status === s).length;
  let md = '# Playbook index\n\n';
  md += "> Generated by `agent-brain-kit playbook index` from each recipe's front matter. Do not edit by hand.\n\n";
  md += `**${recipes.length} recipe${recipes.length === 1 ? '' : 's'}** · ${STATUSES.map((s) => `${n(s)} ${s}`).join(' · ')}\n`;
  const tools = list(join(root, 'tools')).filter((f) => f.endsWith('.md') && f !== 'README.md');
  if (tools.length) md += `\nTools: ${tools.map((t) => `[${t.slice(0, -3)}](tools/${t})`).join(' · ')}\n`;
  for (const g of [...new Set(recipes.map((r) => r.group))]) {
    md += `\n## ${g}\n\n| recipe | kind | status | source |\n| --- | --- | --- | --- |\n`;
    for (const r of recipes.filter((x) => x.group === g)) {
      md += `| [${cell(r.title) || r.slug}](recipes/${g}/${r.slug}/) | ${cell(r.kind)} | ${cell(r.status)} | ${cell(r.source)} |\n`;
    }
  }
  return md;
}

export async function run(args, KIT) {
  const die = (msg, code = 2) => { console.error(msg); return code; };
  const rest = [...args];
  let dirArg;
  const at = rest.indexOf('--dir');
  if (at > -1) {
    dirArg = rest[at + 1];
    // Same trap as `setup ""`: an unset variable must not quietly mean the current directory.
    if (!dirArg || !dirArg.trim() || dirArg.startsWith('--')) return die('playbook: --dir needs a directory (an unset variable?)');
    rest.splice(at, 2);
  }
  const [sub, ...pos] = rest;
  if (!sub || sub === '--help' || sub === '-h' || sub === 'help') { (sub ? console.log : console.error)(USAGE); return sub ? 0 : 2; }
  const bad = rest.find((a) => a.startsWith('--'));
  if (bad) return die(`playbook: unknown flag ${bad}\n${USAGE}`);
  if (!['init', 'new', 'index', 'check'].includes(sub)) return die(`playbook: unknown command "${sub}"\n${USAGE}`);
  if (pos.length !== (sub === 'new' ? 1 : 0)) return die(`playbook ${sub}: wrong number of arguments\n${USAGE}`);

  const root = resolve(dirArg ?? 'playbook');
  const show = relative(process.cwd(), root).replace(/\\/g, '/') || '.';
  const index = join(root, 'INDEX.md');
  const tpl = (f) => join(KIT, 'templates', 'playbook', f);
  const flag = dirArg ? ` --dir ${/\s/.test(dirArg) ? `"${dirArg}"` : dirArg}` : '';

  if (sub === 'init') {
    if (!existsSync(tpl('README.template.md'))) return die(`INCONCLUSIVE: the kit is incomplete, missing ${tpl('README.template.md')}`);
    mkdirSync(join(root, 'recipes'), { recursive: true });
    // Never overwrites, like setup: a second init reports `kept` and changes nothing.
    for (const [f, make] of [['README.md', () => read(tpl('README.template.md'))], ['INDEX.md', () => renderIndex(root, scan(root).recipes)]]) {
      const p = join(root, f);
      const had = existsSync(p);
      if (!had) writeFileSync(p, make(), 'utf8');
      console.log(`  ${had ? c.gray('kept    ') : c.green('created ')} ${show}/${f}`);
    }
    console.log(`\n${c.bold('Next:')}\n  1. Add a recipe: ${c.cyan(`npx agent-brain-kit playbook new <group>/<slug>${flag}`)}`);
    console.log(`  2. Tell your agents. Paste this into CLAUDE.md or AGENTS.md of every repo that should use it:\n`);
    console.log(`     Before building something that may exist already, read ${dirArg ? root.replace(/\\/g, '/') : 'playbook'}/INDEX.md.`);
    console.log('     When something works and another project could use it, add it as a recipe.\n');
    return 0;
  }

  if (!isDir(join(root, 'recipes'))) return die(`INCONCLUSIVE: no playbook at ${root} (no recipes/ folder). Start one with: playbook init${flag}`);

  if (sub === 'new') {
    const [group, slug, extra] = pos[0].split('/');
    if (extra !== undefined || !NAME.test(group ?? '') || !NAME.test(slug ?? '')) return die(`playbook new: "${pos[0]}" should look like <group>/<slug>, lower-case-with-dashes`);
    const dir = join(root, 'recipes', group, slug);
    if (existsSync(dir)) return die(`REFUSING: ${show}/recipes/${group}/${slug} already exists`, 1);
    if (!existsSync(tpl('recipe.template.md'))) return die(`INCONCLUSIVE: the kit is incomplete, missing ${tpl('recipe.template.md')}`);
    const d = new Date(); // LOCAL date, not toISOString(): see setup.mjs
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'README.md'), read(tpl('recipe.template.md')).replace('{{slug}}', slug).replace('{{group}}', group).replace('{{today}}', today), 'utf8');
    console.log(`  ${c.green('created ')} ${show}/recipes/${group}/${slug}/README.md`);
    console.log(`\n  Fill every <TODO>, copy the working scripts into src/, then: ${c.cyan(`playbook index${flag}`)} and ${c.cyan(`playbook check${flag}`)}`);
    console.log('  It starts as "written-only". It becomes "proven" when you can name the evidence.\n');
    return 0;
  }

  const { recipes, problems } = scan(root);
  const md = renderIndex(root, recipes);

  if (sub === 'index') {
    writeFileSync(index, md, 'utf8');
    for (const p of problems) console.error(`  ${c.yellow('!')} ${p}`);
    console.log(`${show}/INDEX.md: ${recipes.length} recipe(s), ${problems.length} problem(s)`);
    return problems.length ? 1 : 0;
  }

  const stale = !existsSync(index) || read(index) !== md;
  for (const p of problems) console.error(`  ${c.red('✖')} ${p}`);
  if (stale) console.error(`  ${c.red('✖')} INDEX.md is ${existsSync(index) ? 'stale' : 'missing'} — run: playbook index${flag}`);
  if (problems.length || stale) return 1;
  // ZERO RECIPES IS NOT A PASS. A check pointed at the wrong folder would otherwise be green
  // forever while checking nothing.
  if (!recipes.length) return die(`INCONCLUSIVE: ${show} holds no recipes, so nothing was checked`);
  console.log(`  ${c.green('✔')} ${recipes.length} recipe(s) well-formed, INDEX.md current`);
  return 0;
}
