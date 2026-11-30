// Tests for understand-first: the installer does what the README says, and both language
// versions of the skill are complete, parallel and free of private dependencies.
// Run with: node --test test/understand-first.test.mjs   (no dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const INSTALL = join(ROOT, 'install.sh');
const skillPath = (lang) => join(ROOT, 'skills', lang, 'understand-first', 'SKILL.md');
const LANGS = ['en', 'es'];

function run(args, home) {
  return spawnSync('bash', [INSTALL, ...args], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, HOME: home },
  });
}
const tmp = () => mkdtempSync(join(tmpdir(), 'uf-test-'));

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, 'SKILL.md starts with a --- frontmatter block');
  const fields = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) fields[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return fields;
}

// ---------- installer ----------

test('default install: English skill in ~/.claude/skills/understand-first', () => {
  const home = tmp();
  const r = run([], home);
  assert.equal(r.status, 0, r.stderr);
  const dest = join(home, '.claude/skills/understand-first/SKILL.md');
  assert.equal(readFileSync(dest, 'utf8'), readFileSync(skillPath('en'), 'utf8'));
  assert.match(r.stdout, /skill -> .*understand-first\/SKILL\.md \(en\)/);
  rmSync(home, { recursive: true, force: true });
});

test('--lang es installs the Spanish skill', () => {
  const home = tmp();
  const r = run(['--lang', 'es'], home);
  assert.equal(r.status, 0, r.stderr);
  const dest = join(home, '.claude/skills/understand-first/SKILL.md');
  assert.equal(readFileSync(dest, 'utf8'), readFileSync(skillPath('es'), 'utf8'));
  rmSync(home, { recursive: true, force: true });
});

test('--skills-dir puts it where another agent reads skills', () => {
  const home = tmp();
  const dir = join(home, 'other agent', 'skills'); // a path with a space
  const r = run(['--skills-dir', dir], home);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(join(dir, 'understand-first/SKILL.md')));
  assert.ok(!existsSync(join(home, '.claude')), 'nothing written to ~/.claude');
  rmSync(home, { recursive: true, force: true });
});

test('re-running with the same file is fine; a different file needs --force', () => {
  const home = tmp();
  assert.equal(run([], home).status, 0);
  assert.equal(run([], home).status, 0, 'same content: idempotent');
  const dest = join(home, '.claude/skills/understand-first/SKILL.md');
  writeFileSync(dest, 'my own edits\n');
  const refused = run([], home);
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /already exists and is different/);
  assert.equal(readFileSync(dest, 'utf8'), 'my own edits\n', 'not overwritten');
  assert.equal(run(['--force'], home).status, 0);
  assert.equal(readFileSync(dest, 'utf8'), readFileSync(skillPath('en'), 'utf8'));
  rmSync(home, { recursive: true, force: true });
});

test('bad options exit with code 2 and write nothing', () => {
  const home = tmp();
  for (const args of [['--lang', 'fr'], ['--nope'], ['--lang']]) {
    const r = run(args, home);
    assert.equal(r.status, 2, `${args.join(' ')} -> ${r.status}`);
  }
  assert.ok(!existsSync(join(home, '.claude')));
  rmSync(home, { recursive: true, force: true });
});

// ---------- the skill itself ----------

for (const lang of LANGS) {
  test(`${lang}: frontmatter has name understand-first and a trigger description`, () => {
    const fm = frontmatter(readFileSync(skillPath(lang), 'utf8'));
    assert.equal(fm.name, 'understand-first');
    assert.ok(fm.description && fm.description.length > 200, 'description is long enough to trigger on');
    assert.ok(fm.description.length <= 1024, 'description fits the 1024-character limit of Agent Skills');
  });

  test(`${lang}: has the nine phases, 0 to 8, in order`, () => {
    const text = readFileSync(skillPath(lang), 'utf8');
    const word = lang === 'en' ? 'Phase' : 'Fase';
    const nums = [...text.matchAll(new RegExp(`^### ${word} (\\d) — `, 'gm'))].map((m) => Number(m[1]));
    assert.deepEqual(nums, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });

  test(`${lang}: no private dependencies are required`, () => {
    const text = readFileSync(skillPath(lang), 'utf8');
    // Every tool, command or path the skill names in backticks is on this list: anything
    // else would be a dependency a third party may not have.
    const allowed = [
      /^AskUserQuestion$/, /^EnterWorktree$/, /^CONTRIBUTING$/, /^graphify-out\/$/,
      /^plans\/<slug>\.md$/, /^git worktree add -b <slug> \.\.\/<repo>-<slug>$/,
      /^RULE BROKEN — /, /^REGLA INCUMPLIDA — /,
    ];
    for (const [, span] of text.matchAll(/`([^`\n]+)`/g)) {
      assert.ok(allowed.some((re) => re.test(span)), `unexpected dependency: ${span}`);
    }
    // No slash commands of other skills, and no absolute or home paths.
    assert.doesNotMatch(text, /(^|\s)\/[a-z][a-z-]+\b/m);
    assert.doesNotMatch(text, /~\/|\/(home|Users)\//);
    // wt and graphify are only mentioned as optional helpers.
    for (const line of text.split('\n').filter((l) => /\bwt\b|graphify/.test(l))) {
      const i = text.indexOf(line);
      const paragraph = text.slice(Math.max(0, i - 400), i + line.length);
      assert.match(paragraph, /Optional|Opcional/, `not marked optional: ${line}`);
    }
  });
}

test('both languages are parallel: same headings count, same Phase 3 steps, same loud-failure line', () => {
  const [en, es] = LANGS.map((l) => readFileSync(skillPath(l), 'utf8'));
  const headings = (t) => t.match(/^#{1,3} /gm).length;
  assert.equal(headings(en), headings(es));
  const phase3 = (t, a, b) => t.slice(t.indexOf(a), t.indexOf(b)).match(/^\d\. /gm).length;
  assert.equal(phase3(en, '### Phase 3', '### Phase 4'), 7);
  assert.equal(phase3(es, '### Fase 3', '### Fase 4'), 7);
  assert.match(en, /`RULE BROKEN — step <n> was implemented by the main agent/);
  assert.match(es, /`REGLA INCUMPLIDA — el paso <n> lo implementó el agente principal/);
});

test('install.sh --help prints the usage block', () => {
  const out = execFileSync('bash', [INSTALL, '--help'], { encoding: 'utf8' });
  assert.match(out, /Usage: bash install\.sh \[--lang en\|es\]/);
});
