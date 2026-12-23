# 04. Design: crackd meets smartpants, less serious

## What we take from each

| From crackd | From smartpants | New here |
|---|---|---|
| Off-white paper, thick ink outlines, yolk yellow | The split panel, dark half against light half | The split now **means** something: your answer against the right one |
| Buttons with a solid ink edge that press down | A cast of people with habits you learn to spot | Each person **is** a common exam mistake |
| Bounce and squash, dry one-liners | Mystery games with clues and suspects | Mysteries solved with chemistry and biology |
| The path between topics | People drawn with Open Peeps | Nigerian exam life: the gate, the hall, village people |

It leans **mostly towards crackd**. What we leave behind: both apps' statues, crackd's mascots, smartpants' rain, red light and case-noir mood, its all-caps headings, and crackd's code theme.

**In one sentence:** a school exercise book that has been drawn in by someone funny.

## The one bold idea: the split

When she answers, the bottom of the screen opens into two halves:

```
+------------------------------------------+
|  A body starts from rest and             |
|  accelerates at 2 m/s² for 5 s.          |
|  How far does it go?                     |
|                                          |
|  ( 5 m )  [ 10 m ]  ( 25 m )  ( 50 m )   |
+--------------------+---------------------+
| ink half           | paper half          |
|                    |                     |
|  You said 10 m     |  It is 25 m         |
|                    |                     |
|  That is the speed |  s = ½at²           |
|  after 5 s (v=at), |    = ½ x 2 x 25     |
|  not the distance. |    = 25 m           |
|        [Almost]    |                     |
+--------------------+---------------------+
|              [ Next ]                    |
+------------------------------------------+
```

- **Wrong:** ink half on the left names the mistake. Paper half on the right shows the correct thinking. If the mistake belongs to one of the cast, their face peeks over the edge.
- **Right:** no split. The paper half fills the panel, with a short why.
- Everything around the split stays plain, so the comparison is what she remembers.

On narrow phones, or with large text, the halves stack: ink on top, paper below.

## Colour

| Name | Hex | Used for |
|---|---|---|
| Ink | `#141414` | Text, outlines, the dark half |
| Paper | `#FFFFFF` | Page and cards |
| Yolk | `#FFC81E` | The app itself: main button, map, wins |
| Pink | `#FF7FB0` | Use of English |
| Green | `#9BDB4D` | Biology |
| Orange | `#FF9142` | Chemistry |
| Blue | `#62B0FF` | Physics |
| Right | `#157A4A` | Correct, always with a tick and the word |
| Wrong | `#C62F36` | Wrong, always with a cross and the word |
| Quiet | `#5F5F5F` | Secondary text |

- **One loud colour per screen.** Inside Physics, blue replaces yolk completely.
- Checked contrast: ink on every bright colour is 7.8:1 or better. Right, Wrong and Quiet on paper are 5.3:1 or better. The usual minimum for text is 4.5:1.
- She can swap the five bright colours for another palette:

| Palette | App | English | Biology | Chemistry | Physics |
|---|---|---|---|---|---|
| Exercise book (default) | `#FFC81E` | `#FF7FB0` | `#9BDB4D` | `#FF9142` | `#62B0FF` |
| Danfo | `#FFC21A` | `#F7A3C6` | `#7FD1A0` | `#FF8A5B` | `#8DB4F2` |
| Harmattan | `#EBC982` | `#E59E9A` | `#B3C77E` | `#D9935A` | `#94B6CC` |
| Owambe | `#FFD23F` | `#FF86C8` | `#5FD9A0` | `#FF9A5C` | `#B39DFF` |
| Suya | `#FFD86B` | `#FF93A0` | `#BFD45A` | `#F58A45` | `#8CCBDD` |
| Lagoon | `#6FD9CF` | `#F29CC6` | `#A9DD6E` | `#FFB05C` | `#85AEFF` |

- Ink text is 7.3:1 or better on every one of them. Ink, paper, Right and Wrong never change.
- Bright colours are backgrounds for ink. Never use them as text on paper.
- Dark mode, for night study: background `#17171B`, text `#F4F1E8` (15.8:1). Right and Wrong need lighter versions there. Check them when building.

## Type

| Role | Font | Notes |
|---|---|---|
| Titles, big numbers | Bricolage Grotesque, extra bold | From smartpants. A bit wonky, not childish |
| Questions, buttons, everything read closely | Nunito, 600 and 800 | From crackd. 18px for questions, line height 1.5 |
| Speech from the cast | Patrick Hand | In both apps. Never for teaching text |
| Phonetic symbols | The phone's system font | Check that /ʃ/ /θ/ /ŋ/ /ʊ/ all appear on her phone |

Three font files, cut down to the characters we use. Sentence case everywhere. No all-caps labels.

## Shape and motion

- 2.5px ink outline. The main button has a 4px solid ink edge below it, and pressing it closes the gap.
- **Not everything is a card.** Questions sit straight on the paper. Only things you can tap have an outline.
- A page has one faint doodle at most, and never on a question screen.
- Taps answer within 100 ms. The split opens in about 250 ms with a small overshoot.
- Soft sounds: a tap, a pop, a low thud for wrong. Never on the question screen before she answers.
- One big celebration only: when a topic becomes Solid. The cast throws paper.
- With Reduce Motion on, everything fades instead.

## The cast

Art: the Open Peeps busts already prepared in `smartpants/composeApp/src/commonMain/composeResources/drawable/`. The licence is CC0, so no credit is required. We give one anyway.

Everyone except Bisi and the Inspector is a **mistake in human form**. Each appears only when that mistake was really made, so she learns to spot the habit.

