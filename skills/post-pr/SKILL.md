---
name: post-pr
description: Use when the user types /post-pr or asks to post their pull request for review in their team's Slack channel or to link it on the ticket. Builds a short review request (task name in bold italic, PR link, ticket link) and a `PR: <link>` ticket comment from the current branch, and moves the ticket to its review status. Shows everything first and acts as the user only after they confirm.
disable-model-invocation: true
metadata:
  version: "0.3.0"
---

# Ask the team to review a PR

Post one message in the team's Slack channel asking for a review of a pull request, add a comment with the PR link on the Jira ticket, and move the ticket to its review status. Success means the team and the ticket get exactly what the user would have done by hand, and nothing happens that the user did not see first.

## Settings

The channel and the ticket link live on the laptop, never in this repo: `~/.peaches/post-pr.json`.

```json
{
    "channelName": "team-channel",
    "channelId": "C0123456789",
    "jiraBaseUrl": "https://your-site.atlassian.net/browse/",
    "moveFromStatus": "In Progress",
    "moveToStatus": "Ready for review"
}
```

If the file is missing, ask for the channel name, find its ID with `slack_search_channels` (include private channels), ask for the ticket site and the two status names (the status a ticket is in while being worked on, and the one it moves to when the PR is ready), and write the file. Confirm the channel with the user before saving it.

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

The ticket moves only from `moveFromStatus` to `moveToStatus`. Match the target by the **status it lands on**, never by a transition's name: a transition called "In Review" can lead to a different status than "Ready for review". If `moveToStatus` is missing from the settings, skip the move and say how to add it.

## Steps

1. **Read the settings** from `~/.peaches/post-pr.json`.
2. **Find the PR.** Use the link or number the user gave. Otherwise run `gh pr view --json url,title,state` in the current repository. If the branch has no open PR, stop and say so.
3. **Find the ticket key.** Take it from the request, else from the branch name or the PR title (pattern `[A-Z]+-\d+`). If there is none, ask.
4. **Check the ticket.** With `listJiraIssueComments`: if a comment already holds this PR url, skip the comment and say so. With `getJiraIssue` (status): plan the move only if the status is `moveFromStatus`. If it is already `moveToStatus`, say so; if it is anything else, skip the move and name the status, so a ticket is never moved backwards or sideways.
5. **Show the plan.** Print the three Slack lines with the channel name, the ticket comment with the ticket key, and the status move (`<from>` to `<to>`) if planned. Say that Slack adds a small "Sent using Claude" line under messages posted this way. Ask: "Post to #<channelName>, comment on <KEY> and move it to <moveToStatus>?" Wait for a clear yes. If the user approves only some steps, do only those. Never act without a yes.
6. **Post to Slack** with `slack_send_message`: `channel_id` from the settings, `unfurl_app_links: false`. Write the first line as `_**Task name**_`; the tool turns it into Slack's bold italic `_*Task name*_`.
7. **Comment on the ticket** with `addOrEditJiraIssueComment` (markdown).
8. **Move the ticket** with `transitionJiraIssue` and `targetStatus: { name: <moveToStatus> }`. If that status is not among the ticket's available moves (`listJiraIssueTransitions`, match on the `to` status), skip the move, list the statuses it can move to, and ask the user which one to save in the settings.
9. **Report** the link to the Slack message, and confirm the comment and the ticket's new status (from the transition result).

## If something fails

- `gh` is not logged in: suggest `! gh auth login --hostname <git host>`.
- No Slack or Jira tool: say which is missing, do the approved steps that still can run, and give the missing draft so the user can paste it or move the ticket by hand.
- Posting fails: show the error and the draft. Do not retry with another channel.
