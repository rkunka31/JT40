# JT40 — The Forty Invitational

The golf trip app for the JT40 week: daily partner picks, live scoring, a rulebook that writes itself, scorecards, prizes and a TV board. Hosted on Vercel.

## Players and courses

Loaded by default (Setup → Courses → "Load the JT40 players and courses" reloads them):

- **Players (Handicap Index):** Jackson 2.0, Fan 10.4, Kay 7.5, Steph 12.6, Sousa 8.2, Kunka 6.2, Nick 5.0, Blake 8.8.
- **Courses:** Feb 16 Reunion Nicklaus (Blue, 71.4/133) · Feb 17 Grand Cypress Links (Blended 1, 70.4/117) · Feb 18 Reunion Watson (Gold/Blue, 71.7/131) · Feb 19 Southern Dunes (Blue/White, 71.7/134) · Feb 20 Reunion Nicklaus. Every tee set is stored; pick a different tee in Setup and rating, slope and yardage follow. Hole pars and men's hole handicaps come from each course's GolfPass scorecard.
- **Matchups by hand:** the Draft tab has a "Set matchups by hand" board for every day. Tap two names to swap them; it overrides that day's draft until you tap "Back to the draft result". Locked once scoring starts.

## The default week (Tuesday–Saturday)

| Day | Game | Partners and groups | Points |
| --- | --- | --- | --- |
| Tue | Singles Sixes (warm-up) | Rotation groups, balanced by Handicap Index | Per six: win by 1 = 2, by 2 = 3, by 3+ = 4, halve = 1 each. Max 12 |
| Wed | Better-Ball Nassau | Captains' Pick: top 3 pick partners, last 2 paired; groups set for new faces | 1 per hole (½ for a tie), +2 per nine won, +2 overall. Max 24 |
| Thu | Best-Ball 11s | Captains' Pick again | Sides start at 11; winner +2 plus 1 per stroke of margin, loser −1 per stroke; tie 12 each. Max 24 |
| Fri | Better-Ball Sixes — **Team Cup** | Top 2 draft teams of four (snake); each group has a pair from each team | 1 per hole (½ tie), +2 per six won (+1 halved). Max 24 |
| Sat | Singles Nassau — **Team Cup** | Captains' Snake: send out a player, the other side answers, alternating | As Wednesday. Max 24 |

- **Individual Championship:** most points over the week (max 108). Partners earn their side's points. Tiebreaks: total Shadow Stableford, then Saturday back-nine Stableford.
- **Team Cup:** Friday and Saturday. Each match adds the side's points to its team once.
- **Daily prizes:** daily medal (best net Stableford) and skins. Closest to the pin and long drive are off unless a hole is set for that day.
- **Rotation:** groups and pairings are picked to put people with players they haven't played with yet. Pick cards mark players who are "new to you".
- **Handicaps:** 90% of course handicap for every match by default.

**Vegas** (available for any pairs day): each side's two scores make one number, low score first; the lower number wins the hole by the difference. Birdie flips, eagle multipliers and the other house rules are set per day in Setup (numbers from net or gross scores; natural or net birdies trigger flips; flips cancel when both sides birdie; eagle = flip, ×2 or ×3; 10+ goes first, second, or counts as 9; par penalty; optional $ per point). The Matches tab shows a hole-by-hole Vegas card with every flip and the running total. For the championship, Vegas pays 1 point per hole won (½ for a push) plus +2 per bet (front, back, overall) decided on Vegas points — max 24 like every other day.

Every day can be changed in Setup: the game, whether it counts for the Team Cup, how partners and groups are set, the allowance, and CTP/LD holes. Games: Singles Sixes, Better-Ball Nassau, Better-Ball Sixes, Vegas, Singles Nassau, Best-Ball 11s, Singles 11s. Partner and group methods: Rotation groups, Group Draft, Captains' Pick, The Shack Draft, Leaders' Draft, Rotation matchups, Call Your Shot, and for Team Cup days Team pairs and Captains' Snake. The **Rules** tab rebuilds the rulebook from those settings.

## What is in the repo

| Path | What it does |
| --- | --- |
| `public/index.html` | The tournament app (JT40 branding, rules book, game library and scoring engine). |
| `public/sync.js` | Live sync. Gives the page the same `db` and `downloads` calls it had on claude.ai, backed by this site's API. Each device checks for changes every 3 seconds. |
| `api/state.js` | `GET /api/state`: returns all tournament data. |
| `api/doc.js` | `PUT` / `DELETE /api/doc?path=…`: saves or removes one document (config, draft, side prizes, or one player's round scores). |
| `lib/store.js` | Storage in Upstash Redis, plus the optional edit-PIN check. |
| `vercel.json` | Serves `public/` as the site and turns off caching for the API. |

## Deploy on Vercel (about 10 minutes)

1. **Import the repo.** In Vercel, choose Add New → Project, then import `rkunka31/JT40`. Leave Framework Preset as **Other**. No build command is needed. Deploy.
2. **Add storage.** In the project, open the **Storage** tab, choose **Upstash for Redis** (free plan is plenty), and connect it to this project. This adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` environment variables. (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` also work.)
3. **Set an edit PIN (recommended).** Settings → Environment Variables → add `EDIT_PIN`, for example `4040`. Without it, anyone with the link can change scores.
4. **Redeploy** so the new variables take effect (Deployments → ⋯ → Redeploy).
5. Open the site. The header badge should read **Live sync**. Tap **Create tournament**, then fill in players and courses in Setup.

## Sharing it

- **Viewers** (TV, spectators): send the plain link. They see live scores but cannot change anything when `EDIT_PIN` is set.
- **Scorers** (one per group): send `https://<your-site>/?pin=4040`. The PIN is saved on that phone and removed from the address bar. Anyone without it gets asked for the PIN the first time they try to save.
- **TV**: open `https://<your-site>/#tv` and use Full screen.

## Moving data from the claude.ai artifact

If you already entered players, teams or scores in the artifact: open it, go to **Setup → Data → Copy backup** (or Download backup). On the new site, go to **Setup → Restore from backup**, paste, and tap Restore.

## Notes and limits

- If the storage is missing or unreachable, the badge reads **This device only** and scores save to that browser only. Those scores do not upload later. Fix the storage, reload, and re-enter or restore.
- Two people editing the *same* player's card on the same hole at the same moment: the last save wins. Normal use (one scorer per group) avoids this.
- Polling every 3 seconds across ~10 devices for a weekend stays well within the Upstash and Vercel free tiers.
