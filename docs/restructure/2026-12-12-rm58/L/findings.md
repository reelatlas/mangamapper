Lovable is seen holding two kinds of access, but its own docs do not back the belief that it deploys our functions. Its GitHub App receives every push, and it is the one OAuth app on the Supabase organization, with access to the whole organization. That a push to `main` deploys the five functions through Lovable is still inferred. Lovable's docs describe deploying a function only when asked in its chat. For a project on its built-in backend they say a synced commit deploys nothing (l-26, l-29, l-50). What deploys on a push is still not confirmed. Two dashboard reads would settle it (`dashboard.jsonl` line 1).

**Traces in the repo**
- **Profile line:** it says the functions deploy "most likely by Lovable, until RM43" (l-1).
- **The one deploy seen:** the push of `6a1f2742` on 2026-12-08 was followed 18 seconds later by all five functions updated, with no deploy command run (l-2).
- **Ruled out:** Supabase's GitHub integration (not connected, l-4) and any workflow. `ci.yml` runs on manual dispatch only (l-13). `vercel.json` holds only the site's rewrite (l-14). `supabase/config.toml` holds only the project id (l-16).
- **Access seen on 2026-12-08:** Lovable is the one OAuth app authorized on the Supabase organization, access "Organization" (l-5). The lovable.dev GitHub App is installed (l-6).
- **Pushes:** my Lovable project lists every push of 2026-12-08 as "Pushed from GitHub", each "Build unsuccessful" (l-8).
- **My ruling:** keep Lovable until I am back on the project (l-9). RM43 sets the order: the new route, then a push proving it, then the access removed (l-10).
- **Leftovers:** RM9's Lovable-era security definer is untouched (l-11). The package name is still Lovable's template name (l-15). The About page shows "lovable, claude" (l-17).

**Git history** (names and dates only)
- **Lovable's bot (`gpt-engineer-app[bot]`):** 2,053 commits across all branches, 2025-12-17 to 2026-04-18 (l-18). Of these, 1,594 are on `main`, the last on 2026-03-07 (l-19).
- **My own:** 908 on `main`, 2026-03-07 to 2026-12-12 (l-19).
- **"Lovable":** one commit, the starting template, dated 2025-01-01 (l-20).
- **What the bot touched:** mostly `src/components` and `src/pages`, plus `.lovable/plan.md` in 201 commits (l-21). Its last change under `supabase/` was a migration on 2026-03-08, and it never touched `supabase/functions` (l-22).
- **A `.env` in history:** the bot committed one on 2025-12-17 holding the Supabase URL, project id and publishable key. I read the names only. It was deleted 2026-03-07 and is still in history (l-23).
- **`lovable-legacy`:** the bot's 407 commits after 2026-03-07 are only on this branch, whose tip is the bot's "Update plan" of 2026-04-18 (l-24).
- **The function bundles:** every commit to them is mine, starting 2026-08-22, four months after the bot's last commit. For example, `refresh-afl` has 147 commits on `main` (l-49). So Lovable's agent never wrote these functions; they only reach it through the sync.

**What Lovable's own pages say**
- **Sync:** two-way. Lovable commits its edits, and pushes to the synced branch appear in Lovable (l-25). One branch at a time (l-27). Disconnecting stops the sync "and changes nothing else" (l-28).
- **Functions:** on an external Supabase project, Lovable "writes the function, deploys it to your Supabase project" from a chat request (l-29). On its built-in backend, "Lovable does not deploy a changed Edge Function or run a new migration file when your commits sync" (l-26). Neither page describes a sync deploying functions to an external project.
- **Access:** linking an organization authorizes Lovable "for the organization you pick" (l-30). The GitHub App may "create and update repositories" (l-33). Uninstalling the App disconnects every project on that connection (l-34).
- **Disconnecting Supabase:** stops Lovable deploying functions and reading the schema, and changes nothing in the Supabase project (l-31).
- **Secrets:** they live in the Supabase project's own store, not in Lovable or the repo (l-32).
- **Cost:** Git sync is on every plan, Free included (l-35). Free is $0 with no card; Pro starts at $25 a month for 100 credits (l-36). Free and paid plans grant 5 build credits a day (l-37).
- **Leaving entirely:** the owner takes on "CI/CD pipelines and release processes" (l-38).

