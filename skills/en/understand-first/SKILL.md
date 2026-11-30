---
name: understand-first
description: Rigorous workflow for large, ambiguous or risky requests — research first, real alternatives compared, check that the person understands and agrees before anything is built (the phase that sets this skill apart), a written plan, an isolated git worktree, execution delegated to subagents, and end-to-end verification reported without spin. Use it AUTOMATICALLY (without waiting to be asked by name) when the person asks you to create or build something new that is not trivial — a feature with several parts, new infrastructure, something that spans repos or systems, or a decision with money or risk behind it. Also when they say "understand first", "do it rigorously" or "full rigor". Do NOT use it for typos, one-line tweaks or plain questions.
---

# understand-first — research, agree, then build

This skill is for the big, the new and the ambiguous: architecture decisions, work that
touches several repos or systems, new infrastructure, or anything where picking the wrong
approach is expensive. It is written for people who direct agents without necessarily
programming themselves: the person decides; you research, explain, plan, delegate and
verify.

If the project already has a narrower workflow for routine changes (a skill, a checklist,
a `CONTRIBUTING` guide), use that one for a well-scoped change to a known product. It is
faster and already proven.

## When to use this one and when not

- **Narrower workflow only:** the task is scoped to one known product with a clear goal.
- **understand-first:** the request is large, crosses several systems, carries money or
  risk, touches new infrastructure, or the person explicitly asks for full rigor. If it
  also falls inside a narrower workflow, **do not duplicate it**: in Phase 4 hand the plan
  and execution to that workflow, and keep for this skill the deep research, the
  understanding check and the worktree + subagents wrapper.
- If another skill you have already covers a phase well (code review, end-to-end
  verification, a code knowledge graph), delegate that phase to it instead of rewriting it.

## Phases (in order; skip none unless stated)

### Phase 0 — Quick framing
One sentence: what the person is asking for and why it matters. If it is trivial (a typo,
a stray text, one risk-free line), do not run this skill: do it directly.

### Phase 1 — Research first
Investigate before you give an opinion. The project's code and docs, not memory or
assumptions.

- *Optional:* if the project has a code knowledge graph (for example, a `graphify-out/`
  folder built with graphify), ask it architecture and "who calls what" questions before
  reading file by file. If the corpus is large and unknown, building one first can be
  cheaper than reading everything.
- For what is not in the repo (libraries, competitors, regulations, market prices), use
  web search. Do not invent data that can be checked.
- Hand heavy research (many files, many repos) to a subagent in pure research mode: tell
  it explicitly to investigate and report, not to decide or execute.

### Phase 2 — Brainstorming
Present 2–3 real approaches (not one dressed up as three), each with its trade-off in 1–2
sentences of plain language, and a clear recommendation marked "(Recommended)". Give every
alternative the same depth of research: a weak straw man next to your favourite is not a
comparison. Let the person choose or ask for a fourth approach — with your harness's
question tool if it has one (in Claude Code, `AskUserQuestion`), otherwise in plain text.
If you will hand execution to a narrower workflow, this phase replaces its own "options"
step; do not run it twice.

### Phase 3 — The person understands (what sets this skill apart)
Do not move to Phase 4 until this phase is really closed. An agent that builds the right
thing for a person who did not understand what they approved has still failed.

