export interface Chunk {
    id: string;
    file: string;
    text: string;
}
/** Split text into paragraph-aligned chunks of roughly `target` characters. */
export declare function chunkText(text: string, target?: number): string[];
export interface Corpus {
    root: string;
    chunks: Chunk[];
    /** Hash of all file contents: lets a saved suite detect that the docs changed. */
    hash: string;
}
export declare function loadCorpus(root: string, target?: number): Corpus;
