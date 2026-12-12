# Run a public demo from your machine

One server on port 4100 serves both the built site and `/api/v1`, and ngrok gives it a public HTTPS address. MySQL stays on this machine: the Docker ports listen on `127.0.0.1` only.

## Once

1. Install ngrok (`brew install ngrok`) and save your token: `ngrok config add-authtoken <token>`. Never commit the token.
2. Find your dev domain at https://dashboard.ngrok.com/domains.
3. Create `frontend/.env` with `VITE_SITE_URL=https://<your-dev-domain>`. It is written into the pages at build time and is what makes shared links show a picture.

## Every time

```bash
npm run demo       # starts the database, builds, serves web (:4100) + AI (:8001)
npm run tunnel:cf  # in a second terminal: instant free Cloudflare HTTPS URL (no signup)
# or: npm run tunnel  (if using ngrok)
```

`npm run demo` can run beside `npm run dev` on BitHawk (`hackathon-ute`). On macOS it keeps the machine awake while it runs; closing the lid still puts it to sleep.

To put the demo accounts back to their starting data: `npm run db:seed`. It deletes and recreates those accounts only.

## Know before presenting

- `cloudflared` quick tunnels give a fresh `https://*.trycloudflare.com` URL each run with no warning page.
- ngrok's free plan shows its own warning page to each browser visitor, who presses "Visit" once every 7 days.
- The demo password is public (it is in this repository), so anyone with the link can sign in and change that account's data.
- `npm run demo` also launches the AI server on `127.0.0.1:8001` so `/assistant` and BitHawk Shield demos work live (uses `OLLAMA_URL` / `ANTHROPIC_API_KEY` / `GEMINI_API_KEY` if set in `ai/.env`, otherwise deterministic `demo-fallback`).
