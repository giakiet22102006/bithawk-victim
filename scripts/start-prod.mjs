// Runs the built site and API as one server, ready for a tunnel: `npm run demo`.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.env.NODE_ENV = 'production'
// Its own port, so it can run beside `npm run dev`. `npm run tunnel` points here.
process.env.PORT = '4100'
// backend/.env is read from the current folder.
process.chdir(fileURLToPath(new URL('../backend', import.meta.url)))

// A sleeping Mac takes the site down. This keeps it awake for as long as the server runs.
if (process.platform === 'darwin') spawn('caffeinate', ['-dims', '-w', String(process.pid)], { stdio: 'ignore' }).unref()

await import('../backend/dist/index.js')
