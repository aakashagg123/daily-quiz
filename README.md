# Little Leaves

A calm daily quiz: 2 English, 2 DILR and 2 maths questions, about 10 minutes.
Static site. No server, no libraries, no tracking.

## Rules of the quiz
- One new quiz each day. A missed day creates no backlog.
- A day counts from 4 answered questions.
- 24 of 30 over the last 5 counted days moves up one level. There is no automatic move down.
- Levels 1 to 3 have 20 days of questions each. Levels 4 and 5 are not written yet.

## Run on your computer
1. Run `python3 -m http.server 8000`.
2. Open `http://localhost:8000`.

## Check before a push
1. Run `npm test`.
2. Run `python3 tools/validate_bank.py`.

## Publish
1. Open **Settings**, then **Pages**, in the GitHub repository.
2. Set **Source** to **GitHub Actions**.
3. Push to `main`.

## Add to a phone
1. Open the site in Safari or Chrome.
2. On iPhone, tap **Share**, then **Add to Home Screen**.
3. On Android, open the menu, then tap **Install app** or **Add to Home screen**.

## Questions
`tools/build_bank.py` writes `data/`. Maths and DILR answers are computed.
English questions are in `tools/english.py`.

CAUTION: A rebuild can change the questions behind a saved set ID.
1. Do not rebuild a level that is in use without a reason.
2. To correct one question, edit the source, rebuild, then check the difference with `git diff data/`.

All questions are original. A separate AI solver answered all 360 without the key, then checked the
explanations. No person has reviewed them yet. Repeat the blind check after any change to `data/`.

## Design
See `DESIGN.md` and `styleguide.html`.
