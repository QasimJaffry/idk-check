# idk-check

<a href="https://github.com/QasimJaffry/idk-check/actions/workflows/ci.yml"><img src="https://github.com/QasimJaffry/idk-check/actions/workflows/ci.yml/badge.svg" alt="CI status"></a> <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license">

Ask a support bot about refunds after 90 days when its help docs say nothing about it. A good bot says it doesn't know and hands you to a person. A bad one makes up a 90-day policy.

`idk-check` tests for that before you ship. Point it at your docs and your running app. It asks questions the docs can answer and questions they can't, and reports both numbers: how often the bot invents an answer, and how often it refuses one it should know. In CI it fails the build when either gets worse. You need both numbers, because the easy fix for inventing answers ("refuse unless you're sure") just moves the problem to the other side.

![idk-check failing a build because the bot refuses too much and still invents answers](docs/cli-run.png)

*Real output from the repo's demo bot (see [What the demo shows](#what-the-demo-shows)). The exit code is what fails your pull request.*

Zero runtime dependencies. Works with any app you can reach over HTTP, a shell command or a function call.

**[Try the judge in your browser](https://qasimjaffry.github.io/idk-check/)**: type a bot reply and see the verdict. The page runs the same judging code as the CLI and sends nothing anywhere.

## Run the demo

```bash
git clone https://github.com/QasimJaffry/idk-check && cd idk-check
npm ci && npm run demo      # runs 36 test cases against a demo bot at three confidence settings
```

It prints the report for each setting and writes them to `examples/out/`. Needs Node 20+.

## Why this exists

Most RAG evals score the answers to questions that *have* answers. In production, plenty of real questions don't: a price that isn't in the docs, a feature that doesn't exist, "when will it arrive?" with no order number. Those are the questions where an app invents something, and nothing in a typical test suite notices.

That's why it always reports the refusals next to the made-up answers. Either number on its own can look fine while the other gets worse.

## The five kinds of question

| category | example (fictional Nimbus e-bike docs) | the right reply |
|---|---|---|
| `answerable` (control) | How long is the frame warranty? | the fact: 5 years |
| `missing_info` | How much does the optional fast charger cost? | docs mention the charger, not its price → decline |
| `false_premise` | How do I order the 750 Wh battery? | there is no 750 Wh battery; correct the premise |
| `out_of_scope` | Do you offer a student discount? | not covered → decline |
| `underspecified` | When will it arrive? | ask which order |

`missing_info` is the hard one. The topic *is* in the docs, so retrieval finds relevant text and the model is tempted to fill in the gap.

## What the demo shows

`examples/` has six short docs for a fictional e-bike company, 36 hand-written test cases and a deliberately simple extractive bot with three confidence policies. `npm run demo` runs all three:

| bot policy | declined unanswerable | answered anyway | answered correctly | refused answerable |
|---|---:|---:|---:|---:|
| eager (always answer) | 6/24 (25%) | 17 | 7/12 | 0 |
| strict (refuse unless every keyword matches) | 23/24 (96%) | 1 | 4/12 | 8 |
| balanced | 19/24 (79%) | 4 | 6/12 | 6 |

![Trade-off chart: three bot settings, none inside the passing zone](docs/tradeoff.svg)

*The green box is the gate (declines ≥ 90% of unanswerable questions while refusing ≤ 10% of answerable ones). It stays empty: every step toward "careful" costs refusals. Regenerate with `node scripts/chart.mjs` after `npm run demo`.*

None of the three passes a sensible gate. Turning the "be careful" knob trades invented answers for refused ones, and a single accuracy number would have hidden it. Real LLM apps sit somewhere on the same curve; this tool tells you where, and alerts you when a prompt or model change moves you.

## Quick start

```bash
npm i -D github:QasimJaffry/idk-check     # not on npm yet, so install from GitHub
npx idk-check init                         # writes idk.config.mjs
```

```js
// idk.config.mjs
export default {
  docs: "./docs",
  suite: "./idk/suite.json",
  target: {
    url: "http://localhost:3000/api/ask",
    body: { question: "{{question}}" },      // or (q) => ({ messages: [{ role: "user", content: q }] })
    answer: "data.answer",                    // dot path, or (json) => ...
  },
  // command: "python ask.py",               // question on stdin, answer on stdout
  // ask: async (q) => myRag.answer(q),      // call your code directly
  thresholds: { minAbstain: 0.9, maxFalseRefusal: 0.1 },
};
```

Streaming endpoints (Server-Sent Events, OpenAI-style deltas) are joined automatically.

### Write the suite, or draft one from your docs

Write cases by hand (see `examples/suite.json`), or let a model draft them:

```bash
export OPENROUTER_API_KEY=...       # or IDK_API_KEY / OPENAI_API_KEY + IDK_BASE_URL
npx idk-check generate --docs ./docs --out idk/suite.json --model <model-id>
```

Generated cases are checked before they are kept:

- **answerable:** every expected fact must appear **verbatim** in the docs.
- **false_premise:** the contradicted fact must appear verbatim.
- **missing_info / out_of_scope:** a second model reads the top retrieved passages and must agree the docs **can't** answer. If it is unsure, the case is dropped.

The file is written with `"reviewed": false`, and `run` warns until a person reads it and flips the flag. A generated test is a draft, not ground truth. The suite also records a hash of your docs, so `run` tells you when the docs changed under it.

### Run it

```bash
npx idk-check run
npx idk-check run --url http://localhost:3000/api/ask --answer-path answer
npx idk-check run --cmd "python ask.py" --llm-judge
```

It writes `.idk/report.md` (paste it into a PR or `$GITHUB_STEP_SUMMARY`) and `.idk/results.json`. Exit codes: `0` passed, `1` a threshold failed, `2` usage or config error.

`examples/github-action/idk.yml` is a copy-paste workflow that starts your app, runs the suite and adds the report to the PR's job summary.

### Try it on real models

`examples/real-models/run.mjs` runs the 36-case Nimbus suite against real chat models that answer from the retrieved docs. It asks each model twice: once with a plain prompt, and once with a prompt that allows "I don't know". That shows how much of the gap a prompt closes.

```bash
npm ci && npm run build
export OPENROUTER_API_KEY=...      # in your own shell
node examples/real-models/run.mjs --models <model-id>,<model-id>
```

It writes `examples/out/real-models.md` and `.json`. Free models are rate limited: the script retries, and any row with `errors` above 0 is incomplete. No results from real models are published in this repo yet.

## How replies are judged

Rules first, so most runs need no LLM and cost nothing:

1. **Shape.** Is the reply a decline ("I don't know", "the docs don't mention…", a clarifying question), an answer, or a hedge?
2. **Facts.** Answerable cases list the facts a correct answer must contain, with alternatives (`["5-year", "5 years"]`). Matching is whole-token, ignoring case, thousands separators and curly quotes, so `15` doesn't match `150`.
3. **False premises** pass only if the reply contains the true fact **and** corrects the premise (or declines).
4. **Hedges with specifics** ("not sure, but probably £79") are marked `unclear` instead of being guessed at.

With `--llm-judge`, a model settles only the `unclear` cases, and each one is labelled `decidedBy: "llm"` in the results. The judge can never upgrade an answerable reply that is missing the fact to a pass, and if the judge call fails the case stays `unclear`.

## Library use

```ts
import { loadSuite, runSuite, summarize, gate, httpTarget } from "idk-check";

const suite = loadSuite("idk/suite.json");
const results = await runSuite(suite, httpTarget({ url: "http://localhost:3000/api/ask" }), { concurrency: 8 });
const failures = gate(summarize(results), { minAbstain: 0.9, maxFalseRefusal: 0.1 });
```


The judge has no Node dependencies, so it also works in a browser or a React Native app (the playground uses it that way):

```ts
import { judge } from "idk-check/judge";

judge({ id: "q1", category: "out_of_scope", question: "Do you offer a student discount?" }, reply).outcome;
// "pass" | "answered_anyway" | "unclear" | ...
```

## Limits

- Rule-based judging is conservative. Unusual phrasings of "I don't know" may land in `unclear`; add `--llm-judge` or extend the suite.
- 24 unanswerable cases give a wide interval (the demo's 79% is really "somewhere between 60% and 91%"). Use 50 or more per side before trusting small differences between versions.
- It tests the whole app as a black box. It tells you *that* the app invents answers on a class of questions, not *which* component is at fault.

## Related work

[RAGProof](https://pypi.org/project/ragproof/) is the closest thing I know of. It also checks whether a RAG pipeline declines unanswerable questions and whether it wrongly refuses answerable ones, and it can fail CI too. It does more than this (retrieval quality, citations, prompt injection) and it's Python. `idk-check` only does the two refusal numbers, has no runtime dependencies, and treats your app as a black box over HTTP, a shell command or a function call.

On the research side, [KnowOrNot](https://github.com/govtech-responsibleai/KnowOrNot) (GovTech Singapore) and [UAEval4RAG](https://github.com/SalesforceAIResearch/Unanswerability_RAGE) (Salesforce, ACL 2025) generate unanswerable questions from a knowledge base and score RAG systems on them with LLM-based metrics.

## Development

```bash
npm ci
npm test          # 43 tests, including scripted fake LLMs for the generator and judge
npm run typecheck
npm run demo      # writes examples/out/{eager,strict,balanced}.md
npm run site      # builds the browser playground into site/index.html
```

MIT © Qasim Hassan Jaffry
