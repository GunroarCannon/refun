# Re:Fun

Written `Re:Fun` on screen, and `refun` in folder, repository and file names.

An offline web app that helps one student prepare for the UTME (JAMB) on an iPhone. The exam starts 15 March 2027.

**State: milestones 1 to 5 are built, plus rivals and the Lab (23 December 2026). 491 practice questions are blind-checked; none is approved by a person yet. Not yet checked on a real iPhone. Mocks need 180 approved questions each before the Hall can run one. Hosted on Vercel from `main` at https://refun-app.vercel.app.** Update this line when that changes.

Commands: `npm test` (rules), `npm run typecheck`, `npm run content:check`, `npm run build`, `npx playwright test` (screens in WebKit at iPhone size, screenshots in `screenshots/`), `npm run content:blind -- <file>` (questions without answers, for the blind check).

## Read first

1. `RULES.txt`, always. It wins over every other file.
2. The issue you were given.
3. The document that covers it:

| Working on | Read |
|---|---|
| Any screen | `docs/03-product.md`, `docs/04-design.md` |
| Games | `docs/05-games-and-questions.md` |
| Reviews, scoring, sessions | `docs/06-scheduler-and-scoring.md` |
| Offline, storage, releases | `docs/07-iphone-and-tech.md` |
| Questions | `docs/08-content-format.md`, `docs/09-content-quality.md`, `docs/subjects/` |
| Exam facts | `docs/01-exam-facts.md` |
| AI and PDFs, only after her exam | `docs/13-ai-after-jamb.md` |

For any new learning feature, use the skill in `.claude/skills/learning-app-design/`.

## Always

- Do one issue. Do not start the next.
- Keep her progress safe. Any storage change needs an upgrade path and a test.
- No emojis, anywhere. No personal details about the learner, anywhere.
- No copied JAMB questions, textbook text or novel text.
- Do not weaken or delete a test to get a green build.
- Store the correct answer as an option id, never a letter.
- `core/` stays free of screen code and of direct calls to the clock. Pass the date in.
- British spelling in everything she reads.

## Before saying it is done

Run the tests, the type check and the content check, and look at the result at 375 px wide. In the pull request, say what was checked, what was not, and "not checked on iPhone" if that is true.

## If something is unclear

Follow the documents. If they do not answer it, choose the simplest option that keeps the rules, and say so in the pull request. Ask only if it affects her progress, her privacy, cost, or the web address.
