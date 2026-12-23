---
name: learning-app-design
description: Design or review anything that teaches, such as lessons, quizzes, games, review schedules, feedback, progress screens, exam practice and study plans. Use before building a learning feature, writing practice questions, adding points or rewards, or judging whether a study app really helps. Covers learning psychology, motivation, question writing, exam practice, accessibility and weak-evidence traps.
---

# Learning app design

Build for what the learner can do next month without the app, not for time spent in it.

## Start here

Answer these before proposing anything:

1. **Who** is learning, and what can they already do?
2. **What** must they be able to do, where, and by when? For an exam, get the real format.
3. **What goes wrong now?** Forgetting, never understood, picks the wrong method, too slow, does not start, anxious. Each needs a different feature.

If the project has its own rules or evidence notes, read them first. They win over this file.

## Check the evidence

- Search for research when a decision depends on it. Prefer meta-analyses and controlled studies. Use whatever scholarly search is available.
- Open the source before quoting a number. Say what you read: full paper, abstract or neither.
- Ask of every study: was there a comparison group? Was the final test different from the practice? Who dropped out? Who paid?
- Say when evidence is thin, mixed, or from a very different group.
- Never invent a citation or an effect size.

## Match the problem to the tool

| Problem | Use | Watch out for |
|---|---|---|
| Forgets | Recall practice, spaced over days | Rereading feels better and works worse |
| Never understood | Worked example, then a half-finished one, then alone | Examples slow down people who already know it |
| Picks the wrong method | Mixed practice of similar problem types | Mixing brand-new vocabulary can hurt |
| Holds a wrong idea | Ask for confidence, then explain the exact mistake | Telling them the right answer only |
| Too slow | Timed practice, after accuracy | Timing too early teaches guessing |
| Freezes in the exam | Rehearse the real conditions often | Surprises on the day |
| Does not start | A tiny first step, tied to a daily cue | Guilt |
| Stops coming back | Choice, visible progress, a person who cares | Rewards that replace the reason |

## Rules for screens

- One job per screen. Remove whatever does not help with that job.
- Words next to the picture they describe.
- Ask before telling.
- Explain why the right answer is right and why **their** answer is wrong, in under 50 words.
- Never rely on colour alone. Large text, screen readers and reduced motion must work.
- Jokes, story and decoration sit around the learning, never inside the question.

## Motivation without tricks

Support three needs: **choice** (they can change the plan), **competence** (they can see what they can now do), **connection** (someone is on their side).

Do not use streaks that punish a missed day, lives, paid retries, fake urgency, shaming, surprise rewards designed to create a habit, or public rankings by default. If a feature works mainly by making people feel bad for leaving, drop it.

## Writing questions

- One skill per question. One answer that can be defended.
- Each wrong option comes from a real mistake you can name.
- Do not give the answer away by length, grammar or tone.
- Recompute every calculation in code. Have someone solve it blind.
- Keep test questions apart from practice questions, or scores only show memory.

## Showing progress

- Show what they can do now, and how sure we are.
- Do not predict exam results without a tested model.
- Time spent and points are not learning. Look at delayed recall and unseen questions.

## Exam preparation

Work backwards from the date. Cover everything once with reviews already running, then weak spots and full practice papers, then a light final week. Shorten review gaps as the exam nears. Review every practice paper by **cause** of error, not only by topic.

## Before any code, give this

```
Problem:    what goes wrong now, and how we know
Principle:  the idea it uses, with a source and how strong it is
Trade-off:  what it costs, and who it could hurt
Design:     exact rules for what the learner sees and does
Proof:      what result would show that it helped, and what would show it did not
Smallest version: what we can test with one learner this week
```

If "Proof" is empty, do not build it yet.

## Be careful with people

- Collect as little as possible, above all from anyone under 18.
- An app does not treat anxiety or depression. Point to a real person.
- Watch one real learner use it before adding the next feature. It beats another round of opinion.