1. **Explain in plain language, without jargon,** what will be done and why. Use an
   everyday analogy when the concept is technical (an approval queue is "an inbox nobody
   empties without your OK"; a worktree is "a separate working copy, so the version that
   already works is not touched while the new one is tried out"). Keep it short: 4–8
   sentences, not an essay.
2. **Name the real risks** — what can go wrong, what breaks if it fails, what it costs to
   undo — in the same plain language.
3. **Say which decisions are theirs** and which are technical ones they do not need to
   look at.
4. **Ask 2–4 concrete questions.** Never generic yes/no ones: their answers must show
   whether they understood (for example, "if this fails at midnight, what is the worst that
   can happen, from what I just explained?" instead of "do you approve?"). Always include
   at least one real decision of theirs (which option, what spending limit, which alert
   channel) and at least one that checks understanding (ask them to sum it up in their own
   words, or to name the main risk).
5. **Weigh the answers.** If they are consistent with what you explained, go on to
   Phase 4. If they are vague, contradictory, or a "yes" with nothing behind it, do not
   accept them: explain again with another analogy or more slowly, and ask again. There is
   no fixed number of rounds, but do not continue with real doubts unresolved.
6. **Grill before closing.** Interview the person relentlessly until the request has no
   unresolved branches (edge cases, limits, what happens on failure, what is out of
   scope). Their answers feed the plan. If you have a dedicated grilling skill, use it.
7. Closing criterion: **the person should be able to explain it afterwards to someone
   else** — a colleague, a client — in their own words. If you cannot picture them doing
   that, the phase is not closed.

### Phase 4 — Written plan
A file, not just text in the chat.

- If you hand execution to a narrower workflow, let it write its own plan; do not create a
  parallel one.
- If the work lives in a repo: write `plans/<slug>.md` at the root of that repo (or in the
  plans folder the project already uses).
- If it does not live in one repo (a decision, a multi-system initiative): write it in a
  plans folder the person chooses — preferably one under version control, so other
  sessions, machines and agents can read it.
- Minimum content: goal, decisions taken in Phase 3 (and who took them), the approach
  chosen in Phase 2, steps with checkboxes, the files/repos each step touches, and how each
  step is verified. If an unfinished earlier plan exists there, resume it instead of
  starting from scratch.

### Phase 5 — Isolated worktree
If the work touches a git repo, isolate it before touching anything:

- Create a worktree with a readable name related to the plan: your harness's tool if it
  has one (in Claude Code, `EnterWorktree`), or plain git
  (`git worktree add -b <slug> ../<repo>-<slug>`). *Optional:* a helper such as
  [wt](https://github.com/AdriaMG98/wt) does it and tells you when a worktree can be
  removed safely.
- All of Phase 6 happens inside the worktree. Never edit the main working copy directly
  for work that deserves this skill.
- When done (Phase 7 verified): if the result is merged, merge or open a pull request from
  the worktree and remove it. If it is left pending, keep it and say so explicitly in the
  closing summary, with its path, so it is not lost.
- If the repo does not allow worktrees (not git, or several repos with no common root),
  write down in the plan how the work is isolated instead (a separate branch, a manual
  copy) and why.

### Phase 6 — Subagent-driven execution
The bulk of the execution is not done by the main agent: subagents do it. This keeps the
main agent's context clean for directing and reviewing, and keeps cost down.

- **Order of preference, without skipping:** (1) an implementation subagent, on a cheaper
  model if your harness lets you choose; (2) the main agent implements **only as a last
  resort**, and that is an exception you declare.
- **Loud failure (mandatory):** if an implementation step ended up done by the main agent,
  write it in the plan file and in the closing summary with this line:
  `RULE BROKEN — step <n> was implemented by the main agent instead of a subagent. Reason: <the real reason>.`
  "It was faster" is not a reason. If not a single step went through a subagent, the
  closing summary says so in its first line.
- For work that is not implementation (investigating, reading, comparing), use subagents
  on the cheaper model by default. Move up to a more expensive model only when a specific
  step really needs it (very deep reasoning, an ambiguity a cheap subagent already failed
  to resolve twice).
- **Context rule:** set a token budget per agent, main agent included, in absolute tokens
  rather than a percentage of the window (suggested default: ~80,000). Scope tasks and size
  each batch (2–3 subagents) so they fit with room to spare, and put in EVERY subagent
  prompt the clause "if you go past ~80,000 tokens of context, STOP and hand off". The main
  agent does not exceed it either: as it approaches the budget, commit what has been
  reviewed, tick the plan's checkboxes and write down where to continue; at the budget,
  stop even if the plan is unfinished, and the next session continues from the plan.
- The main agent **directs and reviews**, it does not implement: give each subagent the
  exact plan step, the files/paths involved, and that step's definition of done. Do not
  delegate "implement the whole plan" in one go: one step (or one independent block) per
  subagent, like an atomic commit.
- Independent steps → dispatch their subagents in the same message (in parallel).
  Dependent steps → in sequence, waiting for the previous result.
- After each block of new code: review the diff (with your code-review skill or tool if
  you have one) before moving to the next step. Do not move on with known findings
  unfixed.
- After each **batch** of subagents (not after each file): run a reviewer subagent against
  the block's goal. It is the cheap critic that goes before the person, and it verifies
  backwards from the goal — it does not trust the implementer's report. A BLOCKED verdict
  means you do not move to the next step.
- Tick the step's checkbox in the plan file (Phase 4) when it is done. If you deviate from
  the plan, update the file and say why.

### Phase 7 — End-to-end verification
Do not declare anything finished that you have not seen working.

- Exercise the real flow, not only tests or the type checker. If you have a verification
  skill, use it on the whole change.
- If there is a web interface, drive a headless browser (for example, a Playwright MCP
  server): open the affected pages, take a snapshot, check the console has no errors, and
  check mobile (emulate **360px**) and desktop widths. **You take the screenshots**: the
  person is not your tester, they only look at the result. Whatever only they can really
  check, mark it as "human verification" and say what they should look at.
- If you handed execution to a narrower workflow, let it run its own verification and
  health checks; do not reinvent them here.
- This phase's report has **no spin**: if something could not be verified or was left
  half done, say so plainly; do not round it up.

### Phase 8 — Closing
A summary for the person in plain language: what was decided in Phase 3, what was built,
what was really verified, what is still pending and where the plan lives (to resume it).
If the worktree was kept, remind them here with its path. If a narrower workflow owns the
product, let its own closing step run; do not duplicate it from here.

## Rules

- Teach as you go: every concept that is new to the person gets 1–2 sentences of
  explanation before you use it — not only in Phase 3.
- Never move to the next phase with real doubts unresolved in Phase 3, nor with known
  failures in the current phase.
- Do not duplicate what another skill already does well: narrower workflows for routine
  product changes, code review for diffs, verification for end-to-end checks, a code graph
  for architecture questions.
- Answer in the person's language.
- If the person asks for this skill explicitly, run the full flow even if the request
  looks small: it is their way of asking for full rigor on purpose. Only compress phases
  (never remove them) if they say they are in a hurry.
