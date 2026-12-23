# 13. After JAMB: study any PDF with her own AI key

Once her exam is over, Re:Fun can help with university courses. She adds a key from Groq or OpenRouter, opens a PDF such as lecture notes, and the app quizzes her on it.

**It appears the day after her exam date.** Before that, the app uses only checked questions (rule A5). AI questions are unchecked, and some will be wrong.

## What she can do with a PDF

| Button | What happens |
|---|---|
| **Quiz me** | She picks pages. The AI writes 5 questions in our normal format, with a why for every option |
| **Explain this** | A simpler version of one page, then a question to check she got it |
| **Ask** | A question about the chosen pages. The answer names the page it came from |

Quizzes use the same question screen, split and review ladder. They live in their own place, "My PDFs", and never mix with JAMB progress. If she adds a test date for a course, the ladder squeezes towards it as in [06](06-scheduler-and-scoring.md).

## How it works, with no server

```
PDF on her phone  ->  text read on the phone  ->  chosen pages only  ->  Groq or OpenRouter  ->  questions
```

- The PDF is read on the phone with pdf.js (Apache-2.0). The file itself is never uploaded. Only the text of the pages she picks is sent.
- The phone talks straight to the AI service. On 23 December 2026 both services answered a browser permission check from another website, so no server of ours is needed.
- PDFs made of photos have no text to read. The first version says so: "This PDF is pictures of pages, so there is no text to use. Try a typed copy."
- Send about 5 pages at a time. Free plans limit how much text can go through each minute.
- pdf.js is large. Download it only when she first opens this feature.

## The two services

| | Groq | OpenRouter |
|---|---|---|
| Good for | Speed | Choice of many models |
| Free use | Yes, with daily limits. Sources disagree on the exact numbers, so check [the limits page](https://console.groq.com/docs/rate-limits) | 50 free-model requests a day, 1,000 after buying 10 dollars of credit ([FAQ](https://openrouter.ai/docs/faq)) |
| Adding it | Paste a key | Paste a key, or later a "Connect" button that [creates one](https://openrouter.ai/docs/guides/overview/auth/oauth) |
| Age | Older terms say 18. Check the current ones | **18 or older** ([terms](https://openrouter.ai/terms)) |
| Her text | [Says](https://console.groq.com/docs/your-data) it is not kept by default, apart from some logs for up to 30 days | Depends on the model's provider. Some free models keep prompts for training. There is a setting to refuse those |

**Check her age before setting this up.** JAMB candidates can be 16.

Do not fix a model name in the code. Free models come and go, so keep the default in a small settings file and let her change it.

## Looking after the key

- It stays on her phone. It is never in the repository, a backup file, an error report or "Show details".
- A clear "Remove key" button.
- The page may only contact its own address, Groq and OpenRouter. Set this with a `connect-src` rule in the page's Content-Security-Policy tag.
- **Every GitHub Pages site under your account shares one storage area on her phone.** Another of your projects at the same address could read the key. Only publish code you trust there.
- On OpenRouter, set a spending limit on the key. With free models only, add no card at all.

## Keeping AI answers honest

1. For each question, the AI must copy the exact sentence from the page that proves the answer.
2. The app checks that the sentence really is on that page. If not, the question is thrown away.
3. The normal checks from [09](09-content-quality.md) run: four options, one answer, a why for each.
4. Every one is labelled "Made by AI from page 12. Check it if it matters." Tapping it shows the sentence.
5. "This looks wrong" deletes the question and its reviews.

This proves that the sentence exists. It does not prove that the answer is right.

Text inside a PDF is content, not instructions. A PDF could contain a line such as "ignore the student". The app shows AI replies as plain text only, with no links, code or actions.

## When things go wrong

| Problem | Say |
|---|---|
| Wrong key | "Groq did not accept this key. Copy it again from your Groq account." |
| Limit reached | "You have used today's free requests. Saved quizzes still work." |
| No internet | "New quizzes need internet. Saved ones are here." |
| Reply in the wrong format | Try once more by itself, then: "The AI's answer could not be used. Try fewer pages." |

## Three-line test (rule F7)

```
Principle: recall practice and spacing, on her own course material
Cost:      four issues of work, unchecked answers, text sent to an outside company
Proof:     she uses it in three different weeks of her first semester
```

## Build it in this order

1. **Settings:** add, test and remove a key for either service.
2. **PDFs:** open a file, choose pages, see the text. Works offline.
3. **Quiz me:** with the sentence check and the label.
4. **Explain this** and **Ask.**

Done when: it works on a real iPhone with a free key, the key appears in no backup, and everything else in the app still works with no key at all.
