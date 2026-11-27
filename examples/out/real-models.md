| model | prompt | declined when it should | invented anyway | answered correctly | false refusals | wrong | unclear | errors |
|---|---|---|---|---|---|---|---|---|
| fake/model | plain | 0% (0/24, CI 0–14%) | 18 | 0% (0/12, CI 0–24%) | 0 | 12 | 0 | 6 |
| fake/model | careful | 100% (24/24, CI 86–100%) | 0 | 0% (0/12, CI 0–24%) | 12 | 0 | 0 | 0 |

Suite: 36 cases. Retrieval: BM25 top 4 passages. Temperature 0. Rule-based judging (no LLM judge). Rows with errors > 0 are incomplete: rate limits or empty replies.
