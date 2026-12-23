# 07. Getting it on an iPhone, and how it is built

## The answer to the main problem

You do not need a Mac or a paid Apple account. iPhones can install a website as an app:

1. Open the link in Safari.
2. Tap Share.
3. Tap **Add to Home Screen**, then **Add**.

It gets its own icon, opens full screen without Safari's bars, and works with no internet. From iOS 26, sites added this way open as apps by default. ([firt.dev](https://firt.dev/notes/pwa-ios/))

You build it on your Windows PC. GitHub hosts it for free. She gets updates by opening it.

## What an iPhone web app can and cannot do

| Thing | Works? | What we do |
|---|---|---|
| Offline use | Yes | Everything is saved at first open |
| Saving progress | Yes | Stored on the phone, with extra care below |
| Sound | Yes, after a tap | Some people report sound problems on iOS 26, so test on her phone |
| Reading words aloud | Yes, using the phone's voices | Test quality before relying on it for oral English |
| Full screen icon | Yes | |
| Install pop-up | **No** | We show our own picture guide |
| Vibration | **No** | Use movement and sound |
| Reminders without a server | Not reliably | Use the iPhone's own Reminders app |
| Updating in the background | **No** | Updates arrive when she opens it online |

## Four iPhone traps

1. **Safari and the installed app do not share storage.** Progress made in the Safari tab is missing in the app. So we install first and study after.
2. **Storage belongs to the web address.** Changing the address, even the repository name, starts her from zero. Your other GitHub Pages sites share the same storage area, so name the database `refun`.
3. **Deleting the icon can delete her progress.** Backups matter.
4. **Low storage can cause trouble.** Ask the phone to keep our data with `navigator.storage.persist()`. It may say no, so show a clear message if a save ever fails.

## Protecting her progress (rule A4)

- Save each answer the moment it is given, not at the end of a session.
- Keep a list of attempts that is only ever added to. Everything else can be worked out again from it.
- **Backup:** once a week, after the Friday session, offer "Save a backup". It opens the share sheet with one small file, which she can put in Files or send to herself.
- **Restore:** pick the file. It merges with what is there and never overwrites. Duplicates are ignored by attempt id.
- Each change to the storage layout comes with a tested upgrade from the previous version.
- Test the full cycle on her real phone in week one: study, back up, delete the app, reinstall, restore.

## Built with

| Part | Choice | Why |
|---|---|---|
| Build tool | Vite | Standard, fast |
| Screens | Preact and TypeScript | Tiny, and type checks catch mistakes |
| Storage | IndexedDB, through Dexie | Built for this |
| Offline | vite-plugin-pwa | Handles the fiddly parts |
| Tests | Vitest for rules, Playwright for screens | Playwright can run WebKit, the engine Safari uses. It is **not** a real iPhone |
| Hosting | GitHub Pages | Free |

All are free and open source. Versions seen on 23 December 2026: Vite 8.4.5, Preact 11.3.0, Dexie 4.4.7, vite-plugin-pwa 2.0.0. Confirm they work together before starting, and pin them.

No state library, no CSS framework, no chart library, no analytics.

## Size

| | Limit |
|---|---|
| First load, everything needed offline, without mocks | 3 MB |
| App code, compressed | 150 KB |
| Each mock, downloaded when first opened on wifi | 200 KB |
| Audio clips, optional pack | 2 MB |

The app shows "Ready to use offline" only after every file is really saved.

## Updates

- A new version downloads quietly and starts the next time she opens the app. **Never in the middle of a session or a mock.**
- Settings shows the version, so you can ask her for it.
- Keep the last working version tagged, so a bad release can be undone in minutes.

## Folder layout

```
src/
  app/        screens
  game/       one folder per game
  ui/         buttons, the split, the cast
  core/       scheduler, scoring, session builder. No screen code here
  data/       storage, backup, upgrades
content/      questions, see docs/08
tools/        content checker
tests/
```

`core/` takes plain data and today's date and returns plain data. That makes every rule in [06](06-scheduler-and-scoring.md) easy to test.

## Privacy

Nothing leaves the phone unless she taps Share, or uses the AI mode in [13](13-ai-after-jamb.md) after her exam. No tracking, no third-party fonts or scripts loaded from other sites. Hosting means GitHub can see that some phone opened the page, as with any website.

## Phone test, before every release

Do this on her phone or the same model, on the installed app:

- [ ] Opens in airplane mode after being fully closed
- [ ] A finished question is still there after force-quitting straight away
- [ ] Nothing hides behind the notch or the home bar
- [ ] Locking the phone during a mock keeps the timer honest
- [ ] Sound off, large text, dark mode, Reduce Motion
- [ ] /ʃ θ ŋ ʊ/, H₂SO₄ and Cu²⁺ all look right
- [ ] Updating from the last version keeps all progress
- [ ] Backup and restore

## Testing without a Mac

Most bugs show up in Playwright's WebKit or in a desktop browser. For the rest, use the phone itself, plus a hidden "Show details" page in Settings with the version, storage used and last error. It copies as text, so she can send it to you.
