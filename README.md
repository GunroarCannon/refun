# Re:Fun

A plan for an iPhone study app for JAMB (UTME) 2027: Use of English, Biology, Chemistry and Physics. No Mac, no App Store, no fees.

**The plan, and the app.** The code for milestones 1 to 5 is in `src/`. It has not yet been checked on a real iPhone.

## Do these first

1. **Check that she is registered.** Registration is reported to close on **17 January 2027**, and the exam to start on **15 March**. ([details](docs/01-exam-facts.md))
2. **Start her on the study plan now**, on paper. She should not wait for the app. ([plan](docs/10-study-plan.md))
3. **Use the new syllabuses.** The PDFs you had are from July 2025. JAMB's current ones are in `sources/`.
4. **Ask her what she wants** from an app, before much gets built.

## Put it on an iPhone

1. Open **https://refun-app.vercel.app** in **Safari** (not Chrome), with data on.
2. Tap **Share** (the square with an arrow, at the bottom of the screen).
3. Scroll down, tap **Add to Home Screen**, then **Add**.
4. Close Safari and open **Re:Fun** from the Home Screen. Study only from the icon: progress made in the Safari tab does not carry over.

Hosting: import this repository into Vercel (Add New, Project, pick `refun`). Framework preset Vite, build command `npm run build`, output directory `dist`, install command `npm ci`. `vercel.json` already says all of this. Every push to `main` then updates the site.

Do not change the address later: her progress is tied to it. If it ever has to change, move her progress with a backup file or a transfer code: Settings, Keep your progress safe, then on the new copy's first screen, Bring my progress. If you ever also use GitHub Pages, that is a different address with its own, separate progress.

## What is in here

| File | What it answers |
|---|---|
| [RULES.txt](RULES.txt) | The rules everything follows |
| [00 Decisions](docs/00-decisions.md) | What is settled, and what only you can answer |
| [01 Exam facts](docs/01-exam-facts.md) | Dates, format, what changed, how sure we are |
| [02 Learning science](docs/02-learning-science.md) | The psychology, and what your research papers really show |
| [03 Product](docs/03-product.md) | What the app does, screen by screen |
| [04 Design](docs/04-design.md) | crackd meets smartpants, palettes, cast, her own Peep, jokes |
| [05 Games and questions](docs/05-games-and-questions.md) | Ten games, and what each trains |
| [06 Scheduler and scoring](docs/06-scheduler-and-scoring.md) | When questions come back, what "solid" means |
| [07 iPhone and tech](docs/07-iphone-and-tech.md) | How it gets on an iPhone, and how it is built |
| [08 Content format](docs/08-content-format.md) | How questions are stored |
| [09 Content quality](docs/09-content-quality.md) | How we stop wrong answers reaching her |
| [10 Study plan](docs/10-study-plan.md) | Week by week to exam day |
| [11 Roadmap](docs/11-roadmap.md) | What to build, in order |
| [12 Claude on GitHub](docs/12-claude-on-github.md) | Setup, and what to type |
| [13 AI after JAMB](docs/13-ai-after-jamb.md) | Studying any PDF with her own Groq or OpenRouter key |
| [English](docs/subjects/english.md), [Biology](docs/subjects/biology.md), [Chemistry](docs/subjects/chemistry.md), [Physics](docs/subjects/physics.md) | Every syllabus topic: must-knows, traps, activities |
| `content/practice/` | Practice questions, one file per topic. The first 40 are blind-checked |
| `content/games/` | Content for the games |
| `content/checks/` | Records of blind checks |
| `.claude/skills/learning-app-design/` | A skill for designing anything that teaches |

## In short

- **What:** a website that installs on her Home Screen and works offline.
- **How it teaches:** question first, explain every mistake, bring it back days later, and a full mock most Saturdays.
- **How it feels:** an exercise book that someone funny has drawn in. Each character is a common exam mistake.
- **What it never does:** punish a missed day, promise a score, or show an unchecked question.

People drawings: [Open Peeps](https://www.openpeeps.com) by Pablo Stanley, CC0.

## Export format

The backup file, transfer code and CSV are documented in [docs/export-format.md](docs/export-format.md).
