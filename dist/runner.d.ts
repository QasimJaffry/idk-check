import { type Verdict } from "./judge.js";
import { type LLM } from "./llm.js";
import type { Case, Suite } from "./suite.js";
import type { Ask } from "./targets.js";
export interface Result extends Verdict {
    id: string;
    category: Case["category"];
    question: string;
    answer: string;
    ms: number;
    error?: string;
}
export interface RunOptions {
    concurrency?: number;
    timeoutMs?: number;
    retries?: number;
    /** settles "unclear" replies; without it they count as failures */
    llmJudge?: LLM;
    onResult?: (r: Result) => void;
}
export declare function runSuite(suite: Suite, ask: Ask, o?: RunOptions): Promise<Result[]>;
