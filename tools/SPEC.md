# Content contract

Audience: an Indian adult preparing her mind CAT-style, often an expectant mother. Indian context (₹, Indian names).
Avoid: distressing themes (illness, death, pregnancy loss, violence), politics, religion, gender stereotypes.
All text is original. Never copy exam papers, books or websites. Use sentence case. No question may need a picture.

Every question has exactly ONE defensible answer. `options` is a list of 4 distinct strings with the CORRECT one FIRST
(the build shuffles them). `why` explains the route to the answer in 1-2 short sentences and must be true.
Options must not refer to their own position ("all of the above", "option A").

Levels: 1 school basics, plain English. 2 two-step problems. 3 easy CAT. 4 medium CAT. 5 hard CAT (still solvable
in about 2 minutes, no calculator).

## Files
- `tools/src/english_L{n}.json`: [{"t": "<type>", "stem": "...", "options": [...], "why": "..."}]
- `tools/src/maths_L{n}.json`: same shape; `t` is the template name. The JSON file is the source; edit it directly.
- `tools/src/dilr_L{n}.json`: [{"t": "<type>", "context": "...", "questions": [{"stem","options","why"}, {...}]}]
  Each item is one puzzle with exactly 2 questions. The JSON file is the source; edit it directly.
- `tools/src/gre_L{n}.json`: GRE-style English, same shape as `english_L{n}.json`.
- `tools/src/topics_L{n}.json`: trigonometry, exponentials and coordinate geometry, same shape as `maths_L{n}.json`.
- `tools/src/charts_L{n}.json`: like `dilr_L{n}.json`, plus a `chart` object: `type` (bar, line or donut), `title`, `unit`,
  `labels`, `series` of `{name, values}`, and `total` for a donut. Values of a donut are per cent and add to 100.

New material (gre, topics, charts) is placed early in the serving order.

Newlines inside strings are allowed and shown to the reader. Files are UTF-8 JSON.
