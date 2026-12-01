# JT40 — The Forty Invitational

The golf trip app for the JT40 week: a daily draft, live scoring, a rulebook that writes itself, scorecards, prizes and a TV board. Hosted on Vercel. The format is modelled on The Shack Open (points on every hole, bottom-of-the-table drafts, separate individual and partner titles), stretched over five days.

## The week (Tuesday–Saturday)

| Day | Name | Game | Draft |
| --- | --- | --- | --- |
| Tue | The Opener | Singles Sixes: 1 v 1 against each player in your group, six holes each | Group Draft: seeds 1 and 2 snake-draft foursomes (Day 1 seeds = Handicap Index) |
| Wed | Partners Day | Better-Ball Nassau | The Shack Draft: seeds 5–8 pick partners from 1–4, last place first |
| Thu | Call Your Shot | Singles Nassau | Call Your Shot: last place first, name your opponent |
| Fri | Moving Day | Greensomes Nassau | Leaders' Draft: seeds 1–4 pick partners from 5–8, first place first |
| Sat | Championship Saturday | Better-Ball Nassau | The Shack Draft, decides the Partner Championship |

**JT40 points, every match:** 1 per hole won (to the counting ball on better-ball days), +2 per bet won, +1 each per bet halved. The bets are front 9, back 9 and overall, or the three sixes on Sixes days. Max 24 a day, 120 for the week.

- **Individual Championship:** most JT40 points over five days. Tiebreaks: total Shadow Stableford, then Saturday back-nine Stableford.
- **Partner Championship:** Saturday's duo with the best combined net Stableford, racing every other duo.
- **Daily:** Duo of the Day (other team days), daily medal, skins, closest to the pin, long drive. The Prizes tab also flags the sandbagger clause.
- Seeds for every draft come from the standings after the previous day. Team-day duos are ranked by combined points and paired 1 v 2 and 3 v 4.

Every day's game, draft, course and allowance can be changed in Setup. Games: Singles Sixes, Singles Nassau, Better-Ball Nassau, Better-Ball Sixes, Foursomes, Greensomes, Scramble. Drafts: Group Draft, Call Your Shot, The Shack Draft, Leaders' Draft. The **Rules** tab rebuilds the rulebook from those settings, with the same sections as the Shack Open rulebook plus one page per day showing the draft results, matches, strokes and prizes.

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