**What holding the deploy ourselves takes** (Supabase's pages)
- **By command:** `supabase login`, `supabase link --project-ref <ref>`, then one deploy command for every function (l-39).
- **By GitHub Actions:** Supabase's documented workflow deploys all functions on a merge to `main`, using a `SUPABASE_ACCESS_TOKEN` secret (l-40).
- **By Supabase's GitHub integration:** set up in Project Settings ▸ Integrations (l-42). Two catches:
  - It deploys only functions declared under `functions.<slug>` in `config.toml`. Ours declares none, so it would "deploy nothing and finish with a warning" (l-43, l-51).
  - With "Deploy to production" on, a push also applies new migrations (l-44). Each function is uploaded again only when its bundle changed (l-45).
- **Cost:** the GitHub integration and command deploys "work on all plans" (l-41). Supabase Free is $0 and pauses a project after a week idle; Pro is from $25 a month (l-46). Function calls: 500,000 included on Free, 2 million on Pro, then $2 per million (l-47). The platform audit log comes only with Team and Enterprise (l-48, my reading of the table's columns).

`holds.jsonl` lists 11 things, each with what Lovable does, the steps to hold it ourselves, and the stated costs. The one that matters is the deploy: on today's evidence, leaving Lovable costs $0 on either side. My Lovable plan is not seen, so that saving is unknown. `dashboard.jsonl` lists 9 questions only my dashboards answer.

**Not done:** no sign-in, no dashboard, no deploy, no setting touched. No page refused. Two claims in `holds.jsonl` have no row behind them: that the publishable key is not a secret, and the `LOVABLE_API_KEY` mention in `dashboard.jsonl`. Both come from Lovable pages I read but did not quote.

---

1. Answer: Lovable holds the repo (GitHub App, every push received, seen) and the whole Supabase organization (OAuth, seen); that it deploys the functions is inferred, and its own docs describe no sync that deploys them, so the deployer is still unconfirmed.
2. Strongest: l-26 / l-50, Lovable's git-sync page: "Lovable does not deploy a changed Edge Function or run a new migration file when your commits sync."
3. Strongest: l-43 / l-51, Supabase's GitHub integration deploys only functions declared in `config.toml`, and ours declares none; with "Deploy to production" on it also applies migrations (l-44).
4. Strongest: l-49 / l-22, every bundle commit is mine and starts 2026-08-22; the bot never touched `supabase/functions` and stopped 2026-04-18.
5. Not settled: what deployed at 2026-12-08 12:26 UTC. Settled by my Lovable project's activity for that push and Supabase ▸ Edge Functions deployments (`dashboard.jsonl` line 1).
6. Not settled: which branch Lovable syncs, my Lovable plan, and whether the remote migration history matches `supabase/migrations`. Each is in `dashboard.jsonl`. No page refused, so there is no before and refused pair to give.
7. Surprise: Lovable's docs contradict the project's working theory, and the bot's 407 later commits are only on `lovable-legacy`.
8. Tool calls: 38.
9. rowcheck: "51 rows: 6 code, 12 doc, 8 data, 25 web; 0 web unproven (read by the fetcher alone)" / "ok".
10. Files written (all in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/L/`):
    - The three outputs: `rows.jsonl`, `holds.jsonl`, `dashboard.jsonl`.
    - Scripts in `scripts/`: `authors.py`, `touched.py`, `text.py`, `git-evidence.sh`, `bundle-commits.sh`, `rows_repo.py`, `rows_web.py`, `holds_dash.py`.
    - Data in `data/`: git logs, author and path summaries, bundle counts, page texts.
    - Pages in `downloads/`: 12 saved pages (8 Lovable, 4 Supabase).