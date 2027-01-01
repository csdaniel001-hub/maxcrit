# MaxCrit (maxcrit.com): operations

Read this at the start of every session.

**Editorial rules live in one place: `docs/maxcrit-editorial-standard.md`** (adopted 2026-11-30). It is authoritative for everything about sourcing, accuracy, writing, formats, workflow, tiers and quality. This file covers only how the site is built and published. Superseded editorial documents are in `docs/archive/` for history; they carry no authority.

MaxCrit is an English mobile gaming site: News (newest first) and the Player Hub (evergreen pages with a "last checked" date). Built with Eleventy 3. The design is from 2026-12-29: `src/assets/css/rd.css` is the only stylesheet, `src/assets/js/rd.js` the only page script (the Genshin banner page adds its own two files).

## Front matter
Required: `title`, `seo_title` (30–60 chars), `summary` (120–160), `keyword`, `published_at` (UTC, set by Claude at actual publication), `genres` (one main genre from `genreNav.yml`; only multi-game roundups set `roundup: true` and may leave it empty), `platforms` (from `platformNav.yml`, only what the source confirms), `titles` (game slugs from `games.yml`), `sources` (one entry with `primary: true`), image fields. Hub pages also need `hub_type` (from `hubTypes.yml`). Optional: `type: short` or `type: feature`, `tldr`, `topics` (from `topicNav.yml`; `gacha` per the standard), `tier`, `review_by`, `status: reported`, `hands_on: true`, `top` (UTC time Claude picked it as the homepage top story; counts for 24 hours, latest pick wins. Choose by: how many people play the game, whether it changes something for them today, whether we have something others do not. No pick = newest story, labelled "Just in"). Dates on the site are shown in UTC.

## Images (no image, no publication)
Articles without `image` are dropped from the build automatically. Order of preference:
1. The announcement's own image (press kit, og:image of the source page): `node lib/images/fetch.js <slug> <image-url> "<Rights holder>" <source-page> "<alt>"`.
2. Official App Store screenshots: `node lib/images/appstore.js <slug> <app-store-id> "<Rights holder>" [index]`. Keeps landscape shots only, saves the best at 1600x900 and the rest in `img-candidates/<slug>/`.
- Minimum 1000 px wide. Credit the rights holder, never the site the image was found on.
- Never generate or draw a stand-in image. No fan art, no photos or likenesses of real people.
- New images arrive as `image_status: candidate`. Only a human sets `approved` after looking at them.
- In-article images (approved by Daniel 2026-12-19): list up to 3 under `figures:` (src, url, source, credit, alt, caption, status) and place each with `{% figure n %}` next to the paragraph it illustrates. Only official images from the article's own sources that show something the text can't (reward screens, maps, patch charts); never decoration, never the cover again. Same approval rule: `status: candidate` until Daniel says yes. `lib/check.js` enforces the rest. Captions are optional: add one only when it tells the reader something the picture alone doesn't (which item, which reward, what the numbers mean). No scene-setting prose, and never repeat where the image came from: the credit line already does that (Daniel, 2026-12-19).

## Article tables (Daniel, 2026-12-29)
- Markdown tables are redrawn at build time by `lib/tableviews.js` and `src/assets/css/tables.css`: plain type and space. No boxes, panels, plates, gradients, diamonds or ruled rows.
- Write a table only when it beats a sentence or a short list. Two independent lists never share a table: phones pair the rows.
- `src/_data/characterArt.yml` adds official portraits (312x416 webp in `src/assets/img/portraits/`) to a table when every row names a listed character. New portraits stay `status: candidate` until Daniel has seen them.

- Videos (approved by Daniel 2026-12-31, design with the play button in the middle included): one per article at most, only where moving pictures show something the text can't (new games, how-to steps, big update trailers), never on codes, dates, balance changes or short news. Front matter `video:` (id, title, channel, length, src, alt, optional caption and label, status) plus `{% video %}` after the answer. Official channels first; a creator's video only when it shows something the publisher doesn't. The still is our own file (`<slug>-video.jpg`), picked so the play button covers nothing important, nothing loads from YouTube before a tap, the YouTube page goes in `sources`, and the still needs Daniel's yes like any other image.

## Menus and data
- Sidebar: Home, Latest news, Games A–Z, Player Hub (hub types), Genres. A hub type or genre only appears once it has content.
- Top menu: `base.njk`, styles in `header.css`, the orange line in `src/_includes/header.js` (inlined). It rests on the section a page belongs to. The games button (desktop) lists the 24 most-covered games that have an icon; phones use the side menu.
- `games.yml` holds official store links for the "Get the game" box; store URLs must be the real listings. New games get a 128x128 webp icon in `src/assets/img/icons/`.
- `src/_data/releases.yml`: the release calendar (`/releases.html` and the homepage strip). Every story that gives a new game a release date or window adds a line; a moved date is changed here and in `games.yml`. Days taken from an App Store pre-order page get `store: true`; dates the publisher calls a placeholder stay out. Recheck store dates weekly. Once a game is out, set its `games.yml` status to "Live" after checking.
- `src/_data/timers.yml`: every batch adds each new exact, verified UTC deadline (event end, banner end, claim deadline) for the homepage "Events Ending Soon" panel. Local-time or unconverted server-time deadlines stay out.

