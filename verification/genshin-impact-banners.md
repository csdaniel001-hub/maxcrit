# Verification: Genshin Impact banner hub, December update (Tier 3, r1, Mira)

Checked by Claude, 2026-12-01 ~20:00 UTC. Every official source was opened in full through HoYoverse's own public content endpoints (HoYoLAB post API; genshin.hoyoverse.com content API), not from author excerpts.

## Claims
- 7.2 Phase II (HoYoLAB 47494924): all four pools 2026/11/24 18:00 to 2026/12/15 14:59. Zibai (Geo, "Harmonious Abundance"), Linnea (Geo, "Ya-hoho! Compendium"); boosted 4-stars Illuga (Geo), Aino (Hydro), Ningguang (Geo); Character Event Wish and Wish-2 share a counter, independent of others. Epitome Invocation: Lightbearing Moonshard (Sword), Golden Frostbound Oath (Bow); 4-stars Portable Power Saw, Range Gauge, Sacrificial Sword, Favonius Lance, Eye of Perception. Chronicled "Names Forged Beneath Blazing Skies": Varesa, Chasca, Xilonen, Mualani, Kinich; Vivid Notions, Astral Vulture's Crimson Plumage, Peak Patrol Song, Surf's Up, Fang of the Mountain King; 4-star characters Ifa, Iansan, Ororon, Kachina; limited 4-star weapons Sturdy Bone, Fruitful Hook, Mountain-Bracing Bolt, Waveriding Whirl, Flower-Wreathed Feathers; Chronicled and Lightrace share a counter. VERIFIED.
- Server time zones (2.1 Update Details, genshin.hoyoverse.com 104025): America UTC-5, Europe UTC+1, Asia UTC+8, TW/HK/MO UTC+8. VERIFIED. UTC windows recomputed: Asia 10:00 Nov 24 to 06:59 Dec 15; Europe 17:00 to 13:59; America 23:00 to 19:59. Correct. Asia ends 13 h before America: correct.
- 7.2 Phase I (47284168): Mitya, Furina; Starsealed Edict, Splendor of Tranquil Waters; end 2026/11/24 17:59; Valeriy, Charlotte, Rosaria boosted; Valeriy to Wanderlust Invocation next version. VERIFIED.
- 7.1 Phase II (genshin.hoyoverse.com 166634): Skirk, Escoffier; Azurelight, Symphonist of Scents; 2026/10/13 18:00 to 2026/11/03 14:59. VERIFIED.
- Maintenance 2026/09/23 06:00 UTC+8 (46771203) and 2026/11/04 06:00 UTC+8 (47306125): 42 days; +42 = 2026-12-16, labelled a projection throughout. VERIFIED arithmetic.
- Anastasya: Tsaritsa of All Snezhnaya, Gnosis: Cryo (47339559). Danica: Head Maid of the Zapolyarny Palace Court, Stellar Linchpin: Electro (47351623). VERIFIED. No banner placement claimed.
- 7.3 not officially announced as of check (no Special Program post found; secondary reporting projects a stream around Dec 4–5).

## Edits by Claude
- Tracker restyled for the dark site theme (the delivered CSS assumed a light background; header text was unreadable).
- KeqingMains source removed (official offsets now verified directly).
- Template links run through the site's `rel` filter; base layout includes added by hand (not via apply.py), loaded only on pages with `banner_tracker`.
- Homepage timer added for Zibai/Linnea, earliest server (Asia) 2026-12-15T06:59:00Z. Chronicled timer already present.

## Tier 3 gates
- Adversarial fresh-agent check (2026-12-01, separate agent reading the official endpoints itself): no factual errors. Caveats noted: the Phase II notice doesn't itself say "server time" (HoYoverse convention, supported by the 2.1 zone list); it found no official 7.3 announcement in the official HoYoLAB account's last 30 posts; platforms omit PlayStation/Xbox (MaxCrit lists mobile/PC only, by design).
- Originality: all remaining sources are official notices; no secondary pages to scan against.
- Daniel's approval of the push: given in chat 2026-12-01 21:01 Budapest; pushed 2026-12-01.
- Review by 2026-12-04 or at the 7.3 reveal.

## r2 (2026-12-01): banner archive, rerun tracker and redesign (Mira v2 data, Claude design)
- Archive: 16 phase notices, Luna IV Phase I to 7.2 Phase II (52 pools). Every notice opened in full through HoYoverse's own endpoints (HoYoLAB post API; genshin.hoyoverse.com content API) and checked programmatically: every end date/time and Phase II 18:00 start found in its notice; every pool name, featured 5-star character and weapon found inside that pool's own section; pool kind matches (Character Event Wish / Epitome / Chronicled / Lightrace); every listed character is in the notice's 5-star line; phases chain without gaps (Phase II starts on Phase I's end day, Phase I the day after the previous Phase II). 0 issues.
- 7.0 Phase II: the official English notice exists at the same ID (genshin.hoyoverse.com/en/news/detail/165901); source switched from the Chinese page.
- Coverage stated as "Luna IV Phase I through Version 7.2 Phase II"; the summary says "banner history since Luna IV", not lifetime.
- Rerun tracker: derived at build time from the archive (Character Event Wish appearances only; Chronicled/Lightrace marked separately). Day counts recompute in the browser for the selected server.
- Art: official portraits, weapon icons, element icons and rarity data from HoYoverse's HoYoLAB wiki API, credited "© HoYoverse" on the page. Wish-type glyphs drawn by MaxCrit.
- Browser test (Playwright, 1440 and 390 px): server switch updates countdown and rerun days, search/element highlight, sort, mobile clip, no horizontal overflow, no script errors.
- Daniel approved the redesign direction and asked for the remaining steps on 2026-12-01 (21:41 Budapest).

