# 06. Reviews, sessions and progress

These rules are exact on purpose, so they can be coded and tested without guessing.

## Words used here

- **Skill**: one small thing she can do, such as "use v² = u² + 2as". Several questions share a skill.
- **Attempt**: one answer to one question.
- **Step**: how far a skill has climbed the review ladder, from 0 to 4.
- **Days left**: whole days until her exam date.

## The review ladder

We schedule **skills**, not questions. When a skill is due, she gets a different question on it where one exists. Otherwise she would learn "the answer is 25" instead of the method.

| Step | Next review after |
|---|---|
| 0 | 1 day |
| 1 | 3 days |
| 2 | 7 days |
| 3 | 14 days |
| 4 | 28 days |

After each first answer to a due or new skill:

| Answer | "Sure" | "Not sure" |
|---|---|---|
| Right | Up one step | Stay on this step |
| Wrong | Back to 0, **front of the queue** | Back to 0 |

- A skill never seen before starts at step 0. A right, sure first answer moves it to step 1.
- If she was not asked how sure she is, treat it as "sure".
- A wrong answer also comes back once at the end of the same session. That retry never changes the step.
- Several answers to one skill on the same day: only the first counts.

### Squeezing towards the exam

```
gap  = ladder gap for the step
cap  = max(1, round(daysLeft * 0.2))
due  = today + min(gap, cap)
if due is on or after exam day, do not schedule it
```

| Days left | Longest gap allowed |
|---|---|
| 82 | 16 days |
| 40 | 8 days |
| 20 | 4 days |
| 7 | 1 day |

The 20% figure is our choice, taken from the lower end of what worked for short waits in the Cepeda study ([02](02-learning-science.md)).

### Too many reviews

At most 40 reviews a day. If more are due, take them in this order:

1. sure and wrong
2. other wrong answers
3. longest overdue
4. topics worth more on the exam (only English has published weights)

The rest move to tomorrow quietly. Never show "You have 214 overdue".

## What a session is

About 20 minutes, and always finishable. Three parts:

1. **Warm-up**, 5 due reviews with the options hidden first.
2. **Today's topic**, 8 to 12 questions. New calculation types start with a worked example.
3. **Mix**, 5 questions from older topics, shuffled across subjects.

Then an end screen and a clear stop. "Another one" is there, but smaller than "Done".

Choosing today's topic: the study plan suggests one ([10](10-study-plan.md)), and she can pick any other. A topic is never locked.

### Fading worked examples

| Her last answers on this calculation type | She gets |
|---|---|
| None yet | Full worked example, then a half-finished one |
| 1 right in a row | The question, with the first step available as a hint |
| 2 right in a row | The question alone |
| 2 wrong in a row | Back one level |

## Topic status

Four words, no percentages:

| Status | Rule |
|---|---|
| Not started | No attempts |
| Shaky | Fewer than 6 of her last 10 answers right, or fewer than 10 answers so far |
| Getting there | 6 or 7 of the last 10 right, or 8 or more that all came from fewer than 3 different days |
| Solid | 8 or more of the last 10 right, from at least 3 different days |

Only first attempts count, never the same-session retry. "Solid" can slip back. When it does, the app says "worth a revisit" and not "you lost it".

## Mock results

Show, in this order:

1. Right answers per subject, such as "Physics 27 of 40".
2. Change from her last mock.
3. The three topics that cost the most marks, each with a button to practise it.
4. Time: questions never reached, and answers changed from right to wrong.

Below that, in smaller text: "If every question counted equally, this paper would be 268 of 400. JAMB does not publish its real formula, so treat this as a rough guide."

```
subject = right / total * 100
paper   = sum of the four subjects
```

Never show this number for an unfinished or untimed mock.

## Tests that must always pass

- Sure and wrong on step 3 goes to step 0, due tomorrow, at the front of the queue.
- Not sure and right on step 2 stays on step 2.
- With 20 days left, no gap is longer than 4 days.
- Nothing is ever due on or after exam day.
- Answering the same skill five times in a day moves it one step at most.
- 60 due reviews: 40 are served, 20 move to tomorrow, none is lost.
- Changing the exam date recalculates due dates and deletes nothing.
- A phone clock moved backwards never deletes or duplicates an attempt.
- Midnight uses the phone's local time.
