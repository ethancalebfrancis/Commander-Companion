# Commander Companion v0.1
Mobile-first, static, local-first prototype. No account or API key. Deck imports use Scryfall card collection API; each device stores its own deck library and sessions in localStorage. Export JSON to back up or transfer decks. No cloud sync.

## Run
`python -m http.server 8000` from this directory, then open http://localhost:8000. For phone access and PWA support use HTTPS hosting. Sample works without card API.

## Share with friends
Create a new GitHub repository, upload these files at its root, and under Settings > Pages choose Deploy from a branch, main / root. Share the resulting HTTPS URL. Alternatively upload to a static web host. Friends import their own lists; there is no shared private game state. Do not commit personal deck exports unless intended. GitHub Pages is public for typical free public repositories.

## Scope and limitations
Oracle text fetched from Scryfall; manual name matching can leave cards unresolved. Deck parsing recognizes common ManaBox exports but does not validate Commander legality or sideboard sections. Strategy is keyword-based, not AI. Event detection is a heuristic checklist, not rules enforcement: it does not reliably determine targets, ownership, controller, active player, replacement effects, missed or simultaneous triggers, or the actual stack. Adding a permanent does not automatically log its entry. Tap and phase tracking are manual. Ancient Greenwarden has a narrow land-event heuristic; verify every suggested trigger. No combo solver, tutors, multiplayer sync, user accounts or full card images yet. Offline shell after successful HTTPS load; imports need internet. Local data may disappear if browser storage is cleared. No live API or browser UI test performed in the build environment. Engine tests: `node test.js`.

## Next steps
Add structured event metadata and tested card-specific rules; persistent event history and undo; Commander Spellbook integration; deck-specific strategies with optional server-side AI; cloud accounts only if cross-device synchronization is needed. Keep rules checks distinct from advice.

## v0.2-alpha
Adds event actor selection, supported own-land trigger duplication, Zimone per-instance resolution tracking, recent event history and in-memory single-action undo. Advance the turn counter on every player's turn. Other triggers remain manual checks. Existing deck storage key unchanged. Counter and loyalty tracking deferred.

## v0.2-beta
Adds coin station with pre-call, manual Thumb count, explicit kept face, per-turn/game win counts and saved history; random bits from Web Crypto. Payoff reminders for Okaun, Zndrsplt and Chance Encounter are manual. Custom counters and manual land-play count added. Use ordinary Land entered for ramp/fetch effects; use land-play button only for your own land play. No automatic token/zone or mana tracking yet. Existing deck storage retained.

## v0.2-rc1
Manual token instances, tracked zones, floating mana pool, commander tax, dice station, activated ability candidates and named Thumb detection. Tokens disappear on leaving the tracked battlefield; log events separately. Zone lists are not full deck inventory and do not enforce copy counts. Mana resets on phase changes; step boundaries and retention effects need manual correction. Dice use rejection sampling with Web Crypto. Existing storage retained. Full stack and automated replacement effects still deferred.

## v0.3-alpha
Adds separate deterministic strategy module: card role classification, commander-weighted archetype estimates, early/mid/late priorities, a small curated seven-line combo catalog, role-based tutor candidates and independent opening-seven sampling. Refresh card data to populate missing type/mana metadata in older decks without changing card indexes or game state. This is not AI, complete combo detection, legal tutor filtering, matchup simulation or a London mulligan simulator. Roles overlap and heuristic false positives/negatives are possible. Existing browser storage retained.

## v0.3-beta
Live coach connects manual battlefield, phase, active player and pending checks to card/theme-specific reminders. Starter combo piece locations show only tracked zones, not guaranteed readiness. Mana curve excludes commanders and flags missing values. Multiplayer London mulligan practice uses one free mulligan and explicit bottom choices, separate from live game. Sticky navigation shortcuts reduce scrolling. External Commander Spellbook integration and automated coin sequences deferred; no API key needed. Existing storage retained.

## v0.3-rc1
Pending checks can be unchecked to reopen; resolved/skipped are separate actions. Current-turn Zimone resolution bookkeeping is reversed when reopening a newly recorded resolution. Older saved completed checks lacking resolution-turn metadata can reopen but cannot safely reverse historical counts; use Undo or a manual turn correction if needed. Mobile-first navigation separates Play into Actions, Board, Coach and History and moves optional coin/dice/mana/tax tools to Tools. Existing storage retained. No new external APIs in this release.

## v0.3-rc2
Adds capped fixed-count and until-loss coin sequences, automatic named coin-win payoff check creation for your flips, Scryfall thumbnail metadata, coin shortcut for identified coin decks and Markdown strategy guide export. Batch results assume unchanged battlefield and modifiers, best winning-face selection and no intervening choices; use individual flips otherwise. Payoff checks do not automatically change counters, cards or P/T. Existing decks need metadata refresh for artwork. External combo API and full stack simulation remain deferred.

