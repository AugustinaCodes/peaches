# Lessons behind the verification skill

These notes explain why the skill has its rules. They come from one real run, on a small change to a React screen with Vite and Cypress. One run is not proof, so change a rule when a later run shows something better.

| What happened | Rule |
|---|---|
| The repo's component tests already had mock data for the screen, so no login, server or new tool was needed | Use the repo's own tests first |
| The installed packages were older than the branch, and the tests did not start | Install in a temporary copy, not in their repo |
| Seven source files made the whole difference on the screen. Swapping those was enough, and everything else stayed the same | Serve old files with a plugin instead of switching branches |
| The first pictures missed an open menu and a tooltip, although every test passed | Assert the state, then look at every image |
| A row looked slightly off. Measuring showed a 2px shift that nobody would see in the diff | Compare the parts that should not change, and measure |
| Two labels said "On" after their switches were turned off. The new label next to them used another source of data | Test edge cases, and look for values that come from different places |
| That problem was older than the PR | Say who caused a problem, so the author is not blamed for old bugs |
| A one-line fix was tried in the copy and captured as a third picture | Show that a suggested fix works |
| The agent said images could not be uploaded with `gh`, without checking the installed version. The option existed, but the server refused it | Check what the tool says, then try it |
| The text was posted first and the images came later, so the comment was unfinished for a while | Have the images ready before posting |
| Creating a gist was blocked until the user clearly agreed | Name every place that will hold the images, and ask once |

## Added without a run yet

| Need | Rule |
|---|---|
| A PR sent Amplitude events and changed nothing on screen, and the skill used to stop there | Screenshots still help: show the new version alone, or record the effect in a test and show it next to the screen |

## Not tested yet

- "After only" and "Show the effect", including a tracker stub in a component test

- Playwright, Storybook, and projects without Vite
- `--attach` on github.com
- Changes that delete or rename files
- Dark mode, small screens and animations
