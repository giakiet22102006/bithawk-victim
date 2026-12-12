# Run a public demo from your machine

One server on port 4100 serves both the built site and `/api/v1`, and ngrok gives it a public HTTPS address. MySQL stays on this machine: the Docker ports listen on `127.0.0.1` only.

## Once

1. Install ngrok (`brew install ngrok`) and save your token: `ngrok config add-authtoken <token>`. Never commit the token.
2. Find your dev domain at https://dashboard.ngrok.com/domains.
3. Create `frontend/.env` with `VITE_SITE_URL=https://<your-dev-domain>`. It is written into the pages at build time and is what makes shared links show a picture.

## Every time

```bash
npm run demo     # starts the database, builds, serves on http://localhost:4100
npm run tunnel   # in a second terminal: opens the public address
```

`npm run demo` can run beside `npm run dev`. On macOS it keeps the machine awake while it runs; closing the lid still puts it to sleep.

To put the demo accounts back to their starting data: `npm run db:seed`. It deletes and recreates those accounts only.

## Know before presenting

- ngrok's free plan shows its own warning page to each browser visitor, who presses "Visit" once every 7 days.
- The free plan allows 1 GB of data and 20,000 requests a month.
- The demo password is public (it is in this repository), so anyone with the link can sign in and change that account's data.
- The AI server is not needed: the assistant in the app answers from scripts.
