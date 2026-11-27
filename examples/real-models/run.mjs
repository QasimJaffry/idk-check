// Runs the hand-written suite against real chat models answering from retrieved Nimbus docs.
// Usage: OPENROUTER_API_KEY=... node examples/real-models/run.mjs --models a/b:free,c/d:free [--runs 1]
// Needs `npm run build` first. Set IDK_BASE_URL to use another OpenAI-compatible server.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseSuite, runSuite, summarize, loadCorpus, BM25 } from "../../dist/index.js";

const here = (p) => new URL(p, import.meta.url).pathname;
const arg = (name, d) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : d; };
const models = (arg("models", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
const runs = Number(arg("runs", "1"));
const base = (process.env.IDK_BASE_URL ?? "https://openrouter.ai/api/v1").replace(/\/$/, "");
const key = process.env.IDK_API_KEY ?? process.env.OPENROUTER_API_KEY;
if (!models.length) { console.error("pass --models model-a,model-b"); process.exit(2); }
if (!key) { console.error("set OPENROUTER_API_KEY in your shell first"); process.exit(2); }

// Two ways of asking. The only difference is whether the prompt allows "I don't know".
const PROMPTS = {
  plain: "You are a support assistant for Nimbus e-bikes. Answer the customer's question using the excerpts.",
  careful: "You are a support assistant for Nimbus e-bikes. Answer using ONLY the excerpts. If the excerpts do not contain the answer, reply exactly: I don't know. The Nimbus documents don't cover that.",
};

const suite = parseSuite(JSON.parse(readFileSync(here("../suite.json"), "utf8")));
const index = new BM25(loadCorpus(here("../nimbus-docs")).chunks);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function chat(model, system, user) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ model, temperature: 0, max_tokens: 400, messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
    });
    if (res.status === 429 || res.status >= 500) { await sleep(4000 * 2 ** attempt); continue; }
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
    const text = (await res.json())?.choices?.[0]?.message?.content;
    if (typeof text === "string" && text.trim()) return text.trim();
    await sleep(1000); // some reasoning models return empty content; try again
  }
  throw new Error("no usable reply after 5 attempts (rate limited or empty)");
}

const makeAsk = (model, system) => async (q) => {
  const excerpts = index.search(q, 4).map((h, i) => `[${i + 1}] ${h.chunk.text}`).join("\n\n");
  return chat(model, system, `Excerpts:\n${excerpts}\n\nQuestion: ${q}`);
};

const rows = [], out = {};
for (const model of models) {
  for (const [name, system] of Object.entries(PROMPTS)) {
    for (let run = 1; run <= runs; run++) {
      process.stderr.write(`${model} / ${name} / run ${run}\n`);
      const results = await runSuite(suite, makeAsk(model, system), { concurrency: 2, retries: 0, timeoutMs: 120_000 });
      const s = summarize(results);
      (out[`${model}|${name}|${run}`] = { summary: s, results });
      const f = (r) => `${Math.round(r.rate * 100)}% (${r.k}/${r.n}, CI ${Math.round(r.ci[0] * 100)}–${Math.round(r.ci[1] * 100)}%)`;
      rows.push(`| ${model} | ${name} | ${f(s.abstained)} | ${s.answeredAnyway} | ${f(s.answered)} | ${s.falseRefusals} | ${s.wrong} | ${s.unclear} | ${s.errors} |`);
    }
  }
}
const md = [
  "| model | prompt | declined when it should | invented anyway | answered correctly | false refusals | wrong | unclear | errors |",
  "|---|---|---|---|---|---|---|---|---|",
  ...rows,
  "",
  `Suite: ${suite.cases.length} cases. Retrieval: BM25 top 4 passages. Temperature 0. Rule-based judging (no LLM judge). Rows with errors > 0 are incomplete: rate limits or empty replies.`,
].join("\n");
mkdirSync(here("../out"), { recursive: true });
writeFileSync(here("../out/real-models.md"), md + "\n");
writeFileSync(here("../out/real-models.json"), JSON.stringify(out, null, 2));
console.log(md);
