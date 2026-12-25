# 00. Decisions and open questions

To change a decision, edit this file in its own pull request and say why (rule F8).

## Decided

| # | Decision | Why | What would change it |
|---|---|---|---|
| 1 | A web app added to the iPhone Home Screen | No Mac, no App Store, no 99 dollars | Nothing in this project |
| 2 | Not Godot, even though crackd is | A Godot web export is a big download with weaker text, zoom and VoiceOver support. This app is mostly text. We borrow crackd's look, not its engine | A game we truly cannot build with normal web tools |
| 3 | Vite, Preact and TypeScript | Small download, and very well known, so Claude on GitHub can work on it safely | A serious iPhone bug with no workaround |
| 4 | No server, no accounts. Everything stays on her phone | Free, private, works offline | Never for v1 |
| 5 | Public GitHub repository, hosted on GitHub Pages | Free, and Pages on a free account needs a public repository. Nothing private goes in it (rule A6) | You want it private: use Cloudflare Pages, but choose **before** she installs |
| 6 | The web address is chosen once and never changed | Her progress is tied to the address. A new address starts empty | Only with a backup and restore |
| 7 | All questions are original | We could not confirm that JAMB past questions may be republished | Written permission |
| 8 | Practice and mock questions are separate banks | Otherwise a rising mock score may only mean she remembers the question | Never |
| 9 | A simple review ladder, not an FSRS library | Twelve weeks is too short to tune anything, and a simple rule is easy to test | She keeps using it after the exam |
| 10 | No "predicted JAMB score" | JAMB does not publish its scaling formula | JAMB publishes it |
| 11 | Reminders use the phone's own Reminders app | Web push needs a server | We ever add a server |
| 12 | Follow the current IBASS syllabus, not the July 2025 PDFs | Three of the four subjects changed | A newer file appears |
| 13 | Cast: the Open Peeps art already prepared for smartpants. Her own Peep: the `@dicebear/open-peeps` package | 24 busts, 168 KB in total, art is CC0. The package has 48 head styles and separate skin, hair and clothes colours | We need a pose or outfit that is missing |
| 14 | The app is called **Re:Fun**, written `refun` in addresses and file names | The owner chose it | Before the repository is created. The name is part of the web address (decision 6) |
| 15 | Mostly crackd in look, bouncy with soft sounds, winding road for topics | Your answers, 23 December | You change your mind |
| 16 | One colour per subject, with six ready-made palettes | Your answer. Ready-made ones stay readable | |
| 17 | Characters: Open Peeps and her own Peep. No statues, no crackd mascots | Your answer | |
| 18 | Dry voice, a little Nigerian. A light story thread | Your answer | |
| 19 | The Friday boss is **Village People** | Your answer | She or the family dislikes it. The name is in `content/cast.json` |
| 20 | Icon: a bold "Re:" on yellow | Your answer | |
| 21 | AI study from PDFs, after JAMB, with her own key | Your idea. See [13](13-ai-after-jamb.md) | |

## Choices made while building (23 December 2026)

Each is the simplest option that keeps the rules. Change any of them here.

| # | Choice | Why |
|---|---|---|
| 22 | Milestones 1 to 5 came as one pull request, one commit per issue, not one pull request per issue (rule F3) | The owner asked for all of it at once |
| 23 | Until the smartpants busts are copied into the app, the cast is drawn with the same `@dicebear/open-peeps` package as her Peep, with looks set in `content/cast.json` | The busts are not in this repository |
| 24 | A wrong answer to a skill that is not due yet still sends it back to step 0. A right one changes nothing | docs/06 only covers due or new skills, and rule B3 says what she misses comes back |
| 25 | English on its own in the Hall is 60 questions in 39 minutes, the same pace as 40 in 26 | docs/03 gives 26 minutes for one subject, which fits 40 questions |
| 26 | The Hall has a "practice run" of 20 practice questions in 15 minutes, labelled as not a mock | She can learn the keys before Mock 1 exists (rule B8). No mock question is used |
| 27 | The 40 samples moved to `content/practice/`, one file per topic, with their ids unchanged | docs/08's folder layout |