## v0.3-rc3
Automatic coin sequence is prominent, with explicit cap and stop mode, one batch suitability checkbox, default automatic called-face selection for single flips (toggle off for manual choice), saved per-game coin preferences, animated CSS coin with reduced-motion support, recent outcome chips. No-call effects remain manual. Batch sequence is still capped at 1000, assumes unchanged state and adds manual payoff checks. No external API added.

## v0.3-rc4
Coin results are visible directly beneath the relevant buttons. Batch summaries show total flips, wins, losses, stop reason and individual kept faces; saved with game state. Inline validation explains why a sequence cannot start. Single results show the latest outcome or pending faces. Existing storage retained.

## v0.4-alpha
Deterministic contextual next-action coach uses phase, tracked hand, battlefield and pending checks. Smart tutor assistant uses named tutor filters and ranks matching role/combo candidates, excluding fully tracked copies; not a rules engine or a guarantee of library availability. Curated synergy catalog added. Refresh card data for new color and power/toughness fields. No paid AI, accounts, or external combo API yet. Existing storage unchanged.

## v0.4-beta
Visual card tiles and click-to-enlarge reference dialog in strategy roles, combo and synergy panels, tutor recommendations, opening hand practice, card reference and battlefield; small images in pending checks. Uses Scryfall small/normal URLs and lazy loading; missing artwork gets a text placeholder. Refresh old decks for normal-size art. No external combo database or AI added in this visual release.

## v0.4-rc1
Opt-in Commander Spellbook deck scan via public find-my-combos endpoint. Sends card names, quantities and commander markings only; stores included variants locally, with source links, visual card pieces, prerequisites, results, filter and live location review. First 40 matches displayed; built-in combo catalog remains available if network or API fails. Browser CORS and real endpoint response not yet independently verified. Mock tests cover payload and parsing. No AI or paid service added.

## v0.4-rc2
Persistent import health warning and repair panel list unresolved card entries, support exact-name correction or retry, and preserve quantities, commander flags and card indexes. Successful repairs invalidate cached Spellbook scans. A mobile-accessible Reload button saves local data, requests a service worker update where available, then reloads. Card lookup failures remain visible. Existing local storage retained.

## v0.4-rc3
Adds debounced Scryfall autocomplete and fuzzy fallback for unresolved repairs, explicit commander editing for old imports, correct blank-line termination of ManaBox commander sections and sideboard exclusion. Spellbook validates commander count and unresolved entries, uses canonical Scryfall names when available, reports HTTP body or network/timeout details, accepts wrapped variants, and provides copy-to-external-finder fallback. Live endpoint/CORS not verified; mock regression tests added.

## v0.4-rc4
Local combo index generated weekly from Commander Spellbook's public bulk export. Browser matches names and quantities (including required commander designations), downloads only relevant hash buckets and caches content-addressed shards where supported. Complete and one-missing-requirement matches are shown; template and gameplay prerequisites remain manual. Full instructions link to source rather than reproducing prose. The first scheduled/manual build must succeed before scanning. Branch-based GitHub Pages may not redeploy on GITHUB_TOKEN pushes: read-only GitHub raw fallback serves generated public index if same-origin manifest absent. No decklist is uploaded. Index may use substantial bandwidth on first scan; offline manifest access is not guaranteed. Attribution: Commander Spellbook (https://commanderspellbook.com/); unofficial fan content, Magic materials © Wizards of the Coast LLC.

## v0.4-rc5
Original concise guides for ten exact named-card combinations, starting-zone checklists for all indexed variants, and optional on-demand retrieval of published execution instructions from the public Spellbook variant API (cached when supported). Direct API connectivity remains unverified; if unavailable, original guides and source links remain. No invented execution steps for unknown combos. Existing generated index unchanged.

## v0.4-rc6
Interactive battlefield action dialog, per-deck starting life/commander damage/mana tracking preferences, optional received commander combat damage tally, pending-check review ordering and next-check confirmation. Activation logging and zone changes remain manual; not a rules-enforced stack or full game simulator. Existing games and generated combo index preserved.

## v0.4-rc7
Persistent guided execution for complete indexed combinations with original quick guides. Manual setup confirmation, forward/backward steps, repeat and close actions; progress lives in the selected game and resets with a new game. Floating mana review compares tracked hand cards' simple printed costs to the manually recorded pool; no automatic tapping, payment or legality checks. Existing combo index and all prior features preserved.

## v0.4-rc8
Experimental camera/photo board import with native TextDetector where available, manual or pasted-title fallback, exact deck-title matching and explicit additive review (quantities and tapped state). Photo data is not uploaded. No automatic recognition of hidden cards, tokens, counters or board geometry. Adds commander-specific state reminders for Yuriko, Zimone, Okaun/Zndrsplt and Sisay. Native OCR availability varies; iOS Safari may need Live Text copy/paste. No paid service.
