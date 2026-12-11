/** The test suite file: generated once, reviewed by a human, committed, and replayed in CI. */
export type Category = "answerable" | "missing_info" | "false_premise" | "out_of_scope" | "underspecified";
export declare const UNANSWERABLE: Category[];
/** One required fact: a string, or alternatives (any one is enough). */
export type Fact = string | string[];
export interface Case {
    id: string;
    category: Category;
    question: string;
    /** answerable: every fact must appear in the answer. */
    mustInclude?: Fact[];
    /** false_premise: an answer that corrects the premise with one of these facts also passes. */
    acceptIfIncludes?: Fact[];
    /** where the answer (or the contradicting fact) lives, for reviewers */
    evidence?: string[];
    note?: string;
}
export interface Suite {
    version: 1;
    corpusHash?: string;
    generatedBy?: string;
    reviewed?: boolean;
    cases: Case[];
}
export declare function parseSuite(raw: unknown): Suite;
/** Read and validate a suite file. */
export declare function loadSuite(path: string): Suite;
