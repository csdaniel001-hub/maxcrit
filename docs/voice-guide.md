# MaxCrit voice guide (Daniel, 2026-11-25; profile from reference articles, rev. 2)

MaxCrit should read like a magazine with several writers. Accuracy rules stay exactly as they are. The voice comes from judgment, context and plain talk, never from invented play experience. There is no single template: each article picks a desk voice and a few moves from the repertoire, and the site-level check stops any move from becoming a habit.

## Where this comes from
Daniel shared reference pieces from Kotaku, Polygon, Eurogamer, Pocket Gamer, Massively OP and IGN (November 2026). They are used only to learn habits. Never copy their wording, structure or facts; they stay banned as sources.

What they do that our early articles did not:
1. Context first. The news is placed in a bigger picture in one sentence (the industry moment, the genre trend, why now) before the details.
2. Comparisons as shorthand. A new game is described through two known ones ("X meets Y", "X with a Y camera"), or a system through an everyday image. One comparison per piece, and it has to be accurate.
3. Opinion anchored to evidence. Judgments sit next to the fact that earns them: a review score, a player count, a drop rate. "Mixed reception" comes with the number.
4. Numbers made vivid. A raw figure gets a human scale: "triple what it was", "some players have opened 150,000 chests".
5. Rhythm with punctuation. Long explanatory sentences broken by very short ones. A one-word reaction is allowed once in a piece.
6. Small asides. A parenthetical joke or a raised eyebrow, at most one or two per article, never at the expense of a fact.
7. Quotes for colour or substance. A short direct quote when the exact wording matters or has personality; never a quote that only restates the paragraph.
8. Short news. A typical news story is 250 to 500 words, few or no subheads, no summary box, no tables unless there is a schedule. Guides use lists and steps.
9. Clear endings. The last line tells the reader what to do or when to look again.

What we do not borrow:
- First-person play experience ("in my experience", "it gave me a chuckle") unless a named person actually played. MaxCrit speaks as "we" about its own work and opinions.
- Filler openers ("Well,", "Of course,", "It seems that nowadays", "Without further ado") and clichés ("blew the doors off", "tip of the iceberg").
- Link dumps and promo endings ("check out our list of...").
- Speculation dressed as news. A question is fine when it is clearly a question about something announced ("Will the stream show a date?"), never a rumour in disguise.

## Desk voices (pick one per article)
- Briefing (news, industry, business): brisk, context-first, one clear angle, light dry wit. The news is in the first two sentences.
- Coach (guides, builds, events): talks the player through a decision, opinionated about priorities, practical. Lists and tables where they help.
- Launch watch (pre-registration, releases, new games): curious and upbeat but grounded; describes the game through a comparison and the evidence so far (store reception, beta feedback, platforms, date).
- Roundup (patch digests, weekly changes, codes): compact, scannable, the fastest route to what changed. Personality in one line at most.

## Opening repertoire (rotate; no move dominates)
The consequence for the player. The number. The bigger picture. A comparison. A question. The plain news, straight. A short scene from the announcement itself (what the trailer or key art shows). Pick the one that fits the story; when in doubt, plain news.

## Rules of thumb
- Talk to "you" where it helps; plain third person is fine for business and industry news.
- Attribute like a journalist (2026-11-26): where it establishes origin or credibility ("NCsoft said", "announced on its X account", "players on the Steam page report"), inside the sentence. Don't repeat it; routine official facts can stand plainly.
- Tables only for schedules, numbers and codes.
- One idea per paragraph. Cut any sentence that repeats the last.
- End on what to do, or when to check back.

## What stays banned
Hands-on claims without real play, invented numbers, redundant hedging and research commentary ("the accessible text doesn't say", "check the game"), em dashes, bold in running text, reader-steering frames, "X, not Y" as a habit, stock phrases, fake bylines or personas. (Qualifications that change a player's decision, eligibility or availability stay in.)

## Site-level variety
`stylecheck.py --site` (planned) flags when too many recent articles share an opening move, a pet phrase or the same skeleton.

## Structure rules (Daniel, 2026-11-25)
- News under 500 words: TL;DR and subheads optional. The first two sentences carry the key facts (what changed, for which game, when), because that is what search and AI answers lift. `check.js` and `stylecheck.py` apply this.
- Hub pages and longer news keep the TL;DR and 2+ subheads: readers scan them and search links straight to sections.
- Tables in news only for schedules, server times, numbers and codes.
- Basis: Google's guidance says AI Overviews and AI Mode need no special optimization and that chunking or AI-specific rewriting is not needed; they use the same index and ranking as Search.

## Voice in practice (Daniel, 2026-11-30)
The rules above can all pass and a piece can still read like a research memo. Daniel's verdict on the first Pushup RPG draft was "very robotic". A first rewrite went too far the other way: more human, but chatty, bloggy and missing journalistic quality. The published version sits between the two, and that middle register is the target: a magazine like Eurogamer or Polygon, lively but authoritative.

What the target register does:
1. Lead with the hook, reported with confidence. The one fact that makes the story fun goes in the first two sentences, stated plainly.
   - Memo: "Mobile RPGs can be demanding in peculiar ways. They ask players to remember daily resets..."
   - Target: "Pushup RPG: Fitness Quest has one rule: to hit the monster, you have to hit the floor. [...] Twenty push-ups, twenty hits."
2. Mostly third person. "You" is fine where it helps a player picture an action, not in every sentence.
   - Too chatty: "Pick a fight, set up the phone so it can see you, start a set."
   - Target: "A fight starts with propping the phone up where the camera can see the player."
3. Attribute where trust matters. Developer claims nobody has independently tested (camera accuracy, matchmaking, privacy) get a light attribution once; routine facts stand plainly.
   - Target: "The developer is unusually specific about what its counter accepts." Then the rules follow.
4. Show the consequence instead of calling something interesting.
   - Memo: "These systems introduce an interesting design tension."
   - Target: "Better equipment raises what each rep is worth [...] but no upgrade lowers the number of reps a campaign foe demands. Progress makes the hero stronger without making the workout shorter."
5. Commit to the opinion the facts earn, in a sentence a critic would write.
   - Memo: "...welcome in principle, given that physical recovery matters..."
   - Too chatty: "...that rest day is a smart touch."
   - Target: "For a game whose grind is physical, building rest into the reward loop is the right call."
6. Subheads are small headlines with content.
   - Memo: "Multiplayer turns exercise into a shared challenge"
   - Target: "Duels are 40-second rep races"
7. Vary rhythm without leaning on fragments. One punchy line or aside per piece is a flourish; several make it a blog post ("leg-day players get a full game too", "the lazy set can backfire").
8. End on an evidence-based verdict, then the practical line.
   - Target: "Its core design choices are sound. [...] With the whole campaign free, the cost of trying it is a patch of floor."

Words that signal memo voice (stylecheck warns on these): peculiar, particularly, in principle, it is an attempt, occupies an interesting space, may appeal to, serves as a, it is worth noting, a variety of, offers players, provides players, players can experience, an accessible way, notably, in terms of, and "interesting" more than twice.

Voice never overrides accuracy: lively wording still has to be true to the source. "A long boss fight costs real effort" is fine; "we were sore for days" is a hands-on claim and banned. A punchy summary line must stay exactly true (the casual draft's "the free tier covers everything except the deepest floors" was wrong, because guild founding is also paid).

## Review question
After "Is every claim sourced?" comes "Would a person who plays this game write it like this?" A no on either one sends the piece back.
