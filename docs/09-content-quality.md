# 09. Making sure the questions are right

AI will write most of these questions, and AI is sometimes wrong while sounding certain. A learner cannot tell. So the checking matters more than the writing.

## The path of a question

```
write  ->  automatic checks  ->  solved blind  ->  compared  ->  checked  ->  a person looks  ->  approved
```

1. **Write** it against one skill in the subject plan.
2. **Automatic checks** (list below). A failure stops it.
3. **Solve blind.** A separate Claude session gets only the question and options, with no answer, no explanation and no `calc`. It solves the question and says whether a second option could also be defended.
4. **Compare.** If the answers differ, or a second option is defensible, the question goes back or gets binned. Do not argue it into being correct.
5. **A person looks.** You, a teacher or a strong classmate. Every mock question, plus at least 1 in 5 practice questions, plus everything about the novel. If more than 1 in 20 of the sample is wrong, that whole batch goes back.

Only `checked` and `approved` questions are shown to her. Mocks use `approved` only.

## Automatic checks

- [ ] Valid JSON, all fields present, id unique across the whole project
- [ ] Topic code exists in `topics.json`
- [ ] Exactly four options, all different, and `answer` points to one of them
- [ ] Every option has a `why`
- [ ] `calc` runs, and its value matches the right option
- [ ] No option text such as "all of the above", "none of the above" or "option B"
- [ ] The right answer is not the longest option more than 4 times in 10 across a file
- [ ] No question is nearly the same as another, above all between practice and mock
- [ ] No emojis
- [ ] Passages are 180 to 220 words, and each blank in a cloze has its own question

## Writing a good question

- **Test one thing.** If she gets it wrong, we should know why.
- **Every wrong option is a real mistake:** forgot to square, used Celsius, picked the synonym when the antonym was asked. If you cannot say what mistake leads to it, replace it.
- **Exactly one answer can be defended.** English is the risky subject here. Look words up in a dictionary.
- Negative questions ("Which is NOT...") are fine now and then, because JAMB uses them. Put the NOT in bold in practice, and plain in mocks.
- Keep constants friendly and state them: g = 10 m/s², molar volume 22.4 dm³ at s.t.p., F = 96500 C/mol.
- Real settings: a danfo braking, garri fermenting, a generator, harmattan. One line at most. The setting must not be a distraction.
- The explanation teaches the idea in under 50 words. Then stop.

## Where questions may come from

| Source | Allowed? |
|---|---|
| The IBASS syllabus objectives | Yes, this is the starting point |
| Our own knowledge, then checked | Yes |
| JAMB past questions | Look at them for style and difficulty. Do not copy or lightly reword them into this repository |
| Her textbooks | To check facts. No copied text |
| *Wounds to Wings* | Questions about it, written by someone who has read it. No copied passages |
| Other sites' question banks | No |

She should still practise real past questions, from a book she owns. The app does not have to contain them.

## How many we need

| Bank | Target | Needed by |
|---|---|---|
| First look around | 20 | 3 January |
| Practice, first pass (4 per topic) | about 370 | 16 January |
| Mocks 1 to 3 (180 each) | 540 | One before each mock, first by 22 January |
| Practice, full (8 or more per topic) | about 800 | 7 February |
| Mocks 4 to 6 | 540 | One before each mock |
| Novel | 40 | Two weeks after she has the book |

That is about 1,900 questions. Writing them is roughly an hour and a half of Claude's output, and the blind check adds more, spread over many small batches. **Your review is the slow part.** Templates that change their own numbers ([08](08-content-format.md)) reduce it for Physics and Chemistry.

If time runs short, cut in this order: mocks 5 and 6, then practice in topics that are already Solid. Never cut the checks. A mock can also come from a past-question book on paper.

## When she reports one

Fix or retire it the same day. If the key was wrong, the app tells her plainly: "Question phy-0212 had the wrong answer. You were right." Then her history is corrected.
