# Blind check: second batch, 439 practice questions

Date: 23 December 2026. Same path as the first 40 (docs/09).

Written by four separate Claude sessions, one per subject, from docs/subjects/: physics phy-0101 to phy-0256 (156), chemistry chm-0101 to chm-0194 (94), biology bio-0101 to bio-0199 (99), English eng-0101 to eng-0190 (90).

1. `npm run content:check` passed for all of them.
2. `node tools/print-blind.mjs content/practice/<subject> --only-draft` printed them with shuffled, lettered options and no answers, explanations, hints or calc.
3. Four more separate sessions, each given only its subject's printout, solved them.
4. `node tools/compare-blind.mjs`: 439 of 439 agreed with the key, and no solver named a second defensible option.

Solver notes worth a human look (the keyed answer was still judged clearly best): bio-0105, bio-0124, bio-0130, chm-0124, chm-0127, eng-0130, eng-0153.

All 439 moved to `checked`. None is `approved`: a person still has to look at a sample of at least 1 in 5 (docs/09, step 5). Oral English items (E8 to E12) should be checked against the Cambridge English Pronouncing Dictionary by a person.
