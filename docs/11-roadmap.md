# 11. What to build, in order

Each milestone ends with something she can use. **Stop after any of them and it is still worth having.**

Claude can write the code for most of these issues in minutes. The slow parts are your review, the question checks, and testing on her phone. The dates allow for that.

| Milestone | Ready by | She can |
|---|---|---|
| 1. It installs | 30 Dec | Open an offline app from her Home Screen and answer 40 questions |
| 2. It remembers | 8 Jan | Do a proper daily session, with reviews and backup |
| 3. The Hall | 22 Jan | Sit Mock 1 on the 23rd |
| 4. It is fun | 5 Feb | Play the first six games |
| 5. All content | 14 Feb | Practise every topic |
| Freeze | 1 Mar | Only fixes from here (rule A8) |
| 6. After JAMB | After her exam | Study any PDF with her own AI key |

## Milestone 1: it installs

**1. Project skeleton.** Vite, Preact, TypeScript, tests, one page.
Done when: tests and type check run on every pull request, and the page is live on GitHub Pages.

**2. Installable and offline.** Icon, full screen, saved files, picture guide for installing.
Done when: on a real iPhone, installed, airplane mode, app fully closed, it still opens. **If this fails, stop and fix it. Everything rests on it.**

**3. Content checker.** The automatic checks in [09](09-content-quality.md).
Also: a command that prints questions without answers, for the blind check.
Done when: the 40 samples pass, and a deliberately broken copy of each rule fails.

**4. Question screen and the split.** As in [04](04-design.md), with subscripts and phonetic symbols. The samples are marked `draft`, so blind-check them and change them to `checked` first.
Done when: all 40 samples can be answered, on the smallest supported iPhone and at the largest text size.

## Milestone 2: it remembers

**5. Saving attempts.** Append-only list, saved at once.
Done when: force-quitting right after an answer loses nothing.

**6. Review ladder.** Everything in [06](06-scheduler-and-scoring.md).
Done when: every test listed there exists and passes.

**7. Session builder and Today screen.** Warm-up, topic, mix, clear end.
Done when: a session can be left halfway and resumed.

**8. Backup and restore.**
Done when: the delete, reinstall, restore cycle works on a real iPhone.

**9. First run and settings.** Exam date, study days, if-then plan, first look around, text size, sound, humour.
Done when: she gets from the link to her first question without your help. **Watch her do it. Say nothing.**

## Milestone 3: the Hall

**10. Mock engine.** Blueprint of 60, 40, 40, 40, number grid, timer, keys, calculator, submit and confirm.
Done when: a full mock can be done on a computer using only the keyboard, and closing the tab does not pause or lose it.

**11. Results and "Copy result".**
Done when: a mock done on a computer can be pasted into the phone, once only, even if pasted twice.

**12. Mock 1 questions.** 180, all approved by a person.
Done when: the split matches the English table in [01](01-exam-facts.md).

## Milestone 4: it is fun

**13. The cast.** Art, lines, when each appears.
**14. Her Peep, and the six palettes.**
**15. Village People.**
**16. Which Formula?**
**17. Case File,** with three cases.
**18. Stress Test.**
**19. Put It in Order.**
**20. Two Doors.**
Each game is done when it passes "Every game must" in [05](05-games-and-questions.md).

## Milestone 5: all content

**21 to 24. Practice questions,** one issue per topic group, following the "order of study" in each subject plan.
**25. Topic pages.** One screen each: the idea, the formula or list, the usual trap.
**26. Novel questions,** once someone has read the book.
**27 onwards. One mock per issue.**

Content can start in week one, beside the code. It does not have to wait.

## Milestone 6: after JAMB

The four steps at the end of [13](13-ai-after-jamb.md), one issue each. **Do not start before her exam is over.** Milestones 1 to 5 need all the time there is.

## Later, only if she asks

Label It, Slider Lab, Balance It, Cross Check, audio pack, extra looks. After her exam, other subjects and other students.

## If time runs out

Milestones 1 to 3 with good questions beat everything else in this folder. Cut games before content, and content before checks.
