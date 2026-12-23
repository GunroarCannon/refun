# 08. How questions are stored

Plain JSON files. No database, no editor. See 40 finished examples in `content/samples/`.

## Folders

```
content/
  topics.json              every syllabus topic, its code and its skills
  cast.json                characters and their lines
  practice/english/*.json  one file per topic
  practice/biology/*.json
  practice/chemistry/*.json
  practice/physics/*.json
  mock/mock-01.json ...    never shown outside Hall
  passages/*.json          reading passages
  samples/*.json           the examples in this plan
```

## One question

```json
{
  "id": "phy-0001",
  "subject": "physics",
  "topic": "P3",
  "skill": "motion-equations",
  "bank": "practice",
  "difficulty": 1,
  "stem": "A car starts from rest and accelerates uniformly at 2 m/s^2^ for 5 s. How far does it travel?",
  "options": [
    { "id": "o1", "text": "25 m", "why": "s = ut + ½at^2^ = 0 + ½ x 2 x 25 = 25 m." },
    { "id": "o2", "text": "10 m", "why": "That is the final speed, v = at. The question asks for distance.", "cast": "almost" },
    { "id": "o3", "text": "50 m", "why": "The ½ in ½at^2^ was left out." },
    { "id": "o4", "text": "5 m", "why": "The time was not squared." }
  ],
  "answer": "o1",
  "hint": "It starts from rest, so u = 0.",
  "calc": { "expr": "0.5 * 2 * 5**2", "value": 25, "unit": "m" },
  "source": { "kind": "original", "syllabus": "2026-10-07" },
  "status": "checked"
}
```

| Field | Rule |
|---|---|
| `id` | Never changes, never reused (rule E7) |
| `topic` | A code from the subject plan, such as `P3`, `C9`, `B14`, `E7` |
| `skill` | Short name. Questions that test the same thing share it |
| `bank` | `practice` or `mock`. A question is never in both |
| `difficulty` | 1 recall, 2 one or two steps, 3 several steps |
| `options` | Exactly four. Each has its own `why` |
| `answer` | The option's `id`, **never a letter** |
| `cast` | Optional. Which character owns this mistake |
| `calc` | Required for any calculation. The checker runs it |
| `passage` | Optional id of a passage |
| `status` | `draft`, `checked`, `approved` |

The app shuffles options, so nothing may say "option B" or "all of the above". A question whose options have a natural order can set `"shuffle": false`.

## Writing symbols

Keep it small, with no maths library in version 1:

| Type | Get |
|---|---|
| `H~2~SO~4~` | H₂SO₄ |
| `m/s^2^` | m/s² |
| `Cu^2+^` | Cu²⁺ |
| `**ch**emist` | the underlined letters in an oral question |

Show the result as real subscript and superscript text, so VoiceOver can read it. If a formula cannot be written this way, use a drawing with a text description.

## Questions that change their numbers

For calculations, a template can make fresh numbers each time, so she practises the method and not the answer:

```json
{
  "id": "phy-t-0001",
  "template": true,
  "vars": { "a": [2, 3, 4, 5], "t": [4, 6, 8, 10] },
  "stem": "A car starts from rest and accelerates uniformly at {a} m/s^2^ for {t} s. How far does it travel?",
  "correct": "0.5*a*t**2",
  "wrong": ["a*t", "a*t**2", "0.5*a*t"]
}
```

The checker runs every combination and rejects a template if any two options come out equal, or if an answer is ugly (more than 3 significant figures).

## Changing a question later

Fixing a typo: keep the `id`. Changing the answer or the meaning: retire it with `"status": "retired"` and write a new one. Her history then still makes sense.
