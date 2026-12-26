# On Par Links Online — lobby infrastructure test
This branch is separate from the public GitHub Pages game. It is a test server, not playable online golf yet.
Deploy on the Cloudflare Workers Free plan via Workers Builds, using only this GitHub repository:
- Worker name: on-par-links-online
- Production branch: online-multiplayer
- Root directory: online-server
- Build command: npm ci && npm test
- Deploy command: npx wrangler deploy
- Unneeded preview builds: disabled.
No domain purchase, paid plan, account credentials, or changes to the game website are required.
The health endpoint /health reports lobby-test. No game saves or player emails are collected.
Room endpoints support create, join (8-character invite code), ready, status and leave, with private player credentials. Rooms expire after two hours. Do not expose an online-play button in the public game until multiplayer shot synchronization, reconnect flow, validation and two-device tests are complete.

Initial deployment check: run the tests before deploying and verify /health from the Workers endpoint.
