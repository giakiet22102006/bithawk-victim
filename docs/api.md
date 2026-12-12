# API reference (`/api/v1`)

Errors always look like `{ "error": { "message": string, "details"?: unknown } }`. Messages are in Vietnamese and safe to show, except `400`, whose `details` list the invalid fields.

## Accounts

Signing in sets the `finsight_session` cookie (30 days, `HttpOnly`, `SameSite=Lax`, `Secure` in production). The database stores only a hash of its token. Passwords are hashed with scrypt.

| Endpoint | Body | Success | Errors |
|----------|------|---------|--------|
| `POST /auth/register` | `name`, `email`, `password` | `201 { user }`, signed in | `400`, `409` email taken, `429` |
| `POST /auth/login` | `email`, `password` | `200 { user }`, signed in | `400`, `401` wrong email or password, `429` |
| `GET /auth/me` | | `200 { user }`, `user` is `null` for guests | |
| `POST /auth/logout` | | `204`, ends this session only | |

- `user` is `{ id, name, email, monthlyIncome, extraPayment }`. Emails are trimmed and lowercased.
- A password needs 8 to 128 characters with at least one letter and one digit. The rule lives in `backend/src/rules/requests/auth.request.ts` and is repeated in `frontend/src/utils/authRules.ts`.
- Register and login together allow 20 requests a minute per client. Counts are kept in memory, per server process.

## Settings

| Endpoint | Body | Success | Errors |
|----------|------|---------|--------|
| `PATCH /users/me` | `monthlyIncome?` (or `null`), `extraPayment?` | `200 { user }` | `400`, `401` |

## Debts

Every endpoint needs a signed-in user (`401` otherwise) and only reaches that user's debts (`404` otherwise). Amounts are whole VND, rates are yearly in %.

| Endpoint | Body | Success | Errors |
|----------|------|---------|--------|
| `GET /debts?page&limit` | | `200 { items, page, total }`, oldest first, `limit` up to 100 | `400` |
| `POST /debts` | debt | `201 { debt }` | `400`, `409` over 100 debts |
| `PUT /debts/:id` | debt | `200 { debt }` | `400`, `404` |
| `DELETE /debts/:id` | | `204`, with its payments | `404` |
| `POST /debts/:id/payments` | `amount?`, `paidOn` (`YYYY-MM-DD`) | `201 { debt }` | `400`, `404`, `409` already cleared, more than owed, or changed meanwhile |

- A debt has `type` (`CREDIT_CARD`, `LOAN`, `PAY_LATER`, `OTHER`), `name`, `lender`, `originalAmount`, `balance`, `annualRate`, `minPayment` and `dueDay`. A `LOAN` also has `termMonths`, `upfrontFeeRate` and `isFlatRate`.
- Responses add `id`, `createdAt`, the latest 12 `payments` and `payoffAmount`, what clears the debt today.
- Interest is added when a payment is recorded, once per calendar month. Skipped months count, the month the debt was entered in does not, because a balance copied from a statement already includes it.
- Leave `amount` out to clear the debt to the last dong.
- The flat-rate conversion in `backend/src/utils/debtMath.ts` is repeated in `frontend/src/utils/finance.ts` for the live preview.

## Other

| Endpoint | Body | Success | Errors |
|----------|------|---------|--------|
| `GET /health` | | `200 { ok: true }` | |
| `POST /chat` | `message` (max 2000 characters), signed in | `200 { reply }` | `400`, `401`, `429` over 20 a minute, `502` AI server unavailable |
