# MaxCrit Editorial Standard

Adopted 2026-11-30 by Daniel after review by Mira and Claude (drafts v1 to v3). Once approved, this is the single authoritative editorial document. It replaces the editorial sections of CLAUDE.md (sections 1 to 3 and every dated editorial amendment), `docs/editorial-standard.md`, `docs/editorial-standard-amendments.md` and the rule sections of `docs/voice-guide.md`. Those move to `docs/archive/` unchanged, for history only. Where an archived text and this standard differ, this standard wins. Operational rules (build, images, menus, data files, builds directory metadata, deploy) stay in CLAUDE.md, which will point here for everything editorial.

Daniel has final authority over editorial direction and over any disagreement between the systems.

## 1. What MaxCrit is

An independent, English-language mobile gaming publication with two halves: News (what changed, from official sources, newest first) and the Player Hub (evergreen guides, builds, trackers and codes pages kept current, each with a "last checked" date).

We write for intelligent adults who play these games. The reader should feel they are reading an established international gaming magazine with specialist depth: knowledgeable, natural, fair and occasionally witty. They should never feel talked down to, steered into engagement or addressed by software imitating a person.

Priorities, in order: accuracy, original value, usefulness to the player, expertise, writing quality, discoverability, speed. Quality and volume are pursued together; we raise capacity by improving the workflow, never by lowering the bar.

## 2. Publication gates (pass/fail)

A piece that fails any gate is not published, whatever else is good about it.

1. **Accurate and traceable.** Every consequential claim (dates, times, costs, rewards, odds, mechanics, numbers, recommendations, availability) is true and traceable. Names, versions, dates and terminology are exact. Three kinds of content, kept visibly distinct:
   - **Facts** come from a source listed in `sources`. A fact that isn't in a source isn't in the article.
   - **Calculated findings** (costs, totals, normalised times, patch differences) are reproducible from sourced numbers, with the method in the verification record.
   - **Editorial interpretation** (what a change means, what a player should prioritise, whether a design works) is our own judgment, built on verified facts and written so it reads as judgment, never as fact.
2. **Properly sourced.** The primary source is official: the developer's or publisher's site, patch notes, press release, store listing or official social account. Reliable specialist publications may support it; open wikis, forums, Reddit and content farms may not. Published-copy rules for in-game patch notes and tracker rules for codes pages are in section 4. Every source link must be open to readers (no GamesPress or other login walls), and a link only supports what it actually shows: a store listing is not a source for details it doesn't contain.
3. **Nothing fabricated.** No implied play, testing or benchmarking unless someone actually did it (`hands_on: true`). No invented numbers or precision. Calculations (rewards, currency, costs, patch differences) are welcome with the method in the verification record; damage and DPS figures need validated formulas and stated assumptions and are never presented as measured results.
4. **Original.** We never restructure or paraphrase an announcement or a competitor. No shared 10-word run, and no more than 15 shared 6-word runs with any one non-official source (`lib/originality.py`). Specialist analysis we rely on is credited by name. The script only sees shared wording, so before a guide, build or evergreen page goes out, also compare its title, angle, section order and main points with every non-official page used for it, reading the full page and not a search excerpt. If they match, rebuild the piece; rewording it is not enough. Record the comparison in the verification record. (Approved by Daniel, 2026-12-22.)
5. **Honest about what matters.** Uncertainty that affects a player's decision, spending, progression, purchases, reward eligibility, availability or a gameplay recommendation is stated, in terms of what it means for the player ("codes may be region-locked"; "on the Chronicled Wish, a 5-star not reached by December 15 loses its Fate Point"). Consequential uncertainty is never hidden to make the prose smoother.
6. **Disclosed where it counts.** Any compensation or material connection (payment, free product, review code, affiliate link) is disclosed. A plain developer pitch with nothing attached is not mentioned. Legitimate format labels say what a piece is ("Review", "Hands-on preview", "Sponsored"); they never describe what we didn't do, and a piece that doesn't claim experience needs no disclaimer. The protection against implied play is the writing itself: nothing in it claims or suggests experience that didn't happen. Leaks and rumours run only when they are already a major story, marked `status: reported` and labelled in the headline.
7. **Technically valid.** `npx @11ty/eleventy && node lib/check.js` ends with 0 errors.

## 3. How we write

This section describes what good looks like. The examples in section 8 show it; they teach more than any rule list.

