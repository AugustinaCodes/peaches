---
name: verification
description: Use when the user types /verification, or asks for before and after screenshots, visual proof or a visual check of a UI change or pull request. Renders the changed screen with the old and the new code, compares each state, builds a private preview page and, once the user agrees, adds the screenshots to the PR as a comment. Also for a new screen with no old version and for changes nothing on screen shows, such as analytics events or network requests, which it records in a test and shows next to the screen. Not for code review on its own.
metadata:
  version: "0.3.0"
---

# Show that it works

Show what a change does, using the real component: before and after when there is something to compare, the new version alone when there is not. Success means a reviewer understands the change without running it, and that problems the code alone does not show are found before review.

You are looking for the truth, not for nice pictures. A screenshot that shows a problem is the most useful one.

## Rules

- **Leave their repo as it was.** Do not switch branches, stash, install packages or leave files in it. Work in a temporary copy.
- **Change only one thing between the two sides.** Use the same data, window size and steps. Only the code differs.
- **Never edit or draw a screenshot.** Cropping is fine. A panel that the test adds to show recorded data (see "Show the effect") is allowed, because the test renders it, but it must say that the test added it.
- **Look at every image yourself** before you show it. A test that passed can still have captured the wrong moment.
- **Posting needs a yes.** Show the preview first. See "Add it to the PR".
- **Use mock data.** If real customer data or personal details are visible, do not publish the image.

## 1. Understand the change

1. Find the PR's latest commit and the branch it merges into. Check that the local branch is at the same commit. If not, say so and use the PR's commit.
2. "Before" is the commit where the two branches split: `git merge-base <base branch> <PR commit>`. The newest base branch also holds other people's changes.
3. Read the diff. List what a user can see differently and which files cause it.
4. Choose the mode:

| The change | Mode | What you capture |
|---|---|---|
| Something on an existing screen looks or behaves differently | **Compare** | Before and after of each state |
| A new screen, dialog or state that did not exist before | **After only** | The new version of each state. A "before" would show nothing. |
| Nothing on screen changes, but the code now sends or records something: an analytics event, a network request, a log | **Show the effect** | The screen at the moment the effect happens, with the recorded data next to it. Add a "before" only when its absence is the point, for example "no event was sent". |

A PR can need more than one mode, chosen per state. Stop only when there is nothing a reviewer could see or check, such as a refactor or a type change. Then say so.

## 2. Choose the states

Pick three to six states, and write down what you expect to see in each one before you capture it:

- the default view
- each new or changed thing, such as a tooltip, a label or an open menu
- the main action, done with real clicks, with the result visible
- one or two edge cases that the diff makes you doubt, such as an empty value, an item without the option, or a label that could disagree with a switch
- for **Show the effect**: each action that should send something, and one that should not, such as cancelling a dialog. When a value decides whether something is sent, add one case on each side of the limit, including the limit itself.

The edge cases find the most problems. Look for two values shown together that come from different places in the code.

## 3. Choose how to render it

Use the first option that works:

1. **The repo's own component tests**, such as Cypress or Playwright component testing, or Storybook. Mock data and setup often exist already, and no login is needed.
2. **The app running locally**, with a browser tool.
3. **A deployed environment**, only if they ask for it. It needs a login and has real data.

Do not add a new tool to the repo. If none of these work, say what is missing and stop.

Check that the tool starts before you write anything. If the installed packages are older than the lockfile, do not reinstall in their repo. Export the code with `git archive <PR commit>` into a temporary folder and install there with the lockfile frozen.

## 4. Render both sides

- **Vite projects:** [assets/serve-base-version.cjs](assets/serve-base-version.cjs) is a small plugin that swaps in the old version of the changed files. Its comments say how to use it and when it is not enough.
- **Everything else:** make two copies, one of each commit, and run the same steps in both.

Write one temporary test with the states, based on an existing test. For each state: do the steps, **assert that the state is really there**, then capture it. Also print the visible text, so you can compare the sides exactly.

Save images as `before-<state>.png` and `after-<state>.png` in `~/verification/<ticket or PR>/`. Crop both sides to the same area, close enough to read. In **After only**, render only the PR commit and save only `after-<state>.png`.

### Show the effect

An analytics event or a request is not on the screen, so make the test record it and show it:

