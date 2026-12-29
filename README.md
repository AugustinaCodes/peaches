# Peaches

A personal framework for agentic work: a set of skills that shape how AI coding agents help me learn, build and review code.

> **Work in progress.** I am building this step by step. The table below shows which skills are ready to try.

## What it does

Peaches starts with learning. These are the first skills:

| Skill | What it does | Status |
|---|---|---|
| `learn` | Helps me when I am stuck on some code or a concept, then saves notes and a private page | Testing |
| `explain` | Gives me a quick, simple explanation, then the technical version | Testing |
| `practice` | Turns what I learned into small coding exercises with checks and hints, then saves them and a private page | Testing |
| `pr-practice` | Lets me review a PR first, then shows me what I missed | Planned |

And the work skills:

| Skill | What it does | Status |
|---|---|---|
| `verification` | Takes before and after screenshots of a UI change, compares them, and adds them to the PR when I agree. For a new screen it shows the new version alone, and for a change nothing on screen shows, such as an analytics event, it records the event in a test and shows it next to the screen | Testing |
| `post-pr` | Posts my PR in the team's Slack channel as a short review request (task name, PR link, ticket link), adds the PR link as a comment on the ticket and moves the ticket to its review status, after I check the plan. The channel, ticket site and status names are kept in `~/.peaches/post-pr.json` on my laptop, not in this repo | Testing |

## How it works

Peaches has three kinds of skills:

- **Learning skills:** I do the work, and the agent coaches me.
- **Quick help:** `explain` gives me a short answer when I only need to understand something and carry on.
- **Work skills:** the agent does the work, then explains it and shows evidence that it works. `verification` is the first one.

The learning skills follow four rules:

1. **I try first, then the agent helps.** I have a go before I see the answer.
2. **I get hints before answers.** A small hint first, then a bigger one, and the full solution last.
3. **I explain it back in my own words.** This shows whether I really understood it.
4. **Old topics come back until I remember them.** The ones I get wrong come back sooner.

## Roadmap

1. **Learn:** `explain`, `learn`, `practice` and `pr-practice`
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

My notes are saved in `~/learning/` on each laptop, with one folder for each ticket or session. Each folder also gets a private page (an artifact) in the Claude account I use on that laptop, and so does each set of exercises. Screenshots and reports from `verification` are saved in `~/verification/`, with a private page for each one. None of it is saved in this repo. This repo is public, so it must never contain work code, work notes or internal links.
