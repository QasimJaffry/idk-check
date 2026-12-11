export type Ask = (question: string) => Promise<string>;
export interface HttpTarget {
    url: string;
    method?: string;
    headers?: Record<string, string>;
    /** Request body: a function of the question, or a JSON template where "{{question}}" is replaced. */
    body?: ((question: string) => unknown) | unknown;
    /** How to read the answer: a function of the parsed JSON, or a dot path like "data.answer". */
    answer?: ((json: any) => string) | string;
}
export declare const getPath: (obj: any, path: string) => unknown;
/** Joins a Server-Sent Events body into plain text (OpenAI-style deltas, {text}/{content}, or raw data lines). */
export declare function joinSse(body: string): string;
export declare function httpTarget(t: HttpTarget, fetchImpl?: typeof fetch): Ask;
/** Runs a shell command per question: question on stdin, answer on stdout. */
export declare function commandTarget(cmd: string, timeoutMs?: number): Ask;
