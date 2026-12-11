/**
 * Test-suite generator. An LLM proposes questions; deterministic checks and a second, independent
 * LLM pass filter them, because a generated "unanswerable" question that the docs actually answer
 * would punish a correct app.
 *
 *   answerable      facts must be copied VERBATIM from the source passage (checked with string match)
 *   false_premise   the true fact it contradicts must appear verbatim in the passage (becomes acceptIfIncludes)
 *   all unanswerable  BM25 retrieves the 5 most relevant passages from the WHOLE corpus and an LLM must
 *                   agree they do not answer the question; otherwise the question is dropped
 *
 * The output is marked reviewed:false. Read it, fix or delete cases, set reviewed:true, commit it.
 */
import { BM25 } from "./bm25.js";
import type { Corpus } from "./corpus.js";
import { type LLM } from "./llm.js";
import type { Suite } from "./suite.js";
export interface GenerateOptions {
    answerable?: number;
    perCategory?: number;
    seed?: number;
    /** independent model for the answerability check (defaults to the generator) */
    checker?: LLM;
    onLog?: (m: string) => void;
}
export declare function generateSuite(corpus: Corpus, llm: LLM, o?: GenerateOptions): Promise<Suite>;
/** Independent check: do the 5 most relevant passages in the whole corpus answer this question? */
export declare function answerable(llm: LLM, index: BM25, question: string): Promise<boolean>;