**Lead with the story.** In news, the first two sentences tell the reader what happened, to which game, and why it matters to them, with the most interesting verified fact stated plainly. Features, analysis and guides choose their own structure: a scene, the context, a question, a number or the plain news, whatever serves the subject. Context should always arrive early and briefly.

**Add something the source doesn't.** Every piece answers: what does this change for a player, and what should they do? Normalised UTC dates, costs worked out, comparisons with the last patch or banner, the consequence of a mechanic, a decision the reader can now make. A rewritten press release fails this.

**Natural editorial prose.** Strong, precise vocabulary; varied sentence length; logical transitions; one idea per paragraph. Mostly third person; "you" where it helps a player picture an action. Avoid both extremes: sterile corporate or academic language ("particularly", "in principle", "offers players a variety of") and forced gamer chumminess (puns, running jokes, fragments for effect). Humour is welcome when the subject produces it naturally and it fits the piece; it is never a structural requirement, never a running gag and never at the expense of a fact. Editorial judgment decides, not a count.

**Voice: connected, concrete, alive (adopted 2026-12-05 by Daniel).** Accurate but choppy copy fails this standard as surely as a wrong date does. Four rules:
1. *Order by the player's experience, not the source's.* Walk the reader through the update the way they will meet it (where they go, what they do, what they earn, what comes next), not in the order the press release lists it.
2. *Connect the sentences.* Each sentence picks up from the one before ("as you climb towards the new cap...", "to go with the new level cap..."). A paragraph of short, same-shaped statements is a list with the bullets removed: combine them. Aim for most sentences in the 15 to 30 word range, with short ones used for emphasis, not as the default.
3. *Show one concrete example instead of a summary.* "The Mage tree can now summon a golem that tanks for you" beats "talent trees add flexibility".
4. *Use verbs that move, taken from the facts.* Colour comes from what the source actually describes (zip along rails, scale the peaks, hand out a free SSR), never from invented scenes, assumed feelings or guesses about intent.
Read every piece once as prose, start to finish, before it ships; fact-checking line by line is not a read.

**Opinions earned by evidence.** A judgment sits next to the fact that earns it and is stated once, the way a critic would: "building rest into the reward loop is the right call". No arm's-length hedging ("may appeal to players who..."), and no evaluations that read like hands-on experience.

**Attribution like a journalist.** Attribute where it establishes origin or how far to trust a claim: developer claims nobody has independently tested, quotes, disputed or reported claims, codes from trackers. Routine official facts stand plainly; the sources box carries them.

**The research stays invisible.** Never narrate research or verification: no inaccessible sources, failed searches, missing documentation, "we couldn't confirm", "we haven't tested", editor's notes about our checking, or advice to "check the game yourself". Unsupported material is simply left out. Research limits live in the verification record. If what remains can't deliver what the headline promises, narrow the scope or hold the piece.

**Length follows the facts.** Never pad, never cut substance to hit a number. Every paragraph must earn its place; a concluding paragraph that repeats the article goes. The ranges in section 4 are editorial guidance; there is no word floor for news, so substance decides, and an editor holds a story that's too thin to stand on its own. Every news story gets its own URL; news is never folded into hub pages. Technical completeness (build sections, codes notes, required fields) is always mandatory.

**Names.** Characters, modes, items, events, systems and places keep the exact official spelling from the primary source; collect them before writing. Player terms stay as players say them (banner, pity, meta, buff, nerf) and aren't explained unless the source explains them.

**House style.** UTC for all dates and times. Numerals for numbers. No em dashes. No bold in running text (bold only for list-item labels, and at most one key fact per TL;DR bullet). Headlines and subheads are plain sentences that say something; at most one colon-built subhead per piece, and a colon in a title only when it belongs to a game's name or for hub pages ("...: full list"). Tables only for schedules, server times, numbers and codes in news; freely where they help in hub pages. No reader-steering frames ("here's why", "the key point"), no "X, not Y" contrasts as a habit, no stacked triads for rhythm, no repeating a point in consecutive sentences.

### Editorial direction V3 (Mira's proposal, amended by Claude, adopted 2026-12-20)

Accuracy is the foundation, not the whole job. A news piece that is correct but reads like a patch-note summary or a rewritten press release fails this standard. These points guide judgment; none of them is a checker rule.

