# Mocks

One file per mock: `mock-01.json`, `mock-02.json` and so on. Each holds:

```json
{ "id": "mock-01", "questions": [ ... ] }
```

- 180 questions: 60 English (split as in docs/01), then 40 each of Biology, Chemistry and Physics, in that order.
- Every question has `"bank": "mock"` and is never also in practice (docs/00, decision 8). The content check rejects near duplicates between the banks.
- The Hall only uses questions with `"status": "approved"`, so a person must look at every one (docs/09).
- Each mock is its own download, saved the first time it is opened.
