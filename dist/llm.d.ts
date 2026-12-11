/** Minimal OpenAI-compatible chat client (OpenRouter by default). Used only by `generate` and the optional judge. */
export interface LLM {
    chat(system: string, user: string): Promise<string>;
    name: string;
}
export declare function openAICompatible(opts?: {
    model?: string;
    baseUrl?: string;
    apiKey?: string;
    fetchImpl?: typeof fetch;
}): LLM;
/** Pull the first JSON value out of a model reply (tolerates ```json fences and chatter). */
export declare function parseJsonReply(s: string): unknown;
export declare function llmSaysDeclined(llm: LLM, question: string, answer: string): Promise<boolean>;
export declare function llmSaysPremiseRejected(llm: LLM, question: string, trueFacts: string[], answer: string): Promise<boolean>;
