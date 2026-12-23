# Re:Fun export format

Settings, then **Keep your progress safe**, offers three things:

| Button | File | What it is for |
|---|---|---|
| Save a backup file | `refun-YYYY-MM-DD.refun-backup.json` | Moving progress to another phone or web address, and for developers. Pretty-printed JSON. |
| Share a transfer code | text starting `REFUN1:` | The same raw lists, gzipped and base64 encoded, for pasting through a chat app. No `derived` section. |
| Save answers as a spreadsheet (CSV) | `refun-answers-YYYY-MM-DD.csv` | One row per answer, for Excel, Sheets or a script. |

Restoring a backup file or a transfer code **merges**: anything already on the phone is kept, and items are matched by `id`, so restoring twice adds nothing. A restore reads only the raw lists below. It never reads `derived`.

Nothing in the export names the learner. It holds what she answered, her settings and the Peep she drew.

## Backup file, version 2

```jsonc
{
  "format": "refun-backup",        // always this
  "version": 2,                    // 1 = older files without sessions or derived; still restorable
  "schema": "https://github.com/GunroarCannon/refun/blob/main/docs/export-format.md",
  "appVersion": "0.3.0",           // package.json version of the app that made the file
  "contentVersion": "523q-1a2b3c4d", // question count and a fingerprint of the question bank
  "exportedAt": 1798048690719,     // milliseconds since 1970 (UTC)
  "exportedAtIso": "2026-12-23T18:30:00.000Z",

  // Raw lists: these are what a restore uses.
  "attempts": [Attempt],
  "kv": [{ "key": "settings", "value": Settings }, ...],
  "mocks": [MockState],
  "sessions": [SavedSession],
  "reports": [Report],
  "imports": [ImportRecord],

  // Worked out when the file was made. Read-only.
  "derived": Derived
}
```

### Attempt (one answer)

Attempts are append-only. The review schedule, topic status and every score are recomputed from them.

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Unique. For mock answers it is `<mockRunId>:<questionId>`, so a pasted result counts once. |
| `questionId` | string | Matches `id` in `content/practice/**`, `content/mock/*.json` or `content/games/which-formula.json`. |
| `skill` | string | The narrow skill the question trains. The review ladder runs per skill. |
| `topic` | string | Syllabus topic code, such as `P25` or `E7`, from `content/topics.json`. |
| `subject` | `english` \| `biology` \| `chemistry` \| `physics` | |
| `chosen` | string \| null | The option id picked (`o1` to `o4`), never a letter. Option order is shuffled on screen. |
| `correct` | boolean | |
| `sure` | true \| false \| null | Her answer to "Sure or not sure?". `null` means not asked, treated as sure. |
| `at` | number | Milliseconds since 1970 when it was saved. Used only for ordering. |
| `day` | `YYYY-MM-DD` | The phone's local day. Every schedule rule uses this, never `at`. |
| `kind` | `first` \| `retry` | `retry` is the second go at a question missed earlier in the same session. Retries do not move the schedule. |
| `source` | `session` \| `lookaround` \| `mock` \| `hall-practice` \| `game` \| `import` | Where it was answered. `import` = a mock done on another device and pasted in. |
| `sessionId` | string? | The session, or `duel-<rivalId>-<duelId>` for a rival duel. |
| `mockId` | string? | The mock run it belongs to. |
| `ms` | number? | Milliseconds from seeing the options to picking one. Missing for answers saved before version 0.3.0 and for mocks. |

### kv

Small key-value pairs. The useful ones:

| Key | Value |
|---|---|
| `settings` | `examDay`, `studyDays` (0 = Monday), `ifThen` (her study cue), `textSize`, `theme`, `sound`, `humour`, `palette`, `peep` (her drawing), `firstRunDone`, `lookAroundDone`, `ritual` |
| `lastBackup` | When she last saved a backup (ms) |
| `ritualDay` | The last day the ready ritual showed |
| `useInBrowser` | She chose to use it in the browser tab rather than from the Home Screen |

### MockState (one sitting in the Hall)

`id`, `mockId` (`mock-01`, `mock-02`, `bank` for a mixed paper from practice, `practice-run`), `kind` (`full`, `half`, `subject`, `keys`), `label`, `questionIds` (in the order shown), `answers` (questionId to optionId), `history` (every option picked per question, to spot right answers changed to wrong), `visited`, `current`, `startedAt`, `durationMs`, `untimed`, `submittedAt`, `status` (`running` or `submitted`), `importedFrom`.

### SavedSession

`id`, `day`, `topic`, `kind` (`session`, `lookaround`, `village-people`), `items` (each `questionId`, `part`, `recallFirst`, `askSure`), `position`, `status`, `startedAt`, `updatedAt`, `cheers` (encouragement panels already shown).

### Report and ImportRecord

A **report** is her "This looks wrong" on a question: `id`, `questionId`, `chosen`, `at`. An **import record** is the id of a mock result pasted in, so it counts once.

## Derived

Everything here is recomputed from the raw lists by the same code the app uses (`src/data/export.ts`).

| Field | Meaning |
|---|---|
| `today`, `examDay`, `daysToExam` | |
| `streak` | `daysStudied`, `current` (counting back from today or yesterday), `longest`, `firstDay`, `lastDay` |
| `totals` | `answers`, `firstTries`, `retries`, `right`, `sureAndWrong` (the most useful mistakes to review), `medianTimeMs` |
| `bySubject[]` | `subject`, `answered` (first tries), `right`, `accuracy` (0 to 1) |
| `topics[]` | `code`, `subject`, `title`, `status`: `not-started`, `shaky`, `getting-there` or `solid`, as on the Topics screen |
| `schedule[]` | Per skill: `step` on the review ladder (gaps of 1, 3, 7, 14 and 28 days), `due` day (null when the next date would fall on or after exam day), `front` (sure and wrong: goes first), `lastWrong`, `lastDay` |
| `mocks[]` | Per submitted mock: `bySubject` (`right` of `total`), `costlyTopics`, `notReached`, `rightChangedToWrong`, `minutesUsed`, `paperEstimateOutOf400` (only for a finished, timed full paper; an equal-weight estimate, not JAMB's scaling) |
| `rivals[]` | The three made-up rivals: `level`, `accuracy` per subject for today, `duels` played against each |
| `settings` | Settings with defaults filled in |

## CSV

One row per answer, oldest first. Columns: `id, at, day, subject, topic, topicTitle, skill, questionId, chosen, chosenText, answer, answerText, correct, sure, timeMs, kind, source, sessionId, mockId`. Text with commas, quotes or line breaks is quoted the usual CSV way. The CSV cannot be restored; use the backup file for that.

## Transfer code

`REFUN1:` followed by base64 of the gzipped JSON of the raw lists (no `derived`), or `REFUN0:` with plain base64 where the browser cannot gzip. Spaces and line breaks added by chat apps are ignored when pasting.

## Changes

- **Version 2** (app 0.3.0, 23 December 2026): added `sessions`, `contentVersion`, `exportedAtIso`, `schema`, `derived`, the `ms` field on attempts, and the CSV. Version 1 files still restore.
- **Version 1** (app 0.2.0): attempts, kv, mocks, reports, imports.
