import type { Chunk } from "./corpus.js";
export declare function tokenize(s: string): string[];
export interface Hit {
    chunk: Chunk;
    score: number;
}
/** Plain Okapi BM25 (k1=1.2, b=0.75). Small, dependency-free, good enough to validate questions. */
export declare class BM25 {
    private chunks;
    private k1;
    private b;
    private docs;
    private df;
    private avgdl;
    constructor(chunks: Chunk[], k1?: number, b?: number);
    private idf;
    search(query: string, k?: number): Hit[];
}