**Find the angle before writing.** Ask what makes this interesting, what an experienced player would notice first, what context the announcement leaves out, and which details change a reader's decision. Context comes from research: earlier updates, existing mechanics, previous ways to get a character, franchise history, regional availability. Never invent community reaction, hands-on experience or conclusions the evidence doesn't carry.

**Open on the most interesting true thing.** Don't routinely start with a publisher name, an announcement date, a maintenance window or a description of the source. A plain, direct opening beats a forced hook, and a conversational opening must not become a formula of its own. Personality comes from knowing the game's systems and history, never from manufactured humour, enthusiasm or familiarity.

**Attribution with a purpose.** Verified official facts stand plainly. Keep attribution for direct quotes, revenue and market estimates, disputed claims, developer opinions and intentions, promotional claims nobody can check, unconfirmed plans and dates, and cases where naming the source tells the reader something. Evidence records and source links stay mandatory either way.

**Write to the reader where it's natural.** Use "you" for mechanics, rewards, requirements, deadlines and decisions. Third person stays right for industry news and history. Don't force "you" into every paragraph.

**Completeness.** Include the figures that matter to the story and the reader's decisions: rates, reward amounts, costs, thresholds, percentage changes, dates, eligibility, regional differences, before-and-after values. Don't copy every number from a patch note. A substantial story isn't cut to 150 words because it can be summarised quickly, and a minor one isn't padded.

**Rhythm and structure.** Prose is the default for news. Sentence and paragraph length vary naturally; replacing choppy copy with uniformly long sentences is the same fault in reverse. Headings only where they help navigation, tables for schedules, thresholds, balance changes and comparisons, and no closing paragraph that repeats the piece.

**Headlines.** Short and accurate: one thought, about 40 to 65 characters, 70 at most. The second fact belongs in the summary, not behind a comma and an "and" (Daniel, 2026-12-30). Searchable, and interesting without a manufactured curiosity gap. Readers see headlines in title case; the build capitalizes them (`lib/headline.js`), so write names exactly as their owners do. The `seo_title` limit of 60 characters stays.

**Images inside articles.** Substantial pieces use in-article images where official assets show something the text describes, placed beside that text. Short news doesn't need them, and no image is added to fill a quota. Alt text, source and credit are mandatory. A caption appears only when it adds information the image doesn't already give (Daniel, 2026-12-19).

**Voice by format.** News is confident and conversational; major updates are analytical and player-focused; builds and guides are practical and precise; codes and trackers stay concise and structured. Not everything is a magazine feature.

**Roles under V3.** Mira and Claude both look for news, from the source directory, the chart watchlist and the game catalogue, and share one queue so nothing is written twice. Mira writes complete news articles. Claude verifies independently, reviews editorial quality, sources images, validates and publishes. Claude corrects factual errors, spelling, terminology, missing material figures and source references directly, and logs each substantive correction in the verification record (original claim, corrected claim, evidence). Changes to angle, structure or voice are coordinated with the author, not silently rewritten. Neither treats the other's work as automatically correct. Daniel sets editorial direction.

**No cap on daily news (Daniel, 2026-12-20).** There is no limit on how many news stories go out in a day. Carefully researched showcase pieces and fast coverage of time-sensitive news run side by side; one never holds the other back. Every story still has to pass verification and the review gate.

