---
name: post-pr
description: Use when the user types /post-pr or asks to post their pull request for review in their team's Slack channel or to link it on the ticket. Builds a short review request (task name in bold italic, PR link, ticket link) and a `PR: <link>` ticket comment from the current branch, shows both drafts, and posts them as the user only after they confirm.
disable-model-invocation: true
metadata:
  version: "0.2.0"
---

# Ask the team to review a PR

Post one message in the team's Slack channel asking for a review of a pull request, and add a comment with the PR link on the Jira ticket. Success means the team and the ticket get exactly what the user would have written by hand, and nothing is posted that the user did not see first.

## Settings

The channel and the ticket link live on the laptop, never in this repo: `~/.peaches/post-pr.json`.

```json
{
    "channelName": "team-channel",
    "channelId": "C0123456789",
    "jiraBaseUrl": "https://your-site.atlassian.net/browse/"
}
```

If the file is missing, ask for the channel name, find its ID with `slack_search_channels` (include private channels), ask for the ticket site, and write the file. Confirm the channel with the user before saving it.

## Message format

Exactly three lines:

```
_*<Task name>*_
PR --> <PR url>
Task --> <ticket url>
```

- **Task name:** a short, readable name for the change. Use the name the user gave, else the PR title. If the PR title is only a ticket key, use the ticket summary without its `|`-separated tags.
- **PR url:** the full link from `gh`.
- **Ticket url:** `jiraBaseUrl` followed by the ticket key.
- No emojis, no extra text, and no mentions unless the user asks.

The ticket comment is one line:

```
PR: <PR url>
```

Send it as markdown with the url as a link: `PR: [<PR url>](<PR url>)`.

## Steps

1. **Read the settings** from `~/.peaches/post-pr.json`.
2. **Find the PR.** Use the link or number the user gave. Otherwise run `gh pr view --json url,title,state` in the current repository. If the branch has no open PR, stop and say so.
3. **Find the ticket key.** Take it from the request, else from the branch name or the PR title (pattern `[A-Z]+-\d+`). If there is none, ask.
4. **Check the ticket's comments** with `listJiraIssueComments`. If a comment already holds this PR url, skip the ticket comment and say so.
5. **Show both drafts.** Print the three Slack lines with the channel name, and the ticket comment with the ticket key. Say that Slack adds a small "Sent using Claude" line under messages posted this way. Ask: "Post this to #<channelName> and comment on <KEY>?" Wait for a clear yes. If the user approves only one, post only that one. Never post without a yes.
6. **Post to Slack** with `slack_send_message`: `channel_id` from the settings, `unfurl_app_links: false`. Write the first line as `_**Task name**_`; the tool turns it into Slack's bold italic `_*Task name*_`.
7. **Comment on the ticket** with `addOrEditJiraIssueComment` (markdown).
8. **Report** the link to the Slack message and confirm the ticket comment.

## If something fails

- `gh` is not logged in: suggest `! gh auth login --hostname <git host>`.
- No Slack or Jira tool: say which is missing, post the other one if it was approved, and give the missing draft so the user can paste it.
- Posting fails: show the error and the draft. Do not retry with another channel.
