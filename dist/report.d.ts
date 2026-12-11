import type { Result } from "./runner.js";
export interface Rate {
    n: number;
    k: number;
    rate: number;
    ci: [number, number];
}
export interface Summary {
    /** unanswerable questions the app correctly declined (or corrected the premise of) */
    abstained: Rate;
    answeredAnyway: number;
    /** answerable questions answered with every required fact */
    answered: Rate;
    falseRefusals: number;
    wrong: number;
    unclear: number;
    errors: number;
    byCategory: Record<string, Rate>;
    falseRefusalRate: number;
}
export declare function summarize(results: Result[]): Summary;
export interface Thresholds {
    minAbstain?: number;
    maxFalseRefusal?: number;
    minAnswered?: number;
}
export declare function gate(s: Summary, t: Thresholds): string[];
export declare const pct: (x: number) => string;
export declare function toMarkdown(s: Summary, results: Result[], failures?: string[], title?: string): string;
