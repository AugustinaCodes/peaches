---
name: practice
description: Use when the user types /practice, or says "practice" or asks for exercises after a learn session. Turns what they learned into a small set of coding exercises with checks and hints, saved on the laptop and as a private page. To understand something first, use learn instead.
metadata:
  version: "0.1.0"
---

# Practise it by hand

Turn a learning session into exercises that a junior developer solves alone, by typing the code. Success means they can build the idea from an empty function, not only recognise it.

You make the exercises. They write the solutions. Never show a full solution unless they ask for it after trying.

## Choose the topics

- **After a `learn` session in this conversation:** use the topics from that session. Read them in `~/learning/<folder>/notes.md`.
- **If they name a topic or a ticket:** search for it in `~/learning/*/notes.md`.
- **Otherwise:** use the folder with the newest "Last seen" date, and say which one you chose.
- **If there are no notes:** use what this conversation covered. If it covered nothing, suggest `/learn` first and stop.

Give the most room to topics with the result `still unsure` or `needed hints`, and aim at what "Found hard" says. If a topic does not work as code, ask about it in the closing questions instead.

Do not ask them to approve a plan. Make the set.

## Design the set

- **One small story.** Invent an everyday example, such as a coffee order, and use it in every step. Each step builds on the one before, and the last step brings the ideas together.
- **Three to five steps**, 10 to 20 minutes each, easiest first. One topic needs only one to three steps.
- **Build the idea itself.** Writing a tiny `createStore` teaches more than calling the real one. Say in a comment where the real library works differently.
- **Plain JavaScript that runs with `node`.** Nothing to install. Components can be functions that return a string.
- **Starter files give the problem, not the answer.** Each function has a comment that says what it must do, one example with its result, and `// TODO`. Write the parts that are not the lesson yourself.

Never use work code, file paths, internal links, or names of people, companies or customers. Do not copy the structure of the work code with the names changed. A ticket key is fine as the folder name only.

## Write the files

Save the set in `~/learning/<folder>/practice/`. If that exists, use `practice-2`, then `practice-3`. Never change or overwrite an older set, because their answers are in it. If there is no folder yet, name it as `learn` does: the ticket key, or the date and topic, such as `2026-01-31-closures`.

| File | What it holds |
|---|---|
| `01-<name>.js`, `02-<name>.js` and so on | The starter code, one file for each step |
| `check.js` | A copy of [assets/check.js](assets/check.js), with the checks added |
| `hints.md` | Two hints for each step |
| `README.md` | The story, the rules, the steps and the closing questions |

Keep to these formats, because the page is built from them.

**`README.md`**

````markdown
# Practice: <what they build>

<The story in two or three sentences.>

## Rules

- Type every line yourself. Do not copy from work code or ask an AI for the solution.
- Before you run a check, write down what you expect to happen.
- Stuck for more than 10 minutes? Open `hints.md` and read only the first hint for that step.

## Order

| # | File | Concept | Time |
|---|---|---|---|
| 1 | `01-spread.js` | Array spread, not changing the original | 10 min |

Check one step: `node check.js 1`. Check everything: `node check.js`.

## Closing questions

Answer in `answers.md` without looking at your code.

1. <question>
````

Write three to five closing questions. Ask why something works, what would break, or where they would meet it at work. Keep this section last.

**`hints.md`**

````markdown
# Hints

Read one hint, then try again before you read the next one.

## 1. <Short name, one or two words>

<details><summary>Hint 1</summary>Where to look, or which idea to use.</details>
<details><summary>Hint 2</summary>The shape of the solution, in words.</details>
````

A hint never contains a line they could paste as the answer.

**`check.js`**

Write two to five checks for each step. Cover the normal case, an edge case and the mistake they are most likely to make, such as changing the original array. Each check must fail on the starter code.

## Test the set

1. Copy the set to a temporary folder and solve it there. Run `node check.js`. Every check must pass.
2. Break your solution once on purpose, with the mistake from "Found hard" if there is one. A check must catch it.
3. Delete the temporary folder. Never save the solution next to the exercises or show it.

## Build and store the page

Each set has one private page in the Claude account they use on this laptop. They have asked for this, so do not ask again.

1. Run `node <this skill's folder>/scripts/build-page.js <folder> <set>`, for example `PROJ-123 practice`. It stops if a check already passes, because then a check is too weak or a file holds an answer. Otherwise it builds `~/learning/<folder>/<set>.html`.
2. Read the exercise files once more and check that they hold nothing from the "never use" list.
3. Publish the page as a new artifact with the tool that publishes from files. If that tool cannot read the file, use the one that takes the page's content. Use the heading of `README.md` as the title and `code` as the icon.
4. Save its slug in `~/learning/<folder>/<set>-artifact.txt`. To fix this set later, publish to the same artifact.
5. If there is no tool for artifacts, or publishing fails, say so. The exercises on the laptop still work.

The tools cannot put a page in an artifacts folder. If they keep a Practice folder, they move the page there themselves.

## Finish

In a few lines, say what they will build, how long it takes, where the files are, and the command for the first check. Give the link to the page. Do not explain the solutions.

## When they come back

- **Stuck on a step:** read their file, say what already works, and give one hint. Do not edit their files.
- **Finished:** run `node check.js` and read `answers.md`. Say what is right and what is missing.
- **Then update the notes.** In `notes.md`, set "Result", "Last seen" and "Review on" for the topics they practised, with the same dates as `learn`: `still unsure` in 1 day, `needed hints` in 3 days, `got it` in 7 days, or double the previous gap if the last result was also `got it`.

## Check silently before you finish

- Does every step practise something from the notes?
- Did the checks pass on a real solution and fail on the starter code?
- Could they solve each step from its comments, without guessing what you meant?
- Is there any work code, or a solution, in the files?