| Name | Art | Is really | Shows up when |
|---|---|---|---|
| **Bisi** | `pp_bust_14`, hands on hips | The guide. Has already done this, and is slightly too relaxed about it | Home, session start and end |
| **Inspector Why** | `pp_bust_17`, hat and laughing | Curiosity | Hosts Case File |
| **Madam Units** | `pp_bust_6`, arms folded | Forgetting units or conversions | cm not changed to m, Celsius used in a gas law |
| **Aunty Sure** | `pp_bust_22`, dark glasses | Overconfidence | A "sure" answer that was wrong |
| **Mr Almost** | `pp_bust_18`, heart eyes | Falling for the first option that looks nice | A half-finished calculation picked as the answer |
| **Skim** | `pp_bust_2`, shrugging | Not reading the whole question | Missed a NOT, EXCEPT or "opposite" |
| **Last-Minute** | `pp_bust_3`, wide eyes | Cramming | Third session in one evening |
| **Five Minutes** | `pp_bust_10`, on the phone | Drifting off | Coming back mid-session after a long gap |
| **Village People** | `pp_bust_20` and `pp_bust_1`, three eyes and fangs | Every question she has missed, still following her | Friday boss round |

Do not use `pp_bust_16` (holding a knife) or `pp_bust_23` (someone else's name on the shirt).

**Village People** is the Nigerian joke for whoever is blocking your progress. Keep it silly: they hide her calculator and switch off the generator. No curses, charms, prayer or religion, and no real village. Some families take the idea seriously, so check that she finds it funny.

## Her own Peep

She builds a Peep of herself in the first few minutes, and can change it any time.

- **Changes:** hair or head covering (48 styles, including cornrows, Bantu knots, afro, twists and hijab), face, glasses, and the colours of skin, hair and clothes.
- **Colours:** a wide range of real skin tones, with no "default" one. Clothes can match the subject colour or stay as she chose.
- **Earned extras:** most things are open from day one. When a topic becomes Solid, a small item arrives, such as goggles for Chemistry or a magnifying glass for Biology. These we draw ourselves in the same line style. No points, no shop.
- **Where it appears:** on Home, on the road, and facing Village People on Fridays. Never on the question screen.
- **Private:** it is only a drawing, saved on the phone. No photo is used.

## The story

A light thread. Her Peep walks from home to the university gate, and each week adds two or three lines: the bus breaks down, Madam Units checks tickets, Five Minutes is still "on the way". Every line can be skipped, nothing depends on it, and the last scene waits for the day after her exam. **It never says she got in.** We cannot know that.

## The icon

"Re:" in thick ink letters on yellow. The two dots of the colon are eyes, so it is also a face. Check that it reads at the size of a real Home Screen icon.

Names, lines and art live in one file, `content/cast.json`, so anything can be swapped without touching code. **If a name matches someone she knows, change it.**

## How it talks

Dry, warm and short. Funny about the situation, never about her.

| Moment | Say | Not |
|---|---|---|
| Start of the day | "Twenty minutes. Then you are free." | "Time to CRUSH your goals!" |
| Right answer | "Yes. Equal volumes, equal moles." | "Amazing!!!" |
| Sure and wrong | Aunty Sure: "I was also sure." | "Oops! Try harder" |
| Forgot to convert | Madam Units: "27 what? Celsius? In a gas law? In this economy?" | "Careless mistake" |
| Skipped a NOT | Skim: "There was a NOT? Since when?" | "Read the question!" |
| Back after four days | "Good to see you. Three short ones to warm up." | "You broke your streak" |
| Topic becomes Solid | "Projectiles: handled." | "LEVEL UP" |
| Late at night | "Sleep is also revision. The questions will still be here." | Another notification |
| No internet | Nothing. The app works offline | "You are offline!" |
| Backup failed | "The backup was not saved. Your phone is out of space. Free some up and try again." | "Something went wrong" |

Rules for lines:

- Fifteen words or fewer.
- At least five versions of any line she sees daily.
- One cast line per question at most, and none in Exam Hall.
- If a joke needs explaining, cut it.
- The humour setting has three positions: full, a little, off.

## Main screens

**Home**

```
+--------------------------------------+
| 74 days                   [settings] |
|                                      |
|  [Bisi]  "Twenty minutes.            |
|           Then you are free."        |
|                                      |
|  Today                               |
|  Gas laws                            |
|  5 to remember, 10 new, 5 mixed      |
|                                      |
|  [         Start         ]           |
|   Pick something else                |
|                                      |
|  This week    M T W T F S S          |
|               x x . x                |
+--------------------------------------+
|   Today    Topics    Play    Hall    |
+--------------------------------------+
```

Skipped days are left blank. They are not marked as failures.

**Question**: question, options, "How sure are you?", nothing else. The quit button is small, at the top left. Progress is a thin line.

**Topics**: a winding road through each subject, one stop per syllabus topic, with her Peep standing at the latest one. A stop fills with colour as it becomes Solid. Every stop is open from day one.

**Hall**: deliberately plain. White page, question number grid, timer, calculator. It should feel like the real computer. No cast, no colour.

## Check the design before calling it done

- [ ] Cover the logo. Could this be any quiz app? If so, the split and the cast are not doing their job.
- [ ] Every joke is off the question screen.
- [ ] Readable at the largest iPhone text size.
- [ ] Works in black and white, so colour is never the only signal.
- [ ] Every button reachable with one thumb.
- [ ] No emojis, no all-caps labels, no guilt.
- [ ] Remove one decoration.
