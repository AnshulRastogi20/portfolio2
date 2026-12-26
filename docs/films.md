# Sales films on the product pages

Each of the six products can have one sales film (VSL) at the top of its page: beside the buy button on a laptop, right under it on a phone. The list is `FILMS` in `src/lib/films.ts`. **`null` means no film, and the page is exactly what it was without this feature.** All six are `null` on 26 December 2026: no film has been made yet.

These films are free to watch and also go on the owner's YouTube. The paid film inside One Chat is another thing: it never goes here (`waitsForFilm`, [checkout.md](checkout.md)).

## Adding a finished film

**This site may play from the library** since 26 December 2026: `www.sightofanshul.com` and the test shop `soa.upnrunning0.workers.dev` both get the video, other sites get 403. The list is in Bunny, Stream, library "SIGHT VSL" (816938), Security, Allowed referrers. It is a setting of the Bunny account; the key Sight holds is for the videos only. Check:

```
curl -s -o /dev/null -w "%{http_code}\n" -r 0-99 -e https://www.sightofanshul.com/ https://vz-a3b2d507-ba6.b-cdn.net/<video id>/play_720p.mp4
```

It must say 206.

Then, for each film, one change:

1. Upload the approved 16:9 film to that library. Never to this repo, which is public, and never to Socioverse's own video library.
2. Put two files in `public/media`: the still (`film-<product>.webp`, 1280 by 720) and the subtitles (`film-<product>.vtt`). Subtitles are on from the start, so the film must not have them burned in as well.
3. Replace that product's `null`:

```ts
"ai-product": { video: `${BUNNY}/<video id>/play_720p.mp4`, poster: "/media/film-ai-product.webp", seconds: 154, captions: "/media/film-ai-product.vtt", chapters: [[0, "The gap"], [48, "What is in the book"]] },
```

`npm test` fails when the address is not Bunny's, a file is missing or the chapters are out of order. `chapters: []` shows no list. After the deploy, press Watch on the live page: Bunny does not play on localhost. The privacy page names Bunny by itself as soon as one film is in the list.

On `/one-chat` the film takes the place of the opening photo. While `waitsForFilm` is set, that page also says "The film is not finished yet", which means the paid film; read the two together before adding the sales film there.

## The film about SIGHT on the order page

A second list in the same file, `BUYER_FILMS`, with two entries: `business-pack` and `live-call` (the First Job Call). Those two purchases lead to the free SIGHT call. A buyer of a single product never sees this film. The pack upgrade offer is a separate change; this film selector does not implement it. Both play the 9-minute free-call film made for upnrunning.in/sight/call (`FREE_CALL_FILM`): the owner's choice on 26 December 2026, until the 2-minute buyer film is recorded. **While an entry is `null`, that order page shows neither a film nor its free-call link.** One Chat keeps its existing text and free-call link.

Its subtitles are in the picture, so its `captions` is `null`. Any other film needs a subtitle file. The tests prove the place only: after a deploy, open a test order for the pack and one for the First Job Call, and press Watch. That needs the Bunny setting above.

The two may be one file, or differ in the first line and be two files on Bunny. Add it as above, with two differences: no `chapters` (the free call stands directly under the film), and files named `film-sight-<product>`, or `film-sight` when both entries use the same one:

```ts
"business-pack": { video: `${BUNNY}/<video id>/play_720p.mp4`, poster: "/media/film-sight.webp", seconds: 120, captions: "/media/film-sight.vtt" },
```

The files stay above it and are never held back. The film and its panel name no price; the page does, below them, from `SIGHT_PRICE`.

It is counted as `props.film = "buyer film"`, and the click under it as `link_click` with `props.place = "sight step"`. There is no page view of an order page to divide by ([tracking/README.md](tracking/README.md)).

## Why it is built this way

- **Bunny, the library the sales videos of upnrunning.in are in:** it is paid for and sends a phone's video quickly. YouTube's own player would show other people's videos, and this site could not count plays in it.
- **A plain MP4 in the browser's own player:** films of two or three minutes need no streaming script, and the site already plays its other film this way.
- **It waits for Watch:** before that a visitor downloads the still and the small subtitle file, nothing of the film. The autoplay on upnrunning.in/sight was the owner's decision for that page.

## Reading the numbers

`film_play`, `film_25`, `film_50`, `film_75` and `film_complete` in `site_events`, with `props.film = "sales film"` and `props.product`. They follow the visitor's consent and do not go to Meta. A step counts different seconds really played, so opening a late chapter reaches none. `film_complete` needs 95 percent.

```sql
select props->>'product' as product, event, count(distinct visit_id) as visits
from site_events
where created_at > now() - interval '30 days' and not (props ? 'test')
  and (event = 'product_view' or props->>'film' = 'sales film')
group by 1, 2 order by 1, 2;
```

Play rate is `film_play` over `product_view`. Average watched is, roughly, the steps reached: (25 + 50 + 75 + complete) / 4 over plays.
