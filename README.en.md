# understand-first — research, agree, then build

[Castellano](README.md) · **English**

A skill for coding agents (Claude Code, Codex or any agent that reads `SKILL.md` files)
that makes them handle big requests the careful way, and that refuses to build anything
until the person who asked has actually understood what they are approving.

## The problem

Ask an agent for something large and ambiguous ("set up the backups for the whole
office", "move the shop to a new payment provider") and it tends to do one of two things:
start coding straight away on the first approach that came to mind, or write a long plan
full of jargon and ask "do you approve?". Either way you say yes to something you did not
really understand, and you find out what it meant when it breaks.

Agents also love to declare victory: "done, all tests pass", when nobody opened the page,
or when the main agent quietly did all the work itself and its context is now full.

## The solution

One skill, nine phases, in order:

| Phase | What happens |
|---|---|
| 0. Quick framing | One sentence: what is asked and why it matters. Trivial requests skip the skill. |
| 1. Research first | Code and docs before opinions; web search for what is outside the repo; heavy research goes to a subagent. |
| 2. Brainstorming | 2–3 real approaches, researched with the same depth, trade-offs in plain words, one marked "(Recommended)". |
| **3. The person understands** | Plain-language explanation with an analogy, the real risks, which decisions are theirs, and 2–4 questions whose answers **prove** understanding. Vague answers mean explaining again. Closes only when the person could explain it to someone else. |
| 4. Written plan | A file (`plans/<slug>.md`), with decisions, steps, checkboxes and how each step is verified. |
| 5. Isolated worktree | All work happens in a git worktree; the version that works is never touched. |
| 6. Subagent-driven execution | The main agent directs and reviews; subagents implement, one step each. A reviewer subagent after each batch. A token budget per agent. If the main agent implements a step, it must say so with a fixed "RULE BROKEN" line. |
| 7. End-to-end verification | The real flow, not just tests; headless browser screenshots at 360px and desktop for web work; a report without spin. |
| 8. Closing | Plain-language summary: decided, built, verified, pending, where the plan lives. |

Phase 3 is what sets it apart: an agent that builds the right thing for someone who did
not understand what they approved has still failed.

## Credit: superpowers

This skill takes its core idea from
[**superpowers**](https://github.com/obra/superpowers) by Jesse Vincent
([@obra](https://github.com/obra)), an agentic skills framework released under the MIT
License. The backbone — brainstorm before coding, write a plan, work in a git worktree, let
subagents execute, verify before claiming completion — is the method superpowers made
popular.

No text or code from superpowers is copied here: this skill was written from scratch, in
Spanish first and then translated. It is a single skill, not a framework. If you want the
whole method (test-driven development, systematic debugging, code review flows, many more
skills), install [superpowers](https://github.com/obra/superpowers) itself. What this one
adds is Phase 3, written for people who direct agents without necessarily programming.

## Installation

You need `bash` and `git`. Node 18+ only if you want to run the tests.

```bash
git clone https://github.com/AdriaMG98/understand-first.git
bash understand-first/install.sh               # English; --lang es for Spanish
```

`install.sh` copies one file, `SKILL.md`, to `~/.claude/skills/understand-first/`. It does
not edit any settings or instructions file, and it will not overwrite a `SKILL.md` you have
edited unless you pass `--force`.

### Your own harness

- **Claude Code:** the default folder above is the one it reads. Start a new session and
  the skill is listed.
- **Codex and other agents that read Agent Skills** (folders with a `SKILL.md`): pass the
  folder your agent reads with `--skills-dir`, for example
  `bash install.sh --skills-dir <your agent's skills folder>`. Check your agent's docs for
  that folder.
- **Agents without skills:** add a line to the project's instructions file (`AGENTS.md`,
  `CLAUDE.md`…): "For large, ambiguous or risky requests, follow
  `<path>/understand-first/SKILL.md`."

The skill mentions a few helpers **only as optional**: a code knowledge graph such as
graphify, a worktree helper such as [wt](https://github.com/AdriaMG98/wt), your harness's
question tool (`AskUserQuestion` in Claude Code) and its worktree tool (`EnterWorktree`).
Without them it falls back to plain git, plain text questions and reading files.

## How to use it

1. Ask for something big: "I want customers to book appointments from the website and get
   a reminder the day before."
2. The agent triggers the skill on its own (or say "understand first"). It researches,
   brings you 2–3 options, and then explains the chosen one in plain words and asks you
   questions such as "if the reminder service goes down, what happens to tomorrow's
   bookings?".
3. Answer honestly. If your answers are vague, it explains again. Only then does it write
   the plan, open a worktree and send subagents to build it.
4. At the end you get a summary that says what was really verified and what was not.

To change the defaults (the ~80,000-token budget per agent, where plans go, how many
subagents per batch), edit your installed `SKILL.md`: it is plain Markdown.

## Demonstration

A skill is instructions, so the demo shows what gets installed and that your edits are
safe. `demo/demo.sh` uses a throwaway `HOME`; real output, as is. The output shortens paths:
the temporary `HOME` shows as `~` and the temporary folder as `<tmp>`; in your terminal
you will see the full paths. Step 5 runs the "Uninstall" block below. Note that `--force`
overwrites `SKILL.md`, your line included.

```text
$ bash demo/demo.sh
## 1. Install (English, default folder)

$ bash install.sh
skill -> ~/.claude/skills/understand-first/SKILL.md (en)

$ sed -n 's/^name: //p' ~/.claude/skills/understand-first/SKILL.md
understand-first

$ grep -E '^### Phase' ~/.claude/skills/understand-first/SKILL.md
### Phase 0 — Quick framing
### Phase 1 — Research first
### Phase 2 — Brainstorming
### Phase 3 — The person understands (what sets this skill apart)
### Phase 4 — Written plan
### Phase 5 — Isolated worktree
### Phase 6 — Subagent-driven execution
### Phase 7 — End-to-end verification
### Phase 8 — Closing

## 2. The phase that sets it apart

$ sed -n '/^### Phase 3/,/^1\. /p' ~/.claude/skills/understand-first/SKILL.md
### Phase 3 — The person understands (what sets this skill apart)
Do not move to Phase 4 until this phase is really closed. An agent that builds the right
thing for a person who did not understand what they approved has still failed.

1. **Explain in plain language, without jargon,** what will be done and why. Use an

## 3. Your own edits are safe

$ echo '- My rule: plans go in docs/plans/.' >> ~/.claude/skills/understand-first/SKILL.md

$ tail -n 1 ~/.claude/skills/understand-first/SKILL.md
- My rule: plans go in docs/plans/.

$ bash install.sh --lang es
~/.claude/skills/understand-first/SKILL.md already exists and is different. Re-run with --force to overwrite it.
(exit code: 1)

$ bash install.sh --lang es --force
skill -> ~/.claude/skills/understand-first/SKILL.md (es)

$ grep -E '^### Fase' ~/.claude/skills/understand-first/SKILL.md
### Fase 0 — Encuadre rápido
### Fase 1 — Research primero
### Fase 2 — Lluvia de ideas
### Fase 3 — La persona entiende (lo que distingue a esta skill)
### Fase 4 — Plan escrito
### Fase 5 — Worktree aislado
### Fase 6 — Ejecución dirigida por subagentes
### Fase 7 — Verificación de extremo a extremo
### Fase 8 — Cierre

## 4. Another agent's skills folder

$ bash install.sh --skills-dir <tmp>/agents/skills
skill -> <tmp>/agents/skills/understand-first/SKILL.md (en)

## 5. Uninstall (the README block)

$ rm -r ~/.claude/skills/understand-first

$ ls -A ~/.claude/skills; echo "(exit code: $?)"
(exit code: 0)
```

The tests: `npm test` (13 tests, no dependencies). They check the installer and that both
language versions have the nine phases, stay parallel and require nothing private.

## Uninstall

```bash
rm -r ~/.claude/skills/understand-first
```

(or the folder you passed with `--skills-dir`).

## Verify the install

```bash
cd understand-first && node --test test/understand-first.test.mjs 2>&1 | grep '^# pass'
# # pass 13
grep -c '^### Phase' ~/.claude/skills/understand-first/SKILL.md
# 9
```

(With `--lang es`, grep `'^### Fase'`; with `--skills-dir`, use that folder.)

Would you rather have your agent install it? There is a step-by-step guide for Claude
Code, Codex and other agents at [adriamartinez.es](https://adriamartinez.es) (coming soon).

## License

MIT © 2026 Adrià Martínez. See [LICENSE](LICENSE). Inspired by
[superpowers](https://github.com/obra/superpowers) (MIT © 2025 Jesse Vincent); no code or
text from it is included.
