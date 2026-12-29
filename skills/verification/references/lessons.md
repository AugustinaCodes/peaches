# Lessons behind the verification skill

These notes explain why the skill has its rules. They come from two real runs with React, Vite and Cypress: a small change to a screen, and a PR that only sent analytics events. One run is not proof, so change a rule when a later run shows something better.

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
| A stub passed in through the test's provider recorded nothing, because the app created its own tracker for each screen | Stub the method on the class, at the last step before the network |
| An event failed the code's own check only in the test, because the test registered the screen without its own settings | When only the test fails a check, compare the test's setup with the app's before blaming the PR |
| A case at exactly the limit, and a Cancel, proved more than the events that were sent | Show what is not sent too, including the limit itself |
| The same recording and panel code was written three times in one run | Keep it as an asset and copy it |
| A map library needed its script and a global object, and the test failed before reaching the events | Block third-party scripts and put in an inert stand-in, and say so in the report |
| The test's panel stayed on the page and covered a button in the next test | Remove what the test added before each test |
| A tooltip did show with a simple hover trigger and the normal screenshot | Try the simple way first and look at the image, before the harder capture |
| `--attach` was refused on GitHub Enterprise Server, and the agent asked about a gist although the user had used one on an earlier PR | Look for the way images were added before on that server, and offer it |
| The images were embedded in the preview page by hand, twice | The report script writes that file with `--inline` |
| One PR had three features, and the state titles needed prefixes to stay readable | States can have a group |

## Not tested yet

- Recording a network request, instead of a tracker method
- Playwright, Storybook, and projects without Vite
- `--attach` on github.com
- Changes that delete or rename files
- Dark mode, small screens and animations