## Cockpit design data (2026-12-28)
- `rd.css` holds the whole design (rules at the top of the file); `rd.js` runs countdowns, copy buttons, filters, the homepage slider, sidebar boxes, ads, the menu and cookie consent. Shared pieces (story card, icon corner, game info row, ad spots) are macros in `src/_includes/macros.njk`.
- "Games to try" slider: `src/_data/slider.yml`, only games people can play today. Sidebar boxes with a clock read `/side.json`, so article pages don't change with every batch.
- Ads: `{{ ad('ba') }}` banner, `ad('bx')` box, `ad('at')` slim banner under every article header (fixed 320x100 or 970x90 so the text stays on the first phone screen; Daniel, 2026-12-30), `ad('ae')` under the article card (fixed 728x90, 300x250 on phones; Daniel, 2026-12-30), in-article spots come from the `articleAds` transform. Google's side rails are the only Auto ads format in use. Never add the loader twice.
- Optional front matter: `lead: true` opens Latest news with that story while it is among the newest nine; `image_zoom: "92% 42%"` for art with a wide empty side in Features.
- `src/_data/hotbar.yml`: the HOT bar, exactly four pages. Review weekly; an entry whose page is out of date comes off. Changing it rewrites every page.
- `src/_data/codes.yml`: "Codes that work today". Official codes only, with an exact UTC expiry. Every batch with a new dated code adds it.
- `src/_data/timers.yml`: a banner with `line`, `pic` and `pic_y` (and `opens` if it has not started) also appears on the gacha banner timeline. Pictures come from approved covers.
- The first column of a code table must be headed "Code" for the copy buttons to appear; rows or tables marked expired stay plain text.
- One accent colour: #ef542d.

## Builds
`/hub/builds.html` is generated from each build's front matter. Every `hub_type: builds` page sets `character`, `build_meta` (game-specific labels from the article's verified text), `game_version`, and, only when the official wish notice confirms it, `banner_ends` (UTC, earliest server) and `banner_name`. The game filter appears with builds for 2+ games; a game's own hub (`/hub/builds/<game>.html`) appears with 2+ games and 5+ builds for that game. Section requirements: `docs/build-page-spec.md` (errors for new builds and `build_spec: 1`, warnings for older builds; `spec_omit` must be a list).

## Records and tools
- Packages follow `docs/package-format.md`.
- Verification records: `verification/<slug>.md`; failed-claims reports: `verification/reviews/<slug>-r<n>.md`.
- Style pre-flight: `python3 -I lib/stylecheck.py <file>` (send Mira the current copy whenever it changes).
- Originality: download the non-official source pages into a folder and run `python3 -I lib/originality.py <folder> <article.md>`.

## Before every push
`npx @11ty/eleventy && node lib/check.js` must end with `0 errors`; push only then. It also fails on broken internal links and on Hungarian text left over from the template. Warnings are prompts: when following one would make a piece worse, editorial quality wins and the reason goes in the verification record.

## Search engines
- `sitemap.xml`, `news-sitemap.xml` and `feed.xml` are rebuilt on every deploy. Google reads these on its own schedule; it has no ping endpoint.
- IndexNow (Bing and partners, not Google): after each successful upload the deploy runs `node lib/indexnow.js <previous commit>` and submits the pages whose source changed. The key is `site.indexnowKey`, served at `/<key>.txt`; it is public by design. To submit the whole sitemap once, run the deploy workflow by hand with "indexnow_all" ticked. The step never blocks a deploy.

## Publishing workflow
- Every batch is a healthy mix of global topics (Daniel, 2026-12-26): global games lead, and regional releases (Chinese, Japanese, Korean) get one or two slots per batch, never a block of them. Verified regional stories beyond that wait for the next batches.
- One build, commit and push per batch. Report a batch as "pushed, live in about 8 minutes", never as "live". At the start of the next batch, check the previous deploy once (`gh run list -L 1`) and fix it if it failed. Mira and Daniel confirm live pages in the browser.
- Tier 3 pushes wait for Daniel's approval until the delegation criteria in the standard are met.
- Standing rule (Daniel, 2026-12-03): Tier 1 and Tier 2 batches are pushed by Claude without waiting for Daniel's "push", once the build and `node lib/check.js` end with 0 errors; Daniel is told afterwards. Images still need Daniel's look: he approves them in chat (`image_status: approved` only after that), and a batch whose images he hasn't seen waits for him.
- Standing approval (Daniel): Claude resolves minor, evidence-backed corrections directly and records them in the verification record; substantive factual disagreements go to Daniel.
- Packages should reach Claude through a shared staging channel instead of through Daniel (to be set up). An automated publisher was assessed on 2026-11-26 and parked.

- The box beside the shortcuts shows the newest build of four different games (`character` + `image_pos`, so point `image_pos` at the face on every new build).
- Breadcrumbs stand above the header on every page except the homepage and 404 (`trail` filter in `eleventy.config.js`, output in `base.njk`). A new kind of page needs its trail there. Keep them in any redesign (Daniel, 2026-12-29).
- Homepage tiles (`.bn`, `src/index.njk`): two top stories, then working codes (`codes.yml`), the next banner moment and the next deadline (both `timers.yml`), kept current by rd.js. For every likely top story look at both crops: `image_pos` for the wide tile (default `50% 0%`) and `image_tall` for the tall one (default `50% 30%`), both CSS object-position values in the front matter. Prefer art without logos or text in the crop.

## Keeping publishing fast
`src/_data/menuGames.yml` is the fixed list of 24 games behind the menu's blue games button. It sits on every page, so any change re-uploads the whole site (12+ minutes instead of 1 or 2). Review it about once a month, together with another site-wide change. Never put anything in the header, side menu or footer that changes with each batch (rankings, counts, latest items); load it from a small file instead.

`rd.css` and `rd.js` keep one fixed address (Daniel, 2026-12-29), so a style or script change uploads one file and is live in about a minute; `.htaccess` makes browsers check for a newer copy on every page view. Only changes to `base.njk` (menu, footer) or shared macros re-upload the pages (about 13 minutes). `src/legacy/site-v1.css`, `src/assets/js/site.js` and `cockpit.js` only serve pages cached before the redesign; delete them in February 2027.
