# Peaches

A personal framework for agentic work: a set of skills that shape how AI coding agents help me learn, build and review code.

> **Work in progress.** I am building this step by step. The skills below are planned and not ready to use yet.

## What it does

Peaches starts with learning. These are the first three skills:

| Skill | What it does | Status |
|---|---|---|
| `learn` | Teaches me a concept or a piece of code, then saves a short note | Planned |
| `practice` | Quizzes me on old topics and gives me small coding exercises | Planned |
| `pr-practice` | Lets me review a PR first, then shows me what I missed | Planned |

## How it works

Peaches has two kinds of skills:

- **Learning skills:** I do the work, and the agent coaches me.
- **Work skills:** the agent does the work, then explains it and shows evidence that it works. These come later.

The learning skills follow four rules:

1. **I try first, then the agent helps.** I have a go before I see the answer.
2. **I get hints before answers.** A small hint first, then a bigger one, and the full solution last.
3. **I explain it back in my own words.** This shows whether I really understood it.
4. **Old topics come back until I remember them.** The ones I get wrong come back sooner.

## Roadmap

1. **Learn:** `learn`, `practice` and `pr-practice`
2. **Work:** explore a codebase, implement a change and verify that it works
3. **Deliver:** create PRs and review them
4. **CLI:** run checks and save the results, if I need it

## Install

Requires [Bun](https://bun.sh) and Git.

**To use Peaches on a laptop:**

```sh
bun add --global git+https://github.com/AugustinaCodes/peaches.git
peaches install
```

**To work on Peaches itself**, clone the repo and link it, so that edits to a skill apply straight away:

```sh
cd peaches
bun link
peaches install
```

`peaches install` links every finished skill into `~/.claude/skills/` (Claude Code) and `~/.agents/skills/` (GitHub Copilot CLI). It skips any skill that is already there and did not come from Peaches.

## Update

```sh
peaches update
```

This gets the latest version from GitHub and links any new skills. Start a new agent session afterwards.

## Notes and privacy

My notes and progress will be saved in `~/learning/` on each laptop, not in this repo. This repo is public, so it must never contain work code, work notes or internal links.
