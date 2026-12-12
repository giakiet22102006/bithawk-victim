# Database schema

MySQL through Prisma. The source of truth is `backend/prisma/schema.prisma`; run `npm run db:push` after changing or pulling it.

| Table | Holds | Notes |
|-------|-------|-------|
| `users` | Account, `monthly_income`, `extra_payment` | Passwords are scrypt hashes |
| `sessions` | Signed-in browsers | Stores only the hash of the cookie's token, expires after 30 days |
| `debts` | One row per debt | Deleted with its user |
| `payments` | Recorded payments | Deleted with its debt. `debts.balance` is updated in the same transaction |

Amounts are whole VND kept in `DOUBLE` columns, because they can exceed a 32-bit integer.
