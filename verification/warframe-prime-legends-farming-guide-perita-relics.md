# Verification: Warframe Prime Legends farming guide (2026-12-12)

Lead: Mira's guide memo (Dec 12). Tier 2 (facts from official tables, no recommendations).
- Source: Digital Extremes' official drop tables (warframe-web-assets ... hnfvc0o3jnfvc873njb03enrf56.html), downloaded 2026-12-12 (4.67 MB). Contains Perita missions and Meso V21, so it postdates Tau Hotfix #2.
- Parsed with a script: for each of the 40 parts (10 Warframes x 4), the Intact relics holding it (138 relics), filtered to relics in current mission reward tables. Each part has exactly one Perita relic. Perita relic sources and per-rotation chances copied from the mission tables (Olivine and Silica: 9.01% single table; Ooid, Coral, Basalt: 10% / 5.66% / 6.67% on A / B / C).
- Nyx Prime parts also in Meso N11, Lith C7, Axi S8, Neo V9, which drop from Caches missions (Earth, Neptune, Pluto, Veil Proxima).
- Refinement odds from Neo R8 tables: rare 2 / 4 / 6 / 10%, 11 -> 13 -> 17 -> 20%, 25.33 -> 23.33 -> 20 -> 16.67%. Count of 2% parts = 10 (checked).
- Acquisition steps, crafted-vs-bought differences and the weapon caveat from warframe.com/en/news/prime-legends. Catulast and trading from the same page.
- Not included: weapon parts (Digital Extremes names signature weapons only for Nova), Catulast's relic list (not in the tables), squad reward-sharing (official wording unclear), Void Traces and fissure tier matching (not on the official pages).
- Image: Prime Legends rotation art (2880x1620) from the official page, credit Digital Extremes, candidate. Alt doesn't name the Warframe.
- Originality (2026-12-12): lib/originality.py against warframe.com news/prime-legends, shop/prime/legends and tau/events. The news story has 0 flags. The guide's only matches are the list of the ten Warframe names (unavoidable). The drop tables are data; the guide puts them into our own tables.
- 2026-12-12: image approved by Daniel in chat ("ok" to a direct question naming it).

## Update 2026-12-12: Mira's draft reviewed and merged
- Mira's version checked cell by cell against the drop tables: 40 of 40 relic/chance pairs correct.
- Adopted, after checking each against the Update 45: Tau iOS patch notes (warframe.com/en/patch-notes/ios/45-0-0): official mission modes (Ooid Sandstorm Survival, Coral Harvest, Silica Engineer Defense; ours had used the drop-table labels), quest prerequisites and unlock order, World-Seeder Oasis, Catulast / Cleaving Glaive / Clan Treasures, Rare Specimens (blue glow, 500 to 5,000 Standing, guaranteed from the Ancient Thumper, Sandstorm Commander and Sump Cataphract drops, chance from missions), Garnet has no relic drop. Shortest-route table and the Neo A26 refining example recomputed from our own parse (Mesa needs all four relic missions).
- Not adopted (no official source): the "soft chitter" sound cue, "Nyx in Corpus Railjack missions" (the tables list Caches on Earth, Neptune, Pluto and Veil Proxima, not only Railjack), "Volt Prime relics in Baro Ki'Teer's rotation", the squad reward-choice advice and the 34.39% squad calculation (Tier 3 calculation; sharing mechanics not stated officially).
- Written in our own words: originality.py against Mira's draft gives 0 flags; against the official pages, only the ten-name list matches.

## Correction 2026-12-12 (reported by Mira)
- Wrong: "Digital Extremes names the signature weapons only for Nova Prime." The Update 45 patch notes (ios/45-0-0, Prime Legends section, expandable list) name the Prime weapons for all ten. I had only read the shop and news pages. Replaced with a weapons table from the patch notes; Ankyros spelled as in the drop tables (the patch notes print "Ankryos"); Volt Prime's entry lists Odonata Prime only. Cosmetics and extractors left out (Regal Aya only).
- Wrong: "Build the four parts in the Foundry, then build the Warframe." Three components are crafted and the main blueprint assembles the Warframe. Fixed.

## Update 2026-12-12: weapon and companion parts
- Parsed the same drop tables for the 19 items in the patch notes' Prime Legends list: every part of each has an Intact relic among the 22 Perita relics (other non-Perita relics also hold them; not listed). 72 rows added, chances as printed for Intact.
- Corrected my own earlier label: Carrier Prime and Wyrm Prime are Sentinels (parts Carapace, Cerebrum, Systems) and Odonata Prime is an Archwing (Harness, Wings, Systems), so the table now says "weapons and companions".
- Weapon crafting line from the official Prime Legends page ("most Prime Weapon parts need no crafting").
- Originality unchanged: 0 flags against Mira's draft; only the ten-name list matches the official pages.
- Correction 2026-12-12: Mira was right that Catulast trades Distilled Lashali for Aya bundles (patch notes: three a week, 5 / 10 / 15 Aya). Covered in the Cleaving Glaive guide.
