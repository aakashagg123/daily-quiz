# Little Leaves

A calm daily quiz with extra rounds, and trophies.
Static site. No server, no libraries, no tracking.

## What is in it
- **Opening scene:** a baby panda and a tiny dragon. Tap to skip. It does not show if the phone reduces motion.
- **Daily quiz:** 2 English, 2 DILR and 2 maths questions.
- **Extra quizzes:** no limit. Mixed or one subject.
- **Question bank:** 6,327 questions across 5 levels. Maths includes trigonometry, exponentials and coordinate geometry. DILR includes bar, line and donut charts. English includes GRE-style questions.
- **Trophies:** for levels, streaks and milestones. A trophy is never taken away.
- **Science, biatch:** 200 swipe cards, each with a source link. Hidden for now.
- **Nighttime sleep sounds:** 7 sounds made on the device, a fade-out timer and bedtime manifestations. Hidden for now.
- **Reading font:** Inter by default, or a font that the device already has.

## Level algorithm
It runs after every answer, in every quiz. See `answer()` in `js/engine.js`.

```
right answer:  run = run + 1
               if run = 3 and level < 5:  level = level + 1, run = 0
miss or skip:  run = 0
               if level > 1:  level = level - 1
then:          swap the unseen questions to the new level
```

- A DILR pair that is already on screen stays as it is.
- A level picked in Settings sets `run` to 0. It wins no level trophy.
- A streak of days survives one rest day at a time.
- To change the difficulty, change `UP_STREAK` in `js/engine.js`.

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

## Safety and speed
- The page loads code, data and fonts only from its own address. A content security policy enforces this.
- The app saves a full copy on the phone. An update appears at the second start after a deploy.
- Progress is in the browser storage of the `github.io` address. Other sites on the same account can read it.

## Add to a phone
1. Open the site in Safari or Chrome.
2. On iPhone, tap **Share**, then **Add to Home Screen**.
3. On Android, open the menu, then tap **Install app** or **Add to Home screen**.

## Design
See `DESIGN.md` and `styleguide.html`. Inter is licensed under `fonts/OFL.txt`.
