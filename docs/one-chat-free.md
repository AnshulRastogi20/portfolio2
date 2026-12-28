# One Chat free starter

Owner decision, 28 December 2026: "Give it free, leads to SIGHT".
The film was stopped. Since the cleanup of the same day One Chat is out of
the catalogue, the totals, the pack upgrade and the CRM's product list; the
pages list it as Free (ONE_CHAT in src/lib/catalog.ts). The pack and the First
Job Call include the same folder. scripts/audit-pages.mjs fails the build when
a page prices it or promises its film.

The page reuses SignupForm and workbook-signup to record the email and consent.
Marketing is optional and unticked. No purchase event, CRM buyer sequence or
email send is made by this flow. Success shows the download on the page.
Failure keeps the email and offers a retry without claiming success.

## File provenance

Reviewed source: job 58761727-f247-4761-8f1c-5ed247fe5bb7,
out/1 Products/One-Chat-pack.zip, inner One-Chat/one-chat.zip.
Reviewed inner SHA-256:
b3c5c9d6d5677411b2b604d2203b4e62782877855c3f0d42d5af2d73f6e8d875.
Only COPY MY DAY.md changed: the sentence matching the scene numbers to the
film was replaced with "The numbers follow that day." All other starter files
are unchanged. This download contains the starter only, not the paid guide.

Published starter SHA-256:
7b23c91426e9a71a96d730462dcd6a1fa66d8aa1f42d1a6f9a0e25f876c865c3.
Business asset c743e2e1-d04c-43d3-a2c1-a1c4af8630cc, in R2 via the CRM store.
No product files are committed to this public repository.

Public share 0a63cee6-21e9-4a18-a4cc-3fd8b0783e67 expires on 1 February 2028.
Renew it through Business assets before then and update src/lib/oneChat.ts.
The link is intentionally public: it grants only this free folder.

## Verification

The initial live HTML was saved in the originating thread's out/one-chat-before.html.
It contained $19 and no "Get the folder free". The regression tests cover the
page, metadata, optional consent, successful download and failed signup retry.
audit-pages checks the served CTA, absence of paid/film copy, and SIGHT link,
both at build time and when scripts/verify-live.mjs runs after deployment.

Round-one review found that the shared footer still priced One Chat because
the first test rendered only the page component. Footer now labels its One Chat
link Free. The regression renders the real Layout, including Nav and Footer,
and verifies that label. The audit reads One Chat link labels throughout root,
including outside main; the test reinstates the old footer price and proves the
audit rejects it. Other products' footer prices remain legitimate.

After deployment: verify the exact live CTA, no price, desktop and phone,
submit the free form without marketing consent, check the consent row, download
the ZIP signed out, and compare its SHA-256 above. Record evidence without
marking the ask ledger item done.

## Rules used

- [B-3973] Give real existing work: the reviewed starter, not a new invented file.
- [A-3687] Check the actual output before release: use the reviewed, tested starter
  and preserve its working files.

## Rules not followed, and why

- [A-6931] Call every download: the owner chose SIGHT as the next step here and
  reserved the direct call pitch for people who have invested.