## r3 (2026-12-01, visual redesign v3, Daniel's feedback "still looks very AI")

- Replaced the v2 include (genshin-wish-db.*) with genshin-wish-v3.njk/.css/.js. Same data model (genshinWish.js) and same verified archive; no factual changes.
- Removed: monospaced capital labels, LIVE pill, digital countdown, slash/glyph headings, gradient bars, run pips, cyan/magenta decoration.
- Colours: MaxCrit navy and pink. Element colour kept only where it belongs to a character (thin edge under hero cards, official element icons), per Daniel.
- Copy: end date and next-version date now rendered from data (no hardcoded dates). "Pick one" replaced with "Choose one of these five as your target", names under portraits.
- Function kept: server select (remembered per browser) recomputes countdown, rerun days and live status; rerun table sorts by wait/runs/A–Z; history search and element highlight; history newest first with links to each official notice.
- Checked: desktop 1280 and mobile 390 screenshots, no horizontal overflow, no JS errors; check.js 0 errors.

## r4 (2026-12-01, v4 after Daniel rejected v3 as pixelated and generic)

- v3 include replaced by genshin-wish-v4.njk/.css/.js. Same data model and verified archive; no factual changes.
- Hero and history now use official character art from the HoYoLAB wiki entry pages (header_img_url, 1024px for the two current characters, 640px for the rest) in src/assets/img/genshin/s/. 45 of 47 characters; Anastasya and Danica have no published art and keep their icons.
- Hero is one stage (two splashes, names, deadline bar with live time left and visible server buttons). History is a sideways track of phase columns with art, weapon names, special-wish avatars and links to each official notice. Rerun table keeps sorting; server choice still recomputes days and live status.
- Page copy rewritten in plain language; outdated sentence about UTC countdowns removed. 42-day interval and 13-hour server gap rechecked against the archive.
- Checked full-viewport at 1920 and 390: no JS errors, no horizontal overflow; search, element highlight and sorting exercised.

## 2026-12-05 update (Claude)
- Replaced the outdated "no rarity, banner or date yet" section with the official 7.3 lineup from HoYoverse's Dec 4 press release: Dec 16 launch, Anastasya (5-star Cryo Bow) and Danica (5-star Electro Claymore) in phase 1, Nicole and Varka rerun in phase 2. Kit lines match verification/genshin-impact-7-3-the-world-she-loves-anastasya-danica.md.
- Not added: phase dates, weapon banner, boosted 4-stars (no wish notice yet). Removed the "16 December is our estimate" line, now official.
- 2026-12-12: added the two 7.3 signature weapons (Silverdawn, Torrents of Spring; wish-only, event-exclusive, not in Wanderlust Invocation) and the free 4-star Blazing Lionfang from HoYoLAB 47722989 (image text OCR'd and checked). Weapon-to-character fit stated only through the reactions each boosts. review_by moved to Dec 16 for the wish notices.

## 2026-12-14 (Tier 3, approved by Daniel)
- Added from HoYoLAB "Version 7.3 Event Wishes Notice - Phase I" (article 47788145), read in Chrome: both character banners and Epitome Invocation run from after the 7.3 update to 2027/01/05 17:59; boosted 4-stars Alyosha (Electro), Layla (Cryo), Sucrose (Anemo); shared pity; weapons Silverdawn and Torrents of Spring; 4-star weapons Breezeborne Refrain (event-exclusive), Lion's Roar, Rainslasher, Favonius Lance, Sacrificial Fragments; no Chronicled Wish in the notice.
- Countdown widget not switched yet (7.2 Phase II still live); switch on December 16. updated_at not changed: not a full recheck.

## 2026-12-16: switch to Version 7.3 Phase I (Claude)
- Re-read the Version 7.3 Event Wishes Notice - Phase I on HoYoLAB (article 47788145) in the browser: "Darkest Night Turns to Dawn" (Anastasya, Cryo) and "In the Pale Star's Service" (Danica, Electro); 4-stars Alyosha (Electro), Layla (Cryo), Sucrose (Anemo); Epitome Invocation with Silverdawn (Bow) and Torrents of Spring (Claymore), event-exclusive 4-star Breezeborne Refrain (Bow) plus Lion's Roar, Rainslasher, Favonius Lance, Sacrificial Fragments; duration "After the Version 7.3 update—2027/01/05 17:59". No Chronicled Wish in the notice.
- History: added phase 7-3-p1 (start_type update, ends 2027-01-05 17:59 server time). Weapon types for Anastasya (Bow) and Danica (Claymore) from the official 7.3 press release (see the 7.3 news record).
- Hero art: Anastasya and Danica now have official gallery cards on their HoYoLAB wiki entry pages (Gallery "pic", 750x1800); square upper-body crops without the logo saved in genshin/s/. Silverdawn and Torrents of Spring have no wiki icons yet, so the weapon list shows names only until they do.
- Phase II: Nicole and Varka rerun, per the 7.3 press release; the Phase II notice is not out yet, so no dates for it.
- Timers: removed the two expired 7.2 entries; added Phase I end for the earliest server (Asia, UTC+8): 2027-01-05T09:59:00Z.
- Removed the 7.2 pool table and 7.2 4-star text; the 7.2 phases remain in the history track with their notice links.
