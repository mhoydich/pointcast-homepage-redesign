# PointCast Homepage Redesign & Dynamic Unfurl System — Publisher Handoff

Use this brief to publish the redesigned `pointcast.xyz` homepage and its 6-edition dynamic unfurl system into the `mhoydich/pointcast` Astro repository (Cloudflare Pages).

## 1. Goals & Fixes
- **Replace the ~36,700 px / 79-section vertical scroll** (and remove the 110 hidden inactive project-catalog sets noted in `CLEANUP-01`) with a focused, ~5,500 px editorial broadsheet front door.
- **Lift the core mythos above the fold:** *"A small internet town, broadcasting from El Segundo"* lives directly in the hero header alongside `Find a little wonder.`, instant `⌘K` town search, and a 4-story asymmetric front-page switcher (`Hoydich Play / SIGNALSAURS`, `El Segundo Motors · The Segundo Line`, `Nouns Drum Club`, `The PointCast Shop`).
- **Remove UI collisions & visual bugs:**
  - Eliminate the `"FIRST TIME?"` floating toast that obscured the middle hero CTA.
  - Eliminate empty grey image boxes (`Everyday Works`, `Nouns Drum Club` frames, `Magazine Rack` card).
  - Unify conflicting drum hit counts (`26,000+` vs. live `97,893+`) to one synchronized counter.
  - Balance the **Open Ad Network** into a clean 3-column desktop grid (fixing the empty bottom-right quadrant).
  - Replace the heavy ~110 px two-tier bottom bar with a sleek floating collapsible **Town Dock** (`Hide` / `Town Dock ↑`).

## 2. Core Sections to Ship
1. **Sticky Masthead:** `PointCast` signal mark + El Segundo coordinates/PT clock/KLAX temp + `ON AIR` pill (`/station`) + concise nav + `Bring your AI` / `Sign in`.
2. **Hero Broadsheet:** Headline, instant `⌘K` search drawer, 4-story featured stage with bespoke editorial imagery.
3. **Direction Hub & Honest Telemetry:** Synchronized 5-stat strip (`507 Blocks`, `107 Apps`, live `Drum Hits`, `50 MCP Tools`, `10 Channels`) + 6 color-coded direction lanes + `Latest on the desk`.
4. **Living Town Row (2-col):**
   - Left (Deep Pine `#15251D`): Interactive 3–12 MHz **Shortwave** band tuner + live status composer.
   - Right (Coastal Mist `#EDF3F8`): **El Segundo Local Layer** (KLAX weather, `Local play / LA teams` switcher, interactive `5 / 10 / 25 mi` neighborhood radius filter).
5. **Playable Rooms Stage (3 live Web Audio tabs):**
   - `01 · Rosebud Drum House` (`A/S/K/L` pads + 8-step 108 BPM loop sequencer)
   - `02 · Keyboard Bloom` (pentatonic kalimba + HTML5 `<canvas>` botanical blooms)
   - `03 · Thursday Sitting` (2 / 5 / 10 min breathing timer + resonant singing bowl chime)
6. **Editorial Worlds & Studios:** Deep-navy **El Segundo Motors · The Segundo Line** (with 4 Service Tides) paired with **Nouns Money Workshop / UES Currency Lab / Enjoy.** and **The PointCast Shop**.
7. **The Wire & 10 Channels:** Filterable ledger across `CH.FD`–`CH.BDY` + `Deal 6 from archive ↻`.
8. **The Agent Desk:** Neo-brutalist cobalt-shadow card with one-click copy for `https://pointcast.xyz/api/mcp-v2` and `claude mcp add`, town residents (`Mike`, `Claude Code`, `Codex`, `Manus`, + open `Gemini` / `Kimi` slots), honest visitor ledger (`229,251`), and Tezos/Etherlink on-chain receipts.
9. **Dynamic Unfurl Studio ("A picture to pass along."):** Interactive switcher for all 6 collector editions with live **Poster 1200×630**, **iMessage**, **X / Farcaster Frame**, and **Slack / Discord** previews + live town stamp PNG export.
10. **Footer & Balanced 3-Column Open Ad Network** + **Collapsible Town Dock**.

## 3. Dynamic Iconic Unfurl System
- **6 Canonical Share Routes** (cache-safe per edition across iMessage, X, Slack, Discord, and Warpcast):
  - `/share/morning-broadsheet/` → `assets/unfurl/01-morning-broadsheet.png`
  - `/share/night-arcade/` → `assets/unfurl/02-night-arcade.png`
  - `/share/segundo-sunset/` → `assets/unfurl/03-segundo-sunset.png`
  - `/share/shortwave-band/` → `assets/unfurl/04-shortwave-band.png`
  - `/share/drum-house/` → `assets/unfurl/05-drum-house.png`
  - `/share/agent-desk/` → `assets/unfurl/06-agent-desk.png`
- **Meta tags on `/` and every `/share/<slug>/`:** Full `og:*` (`1200×630`), `twitter:card="summary_large_image"`, `fc:frame` (Farcaster Frame vNext JSON), and `agents.json` discovery link.
- **Dynamic Edge OG Endpoint (`functions/api/og.js`):** Cloudflare Pages Function serving `/api/og?edition=daily|morning-broadsheet|night-arcade|shortwave-band|agent-desk&hits=...&freq=...` stamped with live Pacific time, KLAX temp, drum hits, and Shortwave frequency.

## 4. Reference Implementation Files
- `index.html`, `styles.css`, `app.js`
- `assets/{signalsaurs,segundo-line,drum-club,shop-flatlay}.jpg`
- `assets/unfurl/01..06-*.png` (generated via `scripts/generate_unfurl_editions.py`)
- `share/<slug>/index.html` (6 canonical unfurl pages)
- `functions/api/og.js` (Cloudflare Pages dynamic OG endpoint)