1. **Record it at the last step before the network.** Stub that method on its class (`cy.stub(Tracker.prototype, 'send')`), or intercept the request. Do not change the code under test.
   - Stub the class, not an instance you pass in. Apps often create their own tracker for each screen, so a stub passed through a provider or props can record nothing while the real one keeps sending.
   - Pick the step after the code has added its defaults and run its checks, so you record what would really be sent.
   - [assets/record-effect.js](assets/record-effect.js) does the recording and the panel. Copy it into the temporary copy.
2. **Assert it.** Check the name and every property the spec asks for, and check that the action that should send nothing sent nothing. If the code marks an entry that failed its own check, assert that the mark is absent. A picture of a payload that was never asserted proves little.
   - **Set the screen up the way the app does.** If an entry fails a check only in the test, compare how the test registers the screen with how the app does before you blame the PR. A test setup that leaves out the screen's own settings, such as values the app merges into every event, changes what is sent.
3. **Show it next to the screen.** After the action, have the test render a small panel beside the component, titled "Recorded by the test", with the event name and properties as formatted JSON. Capture the screen and the panel in one image. Where possible, capture the visible thing the effect describes in the same image, such as the error message an "error shown" event reports.
4. **Print it too,** so the report can quote the exact values.

This shows what the code sends, with mock data. It does not show that the receiving service accepted it. Say so in the report, and name how that was or can be checked, such as the service's own debugger or its test project.

Using Cypress? Read [references/cypress.md](references/cypress.md) first. It lists traps that give a wrong picture without an error.

## 5. Compare

1. Confirm that the "before" side really used the old code.
2. Compare each pair with what you expected. Look at the parts that should **not** have changed too: alignment, spacing, wrapping and order.
3. If something looks slightly off, measure it on both sides. "2px higher" is useful, "looks a bit off" is not.
4. If something looks wrong, first rule out your own script. Then read the code to find the cause.
5. For each real problem, say whether the PR caused it or it was already there. If the fix is small, try it in the temporary copy and capture it as a third image. Do not change their branch unless they ask.

## 6. Build the preview

Write `~/verification/<ticket or PR>/report.json`. A state is a before and after pair by default. Give it `"only": "after"` for the new version alone, or `images` to name its pictures yourself:

```json
{
  "title": "Rows now show the status",
  "intro": "Before is <commit>, after is <commit>. Rendered with <tool> and mock data, not a deployed environment.",
  "states": [
    { "id": "default", "title": "Default row", "text": "The status is now visible." },
    { "id": "saved-event", "title": "Saved event", "text": "Recorded by the test.", "only": "after" }
  ],
  "findings": [{
    "title": "Labels shift up by 2px",
    "text": "What happens, why, and the fix or the question.",
    "images": [{ "file": "before-zoom.png", "label": "Before" }, { "file": "after-zoom.png", "label": "After" }]
  }]
}
```

When one PR has several features, give each state a `"group"`, such as `"Save button"`. States with the same group are shown under one heading, in the order they first appear.

Run `node <this skill's folder>/scripts/build-report.js <folder>`. It stops if an image is missing. It writes `index.html` for the preview and `comment.md` for the PR, so both always say the same. Add `--inline` to also write `preview.html`, a single file with the images inside it.

Publish `preview.html` as a new private artifact, with `image` as the icon. Later runs update the same artifact. If there is no tool for that, give them the path to `index.html`.

Then tell them, in this order: whether the change works, what you found, and the link. Say what you could not check.

## 7. Add it to the PR

Ask once, and name everything that will be created: the comment, the PR, and where the images will be stored. Do not start until they say yes. If they already used a way of storing images on this server, such as on an earlier PR, say so and offer the same way.

Getting images into a comment is the hard part, because it depends on where the repo is. Follow [references/pr-images.md](references/pr-images.md). If an action is blocked, say what it was for and let them decide. Do not look for a way around it.

Post one comment. Later runs update that comment instead of adding another, unless someone edited it. Read it back and count the images. Ask them to open it, because you cannot see it as a logged-in person does.

## Check silently before you finish

- Is every image from the real component, and did I look at each one?
- Do both sides differ only in the code?
- Did I say that it was mock data, and what I did not check?
- For a recorded effect, did the test assert it, and does the panel say the test added it?
- Is their repo exactly as I found it? Run `git status`.

The [lessons](references/lessons.md) explain why the skill works this way. Read them when changing the skill, not when using it.
