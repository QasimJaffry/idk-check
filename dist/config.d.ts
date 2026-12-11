import type { HttpTarget, Ask } from "./targets.js";
import type { Thresholds } from "./report.js";
export interface Config {
    suite?: string;
    docs?: string;
    target?: HttpTarget;
    command?: string;
    ask?: Ask;
    thresholds?: Thresholds;
    concurrency?: number;
    timeoutMs?: number;
}
export declare function loadConfig(path?: string): Promise<Config>;
export declare const CONFIG_TEMPLATE = "// idk-check config. Docs: https://github.com/QasimJaffry/idk-check\nexport default {\n  docs: \"./docs\",               // what your app is allowed to know (md/mdx/txt/rst)\n  suite: \"./idk/suite.json\",    // generated once, reviewed, committed\n\n  // Point at your running app. The question goes in, the answer comes out.\n  target: {\n    url: \"http://localhost:3000/api/ask\",\n    body: { question: \"{{question}}\" },   // or: (q) => ({ messages: [{ role: \"user\", content: q }] })\n    answer: \"answer\",                      // dot path into the JSON reply, or (json) => json.data.text\n    // headers: { authorization: `Bearer ${process.env.APP_TOKEN}` },\n  },\n  // Or: command: \"python ask.py\",          // question on stdin, answer on stdout\n  // Or: ask: async (q) => myRag.answer(q),  // call your code directly\n\n  thresholds: { minAbstain: 0.9, maxFalseRefusal: 0.1 },\n};\n";
