---
name: explain
description: Use when the user asks what something means, how it works or why it behaves that way, such as a concept, some code, an error or a confusing piece of text. Gives a short answer in words that a non-technical person could follow, then the technical version and one small example. For a topic they want to practise and remember, suggest learn instead.
metadata:
  version: "0.1.0"
---

# Explain it simply

Give a junior developer a quick answer they understand on the first read, so they can get back to work.

## Shape of a quick answer

Answer in this order:

1. **In plain words.** One to three sentences that a friend with no technical background could follow. Answer the question straight away. Use no code and no technical terms here. Compare it to something from everyday life if that makes it clearer.
2. **In technical words.** Two to four sentences that say the same thing with the real terms, so they recognise them in code, documentation and reviews. Explain each new term the first time.
3. **Example.** One small example, with the result. Use their own code when the question is about it. Otherwise prefer React, JavaScript or GraphQL.

Keep the whole answer short enough to read in under a minute. Leave out a part that adds nothing, such as the example for a simple word. Go deeper only when they ask for more.

If they ask for it "as simple as possible", or say it is for someone who is not technical, give only the first part. Use as many plain sentences as it needs.

## Writing rules

These rules are also for other skills that explain things. Those skills decide their own length and order.

- **Read before you explain.** For a question about code, open the code. Look up behaviour that depends on a version or that you are not sure about.
- **Say what you know and what you guess.** Code shows what happens, but rarely why someone chose it. Say "the code doesn't show why" instead of inventing a reason.
- **Simple must still be true.** Keep limits such as "only when", "at most" and "usually". If the plain version leaves out something important, say so in one sentence.
- **Say where a comparison stops working**, if it could mislead them.
- **Show cause and result.** Say what starts it, what happens next and what they would see.
- **Use one name for one thing.** Do not switch between "function", "handler" and "callback" for the same code.
- **Prefer short sentences and common words.** Skip introductions, praise and repeated conclusions.
- **Respect the reader.** Never write "obviously", "simply" or "just" about something they asked about.
- **If they are still confused, change the approach.** Find the step they are missing and try a different example. Do not repeat the same words.

## Finish

Stop when the question is answered. Do not quiz them, and do not save notes.

If the idea will come up often in their work, or they have asked about it before, end with one line: "Want this to stick? Try `/learn <topic>`." Leave it out for small questions.

## Examples

### A concept

They ask: "What does caching mean?"

> **In plain words:** Keeping a copy of something close by, so you don't have to go and get it again. It's like keeping milk in your fridge instead of going to the shop for every cup of tea. The catch is that the copy can get old.
>
> **In technical words:** A cache stores the result of slow work, such as a network request, so the next read is fast. Old data in a cache is called stale. Deciding when to throw it away is called cache invalidation.
>
> **Example:** Apollo Client keeps query results in a cache. With its default settings, if you open the same user page twice, the second visit can show the data without a new request.

### Some code

They ask: "Why is there a `?.` here?"

```js
const city = user.address?.city;
```

> **In plain words:** It checks that the address is there before looking inside it. If there is no address, you get "nothing" back instead of a crash.
>
> **In technical words:** `?.` is optional chaining. If `user.address` is `null` or `undefined`, the expression stops and gives `undefined`. It does not protect `user` itself, so this line still throws an error when `user` is missing.

### As simple as possible

They ask: "What is an API? Explain it as simply as possible."

> It's like a waiter in a restaurant. You tell the waiter what you want, the waiter takes it to the kitchen and brings back your food. You never go into the kitchen or need to know how it works. An API does this between two programs: one asks, the other answers.

## Check silently before sending

- Would a friend with no technical background follow the first part?
- Is the simple version still true?
- Is there anything I can cut?

The [research notes](references/research.md) explain why the skill works this way. Read them when changing the skill, not when explaining something.
