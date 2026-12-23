# 12. Handing over to Claude on GitHub

I read "claude duet on github" as Claude working through GitHub issues and pull requests. You write an issue, mention Claude, it opens a pull request, you check and merge. You can do your side from a phone.

## Set it up once

1. **Create the repository.** Public, for free hosting. Name: `refun` (GitHub does not allow the colon). **Choose the name carefully.** It becomes part of the web address, and changing that later wipes her progress.
2. **Push this folder.** `sources/` stays on your PC (it is in `.gitignore`).
3. **Connect Claude.** In this folder, run Claude Code and type:
   ```
   /install-github-app
   ```
   It installs the Claude GitHub app, saves a secret key in the repository, and opens a pull request with the workflow file. It works with a Claude subscription or an API key. ([official guide](https://code.claude.com/docs/en/github-actions))
4. **Lock it down** before merging that pull request. See the next section.
5. **Protect `main`:** repository Settings, then Branches. Require a pull request and passing checks.
6. **Turn on Pages** after issue 1: Settings, Pages, source "GitHub Actions".

## Lock it down, because the repository is public

Claude's action only obeys people with write access to the repository ([FAQ](https://github.com/anthropics/claude-code-action/blob/main/docs/faq.md)). But [a reported issue](https://github.com/anthropics/claude-code-action/issues/1068) says the default workflow can still *start* when a stranger mentions Claude, before that check runs. I found no confirmation that it was fixed. Add your own check to the job in the workflow file:

```yaml
if: >-
  (github.event_name == 'issue_comment' &&
   contains(github.event.comment.body, '@claude') &&
   github.event.comment.author_association == 'OWNER') ||
  (github.event_name == 'pull_request_review_comment' &&
   contains(github.event.comment.body, '@claude') &&
   github.event.comment.author_association == 'OWNER') ||
  (github.event_name == 'issues' &&
   contains(github.event.issue.body, '@claude') &&
   github.event.issue.author_association == 'OWNER')
```

Also:

- Do not set `allowed_non_write_users`. Do not set `allowed_bots` to `*`.
- Never put a key in a file, an issue or a comment. Only in Settings, Secrets.
- Runs use up your Claude plan or API credit. Do one issue at a time at first.

## How to ask

Copy an issue from [11](11-roadmap.md) and add this:

```
@claude please do this issue.

Read RULES.txt and CLAUDE.md first, then docs/06.
Only this issue. Do not start the next one.

Done when:
- (copy the "Done when" line)
- tests, type check and content check pass

In the pull request, tell me:
- what you checked and how
- what you could not check (for example, a real iPhone)
- anything you were unsure about
```

Good issues are small, name the document to follow, and say what "done" means. "Make the app" is not an issue.

### For questions

```
@claude write 8 practice questions for P14, gas laws.

Follow docs/08 and docs/09. Use docs/subjects/physics.md for the traps.
Original questions only. status: "draft".
Open a pull request with the question file only.
```

Then, as a **separate** issue, so it does not see its own reasoning:

```
@claude blind check for content/practice/physics/P14.json.

Run the tool that prints the questions without answers. Do not open the JSON file.
Solve each one and post your answers as a comment, with any question where a
second option could be defended. Do not change any files.
```

## Checking a pull request on your phone

1. Read the summary. Does it say what was **not** checked?
2. Are the checks green?
3. Did it touch files it had no reason to touch?
4. Did it delete or loosen a test? Ask why. See rule F4.
5. For screens: ask for a screenshot at iPhone size.
6. For questions: solve three yourself before looking at the answers.
7. Merge, wait for the site to update, try it on a phone.

Not right? Comment on the pull request: "`@claude` the timer pauses when the tab closes. See docs/03, Hall."

## The first five minutes

Ask Claude to do **issue 1 only**. If that works from start to finish, the pipeline works, and everything after it is routine.
