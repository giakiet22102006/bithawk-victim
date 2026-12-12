# Database schema

MySQL through Prisma. The source of truth is `backend/prisma/schema.prisma`; run `npm run db:push` after changing or pulling it.

| Table | Holds | Notes |
|-------|-------|-------|
| `users` | Account, `monthly_income`, `extra_payment` | Passwords are scrypt hashes |
| `sessions` | Signed-in browsers | Stores only the hash of the cookie's token, expires after 30 days |
| `debts` | One row per debt | Deleted with its user |
| `payments` | Recorded payments | Deleted with its debt. `debts.balance` is updated in the same transaction |

Amounts are whole VND kept in `DOUBLE` columns, because they can exceed a 32-bit integer.

## Demo data

`npm run db:seed` creates these accounts, with debts and payment history dated relative to today. Run it again to refresh the dates: only these accounts are deleted and recreated. The shared password is `DEMO_PASSWORD` in `backend/src/scripts/seed.ts`. It is public, so the script refuses any database that is not on this machine.

| Email | Shows |
|-------|-------|
| `demo@finsight.test` | Five debts of every type: one paid this month, one cleared, an extra payment plan |
| `canhbao@finsight.test` | An overdue payment and debt payments above 35% of income |
| `hetno@finsight.test` | Every debt cleared |
| `moi@finsight.test` | A new account with no debts |