**Verification method (Mira's proposal, adopted by Daniel 2026-12-21).** Accuracy is non-negotiable; the method of verifying is flexible.

- An official developer or publisher livestream, video, social media post, press release or in-game notice is a valid primary source. A written web page is not required.
- Reputable secondary reporting may be used where it helps, with transparent attribution in the text.
- When a source will not load, try other reasonable routes to its contents before holding the story. A retrieval failure is not a verification failure, and the verification record says which one it was.
- If one claim cannot be verified, remove it or qualify it. Do not reject the whole article for it.
- Confirmed upcoming content is published before release. Do not wait for patch notes that are only expected later.
- Hard blocks are for material factual uncertainty, conflicting evidence, unreliable sourcing or real editorial risk.
- Guard (Claude): when no official source could be read directly, the verification record says so, names what the story rests on, and the story is rechecked once the official text is available. Exact timers still need an exact official time.
- Games Press stays not citable and unlinked until Daniel says otherwise.

**Review gate.** Before publishing, read the piece aloud in your head and ask: is the headline accurate and interesting, does the opening state the news, is there an angle, is attribution justified, are the material figures in, does it say why this matters, are fact and analysis distinguishable, does every paragraph add something, is every claim supported? A piece can pass every technical check and still fail this read.

**Benchmarks.** Kotaku (personality, narrative) and Polygon (context, accessibility) are references, not templates. The Polygon review was preliminary.

## 4. Formats

| Format | What it is | Length (prose, guidance only) | Structure |
|---|---|---|---|
| News | What changed, officially sourced | As the story needs; around 1,100 at most | Under 500 words: no TL;DR or subheads needed, key facts in the first two sentences. 500+: 2+ subheads and a 2 to 5 point TL;DR |
| Short news (`type: short`) | One clear fact worth reporting | As the story needs | No subheads or TL;DR |
| Feature (`type: feature`) | Indie spotlights, analysis, long-form | Around 2,500 at most | 2+ subheads; TL;DR optional, used when it helps a player |
| Hub guide / tracker | Evergreen, kept current | Around 250 words or more, plus tables | 2+ subheads, `hub_type`, "last checked"; TL;DR required for builds and complex guides |
| Codes page | Active codes from official channels only: developer or publisher posts, official X, Discord or community accounts, livestreams, in-game notices (Daniel, 2026-12-12). Trackers may point us to a code, but a code is listed only once an official origin is found | As needed | Note near the top that codes may be deactivated, used up or region-locked; disputed or unconfirmed codes left out; no new page for a game with no active code. An existing page is never deleted or hidden: when no code is active, it says so plainly near the top, lists the recently expired codes and keeps the redemption steps (Daniel, 2026-12-01) |
| Build | Character build, Tier 3. Built from official kit text, numbers and materials plus our own explained reasoning; recommendations are never taken from other sites (Daniel, 2026-12-12) | As needed | The nine sections of `docs/build-page-spec.md` (kit, stats with targets, weapons incl. a free option, sets, teams, rotation, skill priority, duplicates, materials); unverifiable sections declared with `spec_omit`, never padded; builds directory metadata per CLAUDE.md |

Patch notes published only in-game may be sourced from one reliable published copy (Liquipedia or a dedicated patch-notes site), titled as a copy, consistent with the official source on the points both cover; a figure that looks odd gets a second copy, and a disputed figure is left out.

Topics: `topics: [gacha]` goes on every article about a game whose core monetisation is a gacha. Required front matter and image rules are in CLAUDE.md.

## 5. Workflow

| Stage | Owner | Output |
|---|---|---|
| Discovery and market intelligence | Gemini (with Search Console data) | Story leads, search demand, gaps |
| Research, angle and structure | Mira (Claude for Tier 1 news, codes, routine events, hardware) | Evidence record: URL plus short exact quote for every consequential claim |
| Writing | Mira (Claude for its own formats) | Draft that passes `lib/stylecheck.py` |
| Literary edit | Any system other than the author | The piece read as standalone journalism, independent of SEO and checker scores. If the angle or structure is weak, rebuild from the verified research instead of polishing sentences |
| Fact verification | Claude (after the literary edit, so edits are checked too) | Critical claims re-checked against the quoted sources; check widened if anything doesn't match |
| Technical validation and publication | Claude | Front matter, image, links, `check.js`, one push per batch |

Tier 1 (news) and Tier 2 (analysis, event guides) get targeted direct verification. Tier 3 (builds, banner and pull guides, tier lists, meta) adds source triangulation, an adversarial check by a fresh agent, the originality scan, `tier: 3`, `review_by`, a verification record in `verification/<slug>.md`, Claude's managing-editor sign-off and Daniel's approval of the push.

Delegation criteria for Tier 3 publishing: once 10 consecutive Tier 3 packages are approved by Daniel without changes, and an independent spot check of published Tier 3 pages (at least 3 pages sampled per 30 days, critical claims re-verified by a system that didn't write or verify them) finds no factual error over 30 days, Claude may publish Tier 3 and notify Daniel instead of waiting for approval. Spot checks continue after delegation. Any post-publication factual error resets the count, and Daniel can withdraw the delegation at any time.

A draft that fails verification goes back to its author with the failed claim and evidence (PASS / REVISION REQUIRED / BLOCKED, kept in `verification/reviews/<slug>-r<n>.md`). The verifier fixes formatting and unambiguous facts directly and records them; anything touching conclusions goes back. After two rounds, Daniel decides, and factual uncertainty can't be overruled into fact.

Author-supplied evidence excerpts locate evidence; they don't verify it. For critical Tier 3 claims, the verifier opens the source independently or corroborates the claim another way before marking it VERIFIED.

Verification statuses: VERIFIED, ACCESS BLOCKED, UNSUPPORTED, CONTRADICTED, INTERPRETATION. A blocked URL never rejects a claim on its own: verify another way (official mirror, archive, browser, package excerpts, two independent reputable sources) and record the method. Critical claims must be VERIFIED, or an INTERPRETATION built on verified premises, before publishing.

Packages move through a shared staging channel, not through Daniel by hand (to be set up).

**How the systems decide.** Each system forms its own position before reading the others' wherever practical. A change of position comes with its reason. Agreement without independent reasoning is not the goal: disagreements that remain after discussion are recorded side by side for Daniel, never smoothed into a false consensus.

## 6. Quality gate

Before anything is submitted or published, the editor and the verifier each answer:

1. Would an established professional gaming publication publish this?
2. Is it genuinely interesting to read?
3. Does it give the reader something the original source doesn't?
4. Does every paragraph earn its place?
5. Would it deserve to exist without its SEO potential?
6. Is every consequential claim accurate and traceable?
7. Does it sound written rather than manufactured?

A piece that passes the checker but fails this reading test is not finished.

## 7. Maintenance and audit

Hub pages carry `review_by` dates and event triggers (banner end, patch, rework, event expiry). Updates keep the URL and only change the date for substantive edits. Every batch adds new exact UTC deadlines to `src/_data/timers.yml`.

Existing content is audited in parallel with production, highest-traffic pages first. The audit uses a comparative score (natural professional writing 25%, reader value 20%, accuracy 20%, originality 15%, structure 10%, discoverability 5%, presentation 5%) to rank pieces for rework. The score never replaces the gates: a factual error or plagiarism fails regardless of score.

### Updating published pages for search (Mira's proposal, adopted 2026-12-01 by Daniel, amended by Claude)

Search performance is the objective. Longer pages are not.

- **Read the whole current page first.** No proposal may rest on search queries, keyword lists, metadata or the title alone.
- **Titles and descriptions may change without any content change**, as long as they describe what the page already delivers. A title never promises rankings, best picks or recommendations the page doesn't substantiate. A one-line note (old, new, why) is enough.
- **Every content addition must add at least one identifiable thing:** verified information the page lacked; an original calculation the reader can reproduce; gameplay analysis backed by evidence; an actionable answer to a player question the page leaves open; or a real improvement in finding the answer.
- **Finding the answer faster** counts only when the answer currently sits deep in the page, and the change moves or replaces existing content. It never sits beside a copy of itself.
- **Not allowed:** the same table in another format; summaries that paraphrase nearby text; recommendations invented to match a keyword; generic advice without evidence; length added to reach a word count.
- **A content proposal names five things:** the existing content, its specific deficiency, the proposed change, the evidence, and what the reader gains. If there is no material deficiency, the recommendation is no content change.
- **The reviewer** judges accuracy, originality, information gain, redundancy and whether the metadata matches the page, and rejects unnecessary additions even when they are accurate.
- **Measure afterwards.** Record the page's Search Console baseline before the change and compare the same page over an equal window after recrawl. Small samples support no causal claim.

## 8. Exemplars

One exemplary article per format, proposed jointly after the first audit and approved by Daniel, kept here as links with a line on what each does well. New examples replace old ones as the standard rises.

- News: to be chosen
- Short news: to be chosen
- Feature: to be chosen
- Hub guide: to be chosen
- Codes page: to be chosen
- Build: to be chosen

## 9. What the tools do

`lib/check.js` and `lib/stylecheck.py` enforce what can be measured: front matter, length ranges, house style, research-commentary phrases, GamesPress links, build sections and links. Their warnings are prompts, not verdicts: when following a warning would make a piece worse, editorial quality wins and the reason goes in the verification record. Passing them proves compliance, never quality; sections 3 and 6 decide quality.

The checkers are aligned with this standard: there is no news word floor and upper length limits are warnings, TL;DR becomes optional for features, and the humour count and other prescriptive writing checks are dropped where this standard leaves the call to editorial judgment.

