# Hosting

The site runs on Cloudflare Workers since 25 December 2026 (owner's decision, 24 December). Vercel still builds every push to main and is kept only as the way back.

| | Vercel (way back) | Cloudflare (Worker `soa`, live) |
|---|---|---|
| Settings file | `vercel.json` | `wrangler.jsonc` |
| Pages | one file each, written by the build ([seo.md](seo.md)) | the same files |
| An address without a file | `404.html`, by itself | `404.html`, `not_found_handling` |
| `/about/` | `trailingSlash` moves it to `/about` | `html_handling` moves it to `/about` |
| Headers, redirects | `vercel.json` | `public/_headers`, `public/_redirects` |
| `/api/*` | files in `api` | `cloudflare/worker.js` calls the same files |
| Videos in `/media` | parts of a file, by itself | `cloudflare/worker.js` sends the part asked for (206). Static assets send only whole files, which Safari does not play. `scripts/verify-live.mjs` checks it |

`src/test/cloudflare.test.ts` fails when the two sides disagree or a new `api` file is missing from the Worker.

**One lock file: `package-lock.json`.** Cloudflare's first build failed because a second one, `bun.lockb`, was out of date: with it present Cloudflare installs with bun and refuses a stale lock. Install with npm and do not add it back (tested).

**Payment secrets** are set on the Worker through Sight (Environments, personal-website, Cloudflare Worker soa); which ones, and what each address uses: [checkout.md](checkout.md). The Worker also answers at `soa.upnrunning0.workers.dev`, which is the test shop.

## Domains

Both domains are in Cloudflare account `a5305b578ad7295c56543bf4ecf2fec3` (free plan). Namecheap is only the registrar: DNS is changed in Cloudflare.

| Address | What happens |
|---|---|
| `www.sightofanshul.com` | Workers route `www.sightofanshul.com/*` to `soa` |
| `sightofanshul.com` | redirect rule, 301 to www, keeps the path and the query |
| `anshulrastogi.com`, `www.anshulrastogi.com` | the same, to `www.sightofanshul.com` |

- **www is a route, not a custom domain.** The old Vercel CNAME stays behind it, proxied: the route needs a proxied record, and it is the way back.
- **The route is set in Cloudflare, not in `wrangler.jsonc`.** With no `routes` in that file a deploy leaves it alone (read in Wrangler 4.177). If you ever add `routes` there, list this one too, because the file then wins.
- **Set on the `sightofanshul.com` domain, not in this repo:** Always Use HTTPS on; the HTTPS-only header (`max-age=63072000`), which also covers `/api/*`; Email Address Obfuscation off, because it rewrites addresses inside the pages.
- `_redirects` does not support redirects by domain, so those are rules in Cloudflare.

### Mail

- `sightofanshul.com`: Email Routing with a catch-all rule. Its MX, SPF and DKIM records are Cloudflare's. The inbox is private and never goes in this public repo. A test mail was forwarded and arrived on 25 December 2026, 16:33 IST.
- `updates.anshulrastogi.com`: Resend, used for alert mail. **Never remove its records; Cloudflare's import had missed them:** MX on `updates`, MX and TXT on `send.updates`, TXT on `resend._domainkey.updates`.

### Way back

Do both steps, in this order. Mail and the redirects do not change.

1. Delete the Workers route. Vercel serves www again, still through Cloudflare.
2. Right after, set the `www` CNAME to **DNS only**. While it is proxied, Vercel sees Cloudflare's address instead of the visitor's, so the country, the tracking consent and the currency can be wrong.

Then check that `https://www.sightofanshul.com` opens without a certificate warning, that it answers `Server: Vercel`, and that `/api/region` gives your own country. While www is on Cloudflare, Vercel may not be able to renew its certificate; if it has run out, renew it in Vercel before step 1.

To return to Cloudflare: add the route first, then set the CNAME to proxied.

Keep the Vercel project until at least 1 January 2027. Removing it, `vercel.json` and its test is a separate decision.

If the nameservers ever go back to Namecheap, these are the records it had:

| Domain | Name | Type | Value |
|---|---|---|---|
| both | `@` | A | `216.198.79.1` |
| both | `www` | CNAME | `40b36e120bbc80d9.vercel-dns-017.com` |
| `sightofanshul.com` | `@` | MX | `eforward1`, `2`, `3` (10), `eforward4` (15), `eforward5` (20), all `.registrar-servers.com` |
| | `@` | TXT | `v=spf1 include:spf.efwd.registrar-servers.com ~all` |
| `anshulrastogi.com` | `_dmarc` | TXT | `v=DMARC1; p=none;` |

The four Resend records are needed there too; copy their values from Cloudflare.

### Moving another domain

- Email Routing can only be turned on once the domain is active, and not while another provider's MX records are there.
- Before changing nameservers, ask the old and the new ones for every record, subdomains included, and compare.
- Afterwards run `node scripts/verify-live.mjs`.
