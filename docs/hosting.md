# Hosting

The site is moving from Vercel to Cloudflare Workers (owner, 24 December 2026). Until the domain is switched, both build every push to main and Vercel serves the visitors.

| | Vercel (today) | Cloudflare (Worker `soa`) |
|---|---|---|
| Settings file | `vercel.json` | `wrangler.jsonc` |
| Pages | rewrite to `index.html` | `not_found_handling` |
| Headers, redirects | `vercel.json` | `public/_headers`, `public/_redirects` |
| `/api/*` | files in `api` | `cloudflare/worker.js` calls the same files |

`src/test/cloudflare.test.ts` fails when the two sides disagree or a new `api` file is missing from the Worker.

**One lock file: `package-lock.json`.** Cloudflare's first build failed because a second one, `bun.lockb`, was out of date: with it present Cloudflare installs with bun and refuses a stale lock. Install with npm and do not add it back (tested).

## Switching the domain

1. The Worker's build is green and its `workers.dev` address works, payment settings included ([checkout.md](checkout.md)). They are set as secrets on the Worker.
2. Add `sightofanshul.com` to Cloudflare. **Mail first:** the domain forwards email through Namecheap (MX `eforward1..5.registrar-servers.com`), which stops when the nameservers leave Namecheap. Turn on Cloudflare Email Routing with the same addresses before the switch.
3. Change the nameservers at Namecheap, then attach `www.sightofanshul.com` and `sightofanshul.com` to the Worker, the bare name redirecting to www. `anshulrastogi.com` also points at Vercel and needs the same.
4. Check the live pages, `/api/region` and a payment test. Then remove the Vercel project, `vercel.json` and its test.
