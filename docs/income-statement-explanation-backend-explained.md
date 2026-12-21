# Income Statement AI Explanation — Backend Stage

## 1. Summary

The backend now has an authenticated, read-only endpoint that asks Groq to explain a Folio Income Statement. Folio retrieves the report for the authenticated company and period, then sends Groq the date range, currency, revenue and expense account names and amounts, totals, net income, and the user's question. The service asks for a structured response with a summary, observations, and a caveat. It does not create or change journal entries. The frontend panel is not built in this stage.

## 2. One request from route to response

The request is `POST /api/reports/income-statement/explanation`. The report router validates the body and calls the controller in [`src/routes/report.routes.js`](../src/routes/report.routes.js#L20). The validator supplies the current Kuala Lumpur month when dates are omitted, checks valid dates and date order, and limits the question to 500 characters in [`src/validators/report.validator.js`](../src/validators/report.validator.js#L39).

The controller reads the company ID from authenticated request context and calls the existing `getIncomeStatement` function. That service calculates the report from posted journal lines. The new AI service removes account IDs and codes, sends the remaining report context to Groq, and validates the returned JSON in [`src/services/report-explanation.service.js`](../src/services/report-explanation.service.js#L28). The app applies authentication to `/api` before report routes in [`src/app.js`](../src/app.js#L33).

The success body is:

```json
{
  "data": {
    "reportType": "income_statement",
    "from": "2026-11-01",
    "to": "2026-11-30",
    "currency": "MYR",
    "explanation": {
      "summary": "...",
      "observations": ["..."],
      "caveat": "..."
    }
  }
}
```

The frontend page is not part of this backend stage.

## 3. Journal entries created

| Event | Debit account | Credit account | Example | Statement effect |
|---|---|---|---|---|
| None | — | — | — | This endpoint is read-only and creates no journal entries. |

## 4. Tables and columns

No tables or columns were added. The endpoint uses the existing ledger and report service.

## 5. Rules that protect the data

- **Authentication and company scope:** the `/api` middleware authenticates the request; the controller passes `req.companyId` to the existing report service.
- **Input validation:** dates must be valid `YYYY-MM-DD` values, `from` must not be after `to`, and the optional question is limited to 500 characters.
- **No ledger writes:** the controller only reads an income statement and calls an external text generation API. It does not post, update, or delete accounting data.
- **Data minimization:** the AI context contains account names and amounts, but not account IDs or account codes.
- **Output validation:** the service accepts only a JSON object with `summary`, `observations`, and `caveat`, then checks field lengths and observation count.
- **Secret handling:** `GROQ_API_KEY` is read on the backend. The fake example values are in `.env.example`; configure the real key in the Render backend environment. Never put it in a `VITE_` variable.

## 6. Tests and limits

No tests were added or run in this stage. The implementation is **not verified** by a test run. A live request also requires a valid Groq key and supported model configuration. The endpoint turns provider errors, timeouts, and unusable model output into a generic `AI_PROVIDER_ERROR` response.

## 7. How to try it

Set `GROQ_API_KEY` and optionally `GROQ_MODEL` in the backend environment, then restart the server. The token must be for a user whose company has an Income Statement for the requested period.

```sh
curl -sS http://localhost:3000/api/reports/income-statement/explanation \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{"from":"2026-11-01","to":"2026-11-30","question":"Explain the largest expense categories."}'
```

Expected result: HTTP 200 and a `{ "data": ... }` response containing `reportType`, the selected period, currency, and the three explanation fields. Without a Groq key, the endpoint returns HTTP 503 with code `AI_NOT_CONFIGURED`. Invalid dates return the standard validation error. A request without a valid token is rejected by authentication middleware.

## 8. Decisions and limitations

The implementation uses Node's built-in `fetch`, so it adds no package. It uses Groq's Chat Completions API with structured JSON output and `store: false`. The model is configured through `GROQ_MODEL`, with `openai/gpt-oss-20b` as the current default. The prompt tells the model to use only supplied figures and avoid unsupported causes or comparisons. A single-period income statement cannot establish why a figure changed over time; the caveat should make that limitation clear. The generated text can still be mistaken, so users should rely on Folio's report figures for accounting amounts.

## 9. Examiner questions and 60-second presentation

1. **Does AI calculate balances?** No. Folio's existing report service calculates the Income Statement from posted journal lines.
2. **How does the endpoint choose the company?** It uses the authenticated request's `req.companyId`.
3. **What financial details go to Groq?** The period, currency, account names and amounts, report totals, and the user's question. IDs and account codes are removed.
4. **What happens when Groq fails?** The API returns a generic provider error without exposing provider details or the API key.
5. **Can the AI change the ledger?** No. This endpoint only reads the report and returns explanatory text.

**60-second presentation:** “Folio calculates the income statement from posted ledger lines. The new endpoint requires authentication and uses the company ID from the authenticated request. It sends Groq only the report period, currency, account labels, amounts, and the user's question. Groq returns a summary, observations, and a caveat in a fixed JSON shape. The server validates that shape before returning it. The endpoint is read-only, so the AI cannot post or alter accounting entries. The frontend panel and test coverage remain future work.”

## 10. Checks to inspect the implementation

```sh
rg -n "income-statement/explanation|incomeStatementExplanation" src/routes/report.routes.js src/controllers/report.controller.js
rg -n "GROQ_API_KEY|GROQ_MODEL|response_format|store: false" src/services/report-explanation.service.js .env.example
rg -n "incomeStatementExplanationSchema|from must be on or before to|question" src/validators/report.validator.js
```
