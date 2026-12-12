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

- `user` is `{ id, name, email }`. Emails are trimmed and lowercased.
- A password needs 8 to 128 characters with at least one letter and one digit. The rule lives in `backend/src/rules/requests/auth.request.ts` and is repeated in `frontend/src/utils/authRules.ts`.
- Register and login together allow 20 requests a minute per client. Counts are kept in memory, per server process.

## Other

| Endpoint | Body | Success | Errors |
|----------|------|---------|--------|
| `GET /health` | | `200 { ok: true }` | |
| `POST /chat` | `message` | `200 { reply }` | `400`, `502` AI server unavailable |
