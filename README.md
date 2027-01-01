# Little Leaves

A calm daily quiz with extra rounds, trophies and science cards.
Static site. No server, no libraries, no tracking.

## What is in it
- **Daily quiz:** 2 English, 2 DILR and 2 maths questions. Only this quiz moves the level.
- **Extra quizzes:** no limit. Mixed or one subject.
- **Question bank:** 5,100 questions, 1,020 at each of 5 levels.
- **Trophies:** for levels, streaks and milestones. A trophy is never taken away.
- **Science, biatch:** 200 swipe cards, each with a source link.

## Rules
- A daily quiz counts from 4 answered questions.
- 24 of 30 over the last 5 counted days moves up one level. There is no automatic move down.
- Any level can be picked in Settings. A picked level wins no trophy.
- A streak survives one rest day at a time.

## Run on your computer
1. Run `python3 -m http.server 8000`.
2. Open `http://localhost:8000`.

## Change content
The files in `tools/src/` are the source. The files in `data/` are built from them.

1. Edit a file in `tools/src/`.
2. Run `python3 -B tools/build_bank.py`.
3. Run `python3 -B tools/validate_bank.py`.
4. Run `npm test`.
5. Ask a person or a solver without the answer key to answer each changed question.
6. Push to `main`.

CAUTION: The id of a question comes from its text. An edit gives the question a new id.
Past quizzes then show it as withdrawn.

## How answers were checked
Separate AI solvers answered the questions without the key. Science cards were checked against
sources by a second AI. No person has reviewed the full bank. The checks can miss things.

## Add to a phone
1. Open the site in Safari or Chrome.
2. On iPhone, tap **Share**, then **Add to Home Screen**.
3. On Android, open the menu, then tap **Install app** or **Add to Home screen**.

## Design
See `DESIGN.md` and `styleguide.html`. Inter is licensed under `fonts/OFL.txt`.
