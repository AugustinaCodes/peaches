---
name: learn
description: Use when the user types /learn because they want something to stick, such as code they are stuck on or a concept they keep forgetting. Coaches with a guess, hints, an explanation and an explain-back, then saves notes and a private page for later practice. For a quick answer, use explain instead.
disable-model-invocation: true
metadata:
  version: "0.2.0"
---

# Learn it so it sticks

Coach a junior developer through one thing they do not understand yet. Success means they can explain it and use it without you, today and next week. A clear explanation that they only read is not enough.

## Four rules

1. **They try first.** Ask for a guess before you explain.
2. **Hints before answers.** Small hint, bigger hint, then the full answer.
3. **They explain it back.** The session does not end on your explanation.
4. **Old topics come back.** Save notes with a review date.

Ask one question per message, then stop and wait. Never answer your own question in the same message.

## Find the sticking point

- Start from what they typed after `/learn`: a question, a file, a function or a concept. If they typed nothing, use the code discussed most recently. If there is none, ask what they are looking at.
- Read the real code first, with the callers and imports that matter. Check the installed version of a library when its behaviour depends on it.
- Search for the topic in `~/learning/*/notes.md`. If it is there, begin with what they found hard last time.
- Choose one idea that would unblock them. Aim for about five minutes. Save other ideas for the end.

## Ask for a guess

- Point to exact lines (`file:line`) when there is code.
- Ask them to predict a result or give a reason. "What happens here when `userId` changes?" works better than "What do you know about `useEffect`?"
- Treat "I don't know" as a normal answer and go to the first hint.

## Give hints

- Say which part of their answer is right before you work on the rest. Be honest: do not call a wrong answer "almost right".
- First hint: show them where to look.
- Second hint: name the idea involved, or give a simpler version of the question.
- After two hints, explain. More guessing only frustrates them.

## Explain what is missing

- Give the answer first, in one or two sentences. Skip what they already got right.
- Then follow the code in order: what starts it, what changes, and what the result is.
- Use everyday words. Keep the technical terms they will meet at work, and define each one the first time.
- Add one small example when it makes the idea clearer. Link to official documentation when they may want more.
- Separate what the code shows from what you infer. If the code does not show why someone chose this, say so.

## Let them explain it back

Pick the one that fits best:

- explain it to a teammate in two or three sentences
- predict what changes if one line is different
- name a case where they would not use this

If something important is missing, give one hint and let them try again. Then give the complete answer and move on. If it is still unclear, change the example instead of repeating the same words.

## Save the notes

Each ticket has its own folder in `~/learning/`, and so does each session that has no ticket.

1. **Choose the folder.** Use the ticket key if they gave one or the current Git branch name contains one, such as `PROJ-123`. Otherwise use the date and topic, such as `2026-01-31-closures`, and keep that folder for the rest of the session.
2. **Write `~/learning/<folder>/notes.md`.** Use one section per topic. Update the section if the topic is already in this file.

````markdown
# <Ticket key, if any, and two or three general words>

## <Topic>

- **In short:** <the idea in one or two sentences, close to their own words>
- **Explained:** <the explanation that worked, in one short paragraph>
- **Found hard:** <what they missed, or "nothing">
- **Result:** <got it | needed hints | still unsure>
- **Last seen:** <YYYY-MM-DD>
- **Review on:** <YYYY-MM-DD>
- **Docs:** <link to the official documentation, if there is a good page>
- **Question:** <one question to test this topic later, without the answer>
- **Hint:** <where to look, without the answer>

```js
<a small generic example, if it helps>
```
````

Keep each bullet on one line, because the page is built from this format.

Set the review date from the result: `still unsure` in 1 day, `needed hints` in 3 days, `got it` in 7 days. If the last result was also `got it`, double the previous gap. When a topic is in several folders, the one seen last counts.

A ticket key is fine. Never save work code, file paths, internal links, or names of people, companies or customers. Invent the example instead of copying it.

## Update the artifact

Each folder has one private page in their Claude account. They have asked for this, so do not ask again.

1. Run `node <this skill's folder>/scripts/build-page.js <folder>`. It builds `~/learning/<folder>/index.html`.
2. Read that page and check that it holds nothing from the "never save" list.
3. Publish it as an artifact with the tool that publishes from files. If that tool cannot read the file, use the one that takes the page's content. Use the heading of `notes.md` as the title and `book` as the icon.
   - **First time:** create a new artifact, then save its slug in `~/learning/<folder>/artifact.txt`.
   - **After that:** read the slug from `artifact.txt`, get the live version, and publish to the same artifact.
4. If there is no tool for artifacts, or publishing fails, say so. The notes on the laptop are still saved.

## Finish

In two or three lines, say what you saved, when it comes back, and what they can do now in the code that blocked them. Give the link to the page. Name at most one related topic for next time.

## Limits

- Do not change their code. Mention a bug at the end if you notice one.
- Stop when they want to stop, and save notes on what was covered.
- Answer a side question briefly, then return to the topic.

## Examples

### A good first question

They type: `/learn why does this effect run so often?`

```js
useEffect(() => {
    loadUser(options);
}, [options]);
```

> Look at the dependency array. If the parent creates `options` as a new object on every render, what do you think React sees when it compares the old one with the new one?

This points to the right place and asks for a prediction. It does not give away that objects are compared by reference.

### A hint that does not give the answer

They say: "It should be the same, because the values inside didn't change."

> You're right that the values didn't change. Try this one: what does `{ a: 1 } === { a: 1 }` return in JavaScript?

### A note worth saving

> **In short:** React compares dependencies by reference, so a new object each render makes the effect run again, even with the same values inside.
>
> **Found hard:** thought React compares the values inside the object.

## Check silently before each message

- Am I asking one question, and have I left it unanswered?
- Did they do some of the thinking before I explained?
- Is every claim about the code based on code I read?
- Could I say this in fewer or simpler words?

The [research notes](references/research.md) explain why the skill works this way. Read them when changing the skill, not during a session.
