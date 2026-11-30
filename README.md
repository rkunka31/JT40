# JT40 — The Forty Invitational

The golf tournament app (Cup board, draft, live scoring, scorecards, side prizes, TV mode), set up to run on Vercel.

## The default week

| Day | Game | Who with | At stake |
| --- | --- | --- | --- |
| 1 | Four-Ball | Drafted teams, pairs | Cup (2 pts) · Merit · daily prizes |
| 2 | Foursomes (alternate shot) | Drafted teams, new partners | Cup (2 pts) · Merit · daily prizes |
| 3 | Singles | Team v team | Cup (4 pts) · Merit · daily prizes |
| 4 | Sixes (round robin) | Mixed groups, new partner every 6 holes | Merit · daily prizes |
| Final | Best-Ball Stableford | Re-draft: seeds 1–4 pick partners from 5–8 | JT40 Champions · daily prizes |

- **JT40 Champions** (the week's 1–2 winners): the pair that wins the Final.
- **The Cup**: team bragging rights, Days 1–3.
- **Order of Merit**: up to 1 point per player per day on Days 1–4. It sets the Final seeds, captains and small head starts.
- **Daily prizes**: daily medal (best net Stableford), skins, closest to the pin, long drive.

Every game, course, allowance and Cup value can be changed in Setup. The **Rules** tab rebuilds itself from those settings: the week overview, how you win, partners by day, handicaps, house rules, and a page for each day with that day's matches, strokes, tie rules and prizes. It prints cleanly.

Games available for Days 1–4: Four-Ball, Foursomes, Greensomes, Two-Person Scramble, Low-High, Aggregate, Singles, Sixes, Stableford Shootout, Net Stroke Shootout. Final: Two-Ball Stableford, Best-Ball Stableford, Best-Ball Net Stroke.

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
