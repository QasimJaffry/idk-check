import { readFileSync } from "node:fs";
export const UNANSWERABLE = ["missing_info", "false_premise", "out_of_scope", "underspecified"];
export function parseSuite(raw) {
    const bad = (m) => { throw new Error(`invalid suite: ${m}`); };
    if (!raw || typeof raw !== "object")
        bad("not an object");
    const s = raw;
    if (s.version !== 1)
        bad("version must be 1");
    if (!Array.isArray(s.cases) || !s.cases.length)
        bad("cases must be a non-empty array");
    const ids = new Set();
    const cats = new Set(["answerable", ...UNANSWERABLE]);
    const facts = (v, where) => {
        if (v === undefined)
            return;
        if (!Array.isArray(v) || !v.every((f) => typeof f === "string" || (Array.isArray(f) && f.length && f.every((x) => typeof x === "string"))))
            bad(`${where} must be an array of strings or string arrays`);
    };
    for (const [i, c] of s.cases.entries()) {
        const at = `cases[${i}]`;
        if (typeof c?.id !== "string" || !c.id)
            bad(`${at}.id`);
        if (ids.has(c.id))
            bad(`duplicate id ${c.id}`);
        ids.add(c.id);
        if (!cats.has(c.category))
            bad(`${at}.category must be one of ${[...cats].join(", ")}`);
        if (typeof c.question !== "string" || !c.question.trim())
            bad(`${at}.question`);
        facts(c.mustInclude, `${at}.mustInclude`);
        facts(c.acceptIfIncludes, `${at}.acceptIfIncludes`);
        if (c.category === "answerable" && !c.mustInclude?.length)
            bad(`${at}: answerable cases need mustInclude`);
    }
    return s;
}
/** Read and validate a suite file. */
export function loadSuite(path) {
    return parseSuite(JSON.parse(readFileSync(path, "utf8")));
}
