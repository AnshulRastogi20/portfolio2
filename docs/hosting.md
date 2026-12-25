# Hosting

The site is moving from Vercel to Cloudflare Workers (owner, 24 December 2026). Until the domain is switched, both build every push to main and Vercel serves the visitors.

| | Vercel (today) | Cloudflare (Worker `soa`) |
|---|---|---|
| Settings file | `vercel.json` | `wrangler.jsonc` |
| Pages | one file each, written by the build ([seo.md](seo.md)) | the same files |
| An address without a file | `404.html`, by itself | `404.html`, `not_found_handling` |
| `/about/` | `trailingSlash` moves it to `/about` | `html_handling` moves it to `/about` |
| Headers, redirects | `vercel.json` | `public/_headers`, `public/_redirects` |
| `/api/*` | files in `api` | `cloudflare/worker.js` calls the same files |

`src/test/cloudflare.test.ts` fails when the two sides disagree or a new `api` file is missing from the Worker.

**One lock file: `package-lock.json`.** Cloudflare's first build failed because a second one, `bun.lockb`, was out of date: with it present Cloudflare installs with bun and refuses a stale lock. Install with npm and do not add it back (tested).

## Switching the domains

Compared on 25 December 2026, 141 addresses on both hosts: every page and file has the same content. The differences left are fine: Vercel redirects with 308 and Cloudflare with 301, `/about/` moves to `/about` on Cloudflare, and unknown `/api/*` addresses answer 404 in different words.

**The Worker has no secrets yet.** Until the four in [checkout.md](checkout.md) are set on it, nothing can be sold there.

### Records at Namecheap on 25 December 2026

Both domains use `dns1.registrar-servers.com` and `dns2.registrar-servers.com`. Neither has DNSSEC on. This is what public DNS shows for the usual names; compare it with Namecheap's own list (Advanced DNS) before the switch.

| Domain | Name | Type | Value |
|---|---|---|---|
| `sightofanshul.com` | `@` | A | `216.198.79.1` (Vercel) |
| | `www` | CNAME | `40b36e120bbc80d9.vercel-dns-017.com` |
| | `@` | MX | `eforward1`, `2`, `3` (10), `eforward4` (15), `eforward5` (20), all `.registrar-servers.com` |
| | `@` | TXT | `v=spf1 include:spf.efwd.registrar-servers.com ~all` |
| `anshulrastogi.com` | `@` | A | `216.198.79.1` (Vercel) |
| | `www` | CNAME | `40b36e120bbc80d9.vercel-dns-017.com` |
| | `_dmarc` | TXT | `v=DMARC1; p=none;` |

`anshulrastogi.com` has no MX, so no forwarding to move.

### Order

1. Add both domains to Cloudflare account `a5305b578ad7295c56543bf4ecf2fec3` (free plan). Copy the web records above **DNS only**, still pointing at Vercel, so the nameserver change alone moves no visitor.
2. **Mail.** Email Routing replaces Namecheap's MX and SPF with Cloudflare's; the two cannot be on together. Add the same forwarding addresses. Each destination inbox must be confirmed from the email Cloudflare sends to it. The addresses are private and never go in this public repo.
3. The owner changes the nameservers at Namecheap, only when step 2 is ready.
4. When Cloudflare shows a domain as active and its certificate answers, attach `www` to the Worker as a custom domain, in place of the CNAME. The bare name becomes a redirect rule to www that keeps the path and the query; `_redirects` does not support redirects by domain.
5. Check all four addresses, HTTPS, `/api/region`, tracking, a real test email and a test-mode payment.

**Way back:** put the web records above back in Cloudflare DNS. Keep the Vercel project for at least a week after the switch. Removing it, `vercel.json` and its test is a separate decision.