| 28 | Hosted on Vercel, from `main`, at the site root: https://refun-app.vercel.app. The GitHub Pages copy only runs by hand | The owner asked for Vercel. Pick one address for her and never change it, because progress is tied to the address |
| 29 | Rivals: three made-up students (in `content/cast.json`) who get a little smarter every week, with a Duel game | The owner asked for them. Principle: a reason to keep going (rule B, spacing works only if she comes back). Cost: one screen and a game. We will know it helped if days studied per week rise. Rule C2 updated |
| 30 | The Lab: eight simulations (projectiles, gas laws, waves, cell and lamp, pendulum, converging lens, half-life, pH), predict first, then slide | The owner asked for simulations now. Slider Lab was planned for later. All drawn in SVG here, so they work offline and add no download |
| 31 | Sounds are made on the phone with Web Audio, and oral English questions can be heard with the phone's own voice after answering | No audio files to download. The phone's voice is only a helper: the answer comes from checked content |
| 32 | Her Peep offers 35 head styles, not all 48 | Hats, grey styles and the one-sided ones looked odd at phone size |
| 33 | An About page under Settings explains the psychology behind each part, with sources | The owner asked for it |
| 34 | An open placebo: a 20-second ready ritual before the first session of the day, and an optional worry page before mocks. Both say what they are, and the ritual can be turned off | The owner asked for a placebo. Evidence (open-label placebo, nerves as energy, writing worries down) is from other settings, and the About page says so. It never fakes a score or progress |
| 35 | Progress can move to a new address or phone with a backup file or a compressed transfer code, offered on the first screen | Storage belongs to the address (docs/07, trap 2). The owner asked for a way to keep the same save |
| 36 | Mocks use blind-checked questions without waiting for a person's approval. Two original 180-question papers, plus a mixed paper drawn from practice. All mock files are saved for offline at first open | The owner asked for full mocks now. The novel's 10 questions are replaced by 10 grammar questions until someone who has read the book writes them |
| 37 | The app no longer blocks a browser tab. A computer goes straight in; an iPhone in Safari sees the Home Screen guide with "Use it here in Safari for now" | The owner could not get past the guide on a laptop. A transfer code now moves progress to the installed app |
| 38 | The Hall sets its own light colours, so dark mode cannot turn its text pale | The owner found mock text hard to read |
| 39 | First run: a welcome screen on a wavy blob with round subject stickers and the cast, wavy step headers with a back button, a big day-count bubble and round day bubbles | The owner found the intro bland, then too blocky |
| 40 | The backup file is version 2: raw lists plus a documented, read-only `derived` section, time per answer, and a CSV of answers (docs/export-format.md) | The owner asked for an export a developer can use |
| 41 | Sessions of 8 or more questions show an encouragement panel at 25% and 60%, between questions. Not in timed mocks, which stay like the real exam | The owner asked for it |
| 42 | Audio and speech wake on the first touch; Hear the words prefers a voice stored on the phone and says plainly when there is none | Sounds started late on the owner's Android phone |
| 43 | The 25% and 60% cheers are a step in the question flow, with the progress bar and a Next question button, not a popup | The owner asked for it |
| 44 | Teach Kiki: she explains a topic by talking or typing, and a made-up student answers a 5-question quiz by matching her words only (src/core/teach.ts). No language model, so it is free, offline and the same every time. Its score is her score; it does not count as her own answers. Talking uses the browser's speech typing, which usually needs internet, so typing is always offered | The owner asked for a learning-by-teaching mode without LLM usage |
| 45 | No regular expression look-behind in app code (tools/check-bundle.mjs fails CI on it), and index.html carries a plain-script "could not start" page with a fresh-copy button that clears the cached copy but never the progress | A look-behind in Teach Kiki stopped the whole app loading on iPhones before iOS 16.4 |
| 46 | The app runs on Safari 12 (iPhone 6, iOS 12): @vitejs/plugin-legacy builds a transpiled copy with the missing built-ins, which older Safari starts; touch events stand in for pointer events; files are read with FileReader; tools/old-safari-css.mjs writes spacing for browsers without flex gap. tools/check-bundle.mjs and tests/screens/old-iphone.spec.ts keep it so. Some newer looks (colour mixes) are plainer there, and talking to Kiki is not available | The owner studies on an iPhone 6 |
| 47 | A new version takes over as soon as it has downloaded (service worker skipWaiting); the open page is not reloaded, so it shows on the next open. Replaces the wait-for-a-tap of docs/07 | An iPhone kept loading and a stuck copy could never be replaced without the app running |
| 48 | Startup never waits forever: if the saved progress does not open within 12 seconds, or fails, the app shows "Re:Fun is having trouble starting" with Try again and Load a fresh copy, and the reason | The owner's iPhone kept loading with no message |
| 49 | The older-Safari copy is cached as it is used, not saved ahead, which halves the first download (1.6 MB) so a new version finishes downloading on slow data | An iPhone kept loading; a large first download may never finish on mobile data |

## Questions only you can answer

Work can start without these. The "until then" column is what the plan assumes.

| Question | Until then | Matters by |
|---|---|---|
| **Is she registered?** Registration is reported to close 17 January | Not registered | **Now** |
| Is her fourth subject set really English, Biology, Chemistry, Physics? | Yes, from the PDFs you sent | Now |
| What is her exam date? | 15 March, the earliest | When the slip is out |
| Did she choose the official mock on 20 February? | No. We run our own that day | February |
| Which iPhone, and which iOS version? | iOS 16.4 or newer | First test |
| Can she use a computer with a keyboard once a week? | Yes, somewhere | 23 January |
| How much time does she have on a school day? | Two sessions, about 90 minutes in total | Week 1 |
| How old is she? The AI services in [13](13-ai-after-jamb.md) are for adults | Under 18 | After the exam |
| Which course and university, and what score do they ask for? | Unknown. No target shown | Week 1 |
| Does she have *Wounds to Wings* yet? | No | Week 2 |
| Does she want this app? What does she hate about studying? | Ask her before building past milestone 2 | Early January |

The last one is not a formality. Ten minutes watching her use the first version will teach us more than any document here.
