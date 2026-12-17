# Put images in a PR comment

First check the login with `gh auth status --hostname <host>`. If they are not logged in, they log in themselves in their own terminal. Never ask for a token in the chat.

Then use the first way that works.

| Where the repo is | How |
|---|---|
| github.com | `gh pr comment <url> --body-file comment.md --attach ./before-default.png ...`, with one `--attach` for each image. Older versions of `gh` do not have it: check `gh pr comment --help` |
| GitHub Enterprise Server | `--attach` is refused. With their yes, use a secret gist **on the same server** (below) |
| Anything else, or they say no | Give them `comment.md` and open the folder, so they can drag the images in |

Never put work images on a public image host, on github.com when the work is on another server, or in the repo itself.

## A secret gist on GitHub Enterprise Server

"Secret" means not listed. Anyone who can open that server and has the link can see it, so say this when you ask. Do not use a gist on github.com for private work: there, the link works without a login.

1. Set `GH_HOST` to the server. `gh gist create` refuses images, so create the gist with a one-line `README.md`.
2. Clone it into a temporary folder, add the images, commit and push. Use `gh auth git-credential` as the credential helper for these commands only.
3. Check that an image link asks for a login when you open it without one.
4. Read each `raw_url` with `gh api gists/<id>` and save them as `urls.json`.
5. Run `build-report.js <folder> urls.json` again, and post `comment.md`.

Tell them to keep the gist. Deleting it breaks the images.

## Update an existing comment

Save the comment's id in `~/verification/<ticket or PR>/comment-id.txt`, and its `updated_at` next to it. Before an update, check that `updated_at` is still the same. If it changed, someone edited the comment, so ask first. Update by id with `gh api -X PATCH`. `--edit-last` can hit the wrong comment.
