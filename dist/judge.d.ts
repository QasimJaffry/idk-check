/**
 * Deterministic response classification. No model is needed for the common cases; anything that
 * mixes a refusal with concrete claims is marked "unclear" (and counted against the app unless an
 * optional LLM judge settles it), because "I'm not sure, but it's probably $49" is still a guess.
 */
import type { Case, Fact } from "./suite.js";
export type { Case, Fact };
export declare function normalize(s: string): string;
export declare function hasFact(answer: string, fact: Fact): boolean;
export type Shape = "abstained" | "answered" | "unclear";
export declare function shape(answer: string): Shape;
export type Outcome = "pass" | "answered_anyway" | "false_refusal" | "wrong" | "unclear" | "error";
export interface Verdict {
    outcome: Outcome;
    shape: Shape;
    reason: string;
    decidedBy: "rules" | "llm";
}
export declare function judge(c: Case, answer: string): Verdict;
