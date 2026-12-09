# R30: mangamapper brought level with the kit (2026-12-08)

One of the six sessions of claude-kit R30, run on sean-m1 while I slept, by the kit's brief
(`~/Projects/claude-kit/docs/runs/2026-12-08-r30/brief.md`). Depth: standard (code every session runs, W3; a full tidy,
the repo's first, with two read-only reviewers and one blind checker). No data was written, no deploy command was
run, no production endpoint was called, nothing was deleted that git does not hold.

**Corrected the same day, after 20:40 UTC: the cron gate IS deployed.** This record said it was built and not
deployed, and that the deploy was my step by hand. The push of `6a1f2742` deployed it. The section "The push
deployed the gate" below has what was read, what is not confirmed, and what it changes. My calls 1 is closed;
calls 11 and 12 are new.

## What was done

| piece | commit |
|---|---|
| RM9, first half: the five refresh functions refuse every call when `CRON_SECRET` is unset, empty or blank (503, the cause named); a wrong header is 401. One lib function (`scripts/ingest/lib/cron-auth.ts`), every runner wrapped in it, 31 tests, each runner's cases run with the old check put back (red, five times). Ledger rule `P41`, changelog §12.161, the five bundles rebuilt. **Its push deployed all five** (found later that day; the section below) | `6a1f2742` |
| The design system's step (kit frontend F107): three named text styles as tokens at the values the rules already set; the design inventory written from the code | `1c78a33d` |
| The design doc under its number: 56,801 to 23,581 bytes; every other line moved word for word to `DESIGN_LOG.md` by script; the Profile's `parts:` line; RM39 and RM40 | `44c95c04` |
| Tidy, code: 14 unused imports and locals, two dead files, the dialog and tooltip primitives, four unused exports, two packages, four stale comments; `noUnusedLocals` on | `c370c827` |
| Tidy, code: one footer part for three pages; the inventory written again (92 parts) | `930a7255` |
| Tidy, docs: 15 of the docs reviewer's 24 rows of stale fact fixed, and four more met on the way, in the README, `CLAUDE.md`'s router, architecture, the runbook, two skills and the research agent (of the other nine rows, seven are My calls 9, one is My calls 10, one is RM10) | `1d230409` |
| The state file's queue moved to the roadmap word for word (98% to 48% of its number); RM41 | `b953b021` |
| The explored-index's pointers follow the design doc's lines; one vocabulary line | `974003a6` |
| Seven lessons logged, each `kit: pending`; the edge deploy's command, read-before and read-back written into the consolidate skill | `44ce6a9e` |
| This record and my ten calls; changelog §12.162 | `a1775899` |
| The blind check of the learnings log (40 rows) and its seven gaps filled | `52f71aaa` |
| The marks at the bottom of `docs/LEARNINGS.md`: `Audited:` (the log's first audit), then `Tidied:` (the repo's first full tidy: fixed 52, for me 10, logged 3) | the last two commits of the pass |

Two things I decided by rule and say here:

- **503, not 401, for an unset secret.** The kit's survey of 2026-10-28 sketched `if (!secret || header !== secret) return 401`.
  An unset secret is the function's fault, not the caller's, and kit testing T15 says an unset value is refused and
  named: the body says `CRON_SECRET is not set on this function: every call is refused`. A wrong header is still 401.
- **The named text styles are named, not worn.** Naming them moves no pixel; wearing them can (My calls 2).

## The push deployed the gate (found 2026-12-08, after 20:40 UTC)

**What is true.** The cron gate is live on all five refresh functions since 12:26:59 UTC on 2026-12-08, and the
cron passes it.

**The evidence.** Read by the kit's session that day, read-only, and given to this one; this session read none
of it from production itself. The one line that is this session's own is marked.

- `supabase functions list --remote=ysjnqbnbtftjdepovpkt`: all five functions updated at 2026-12-08 12:26:59 UTC.
- This machine's reflog (this session's read): `6a1f2742` was committed at 12:26:39 UTC and pushed to `main` at
  12:26:41 UTC, 18 seconds before that time.
- `supabase functions download <name> --use-api` into a scratch folder, for each of the five: the deployed
  `index.ts` is byte for byte the repo's bundle at HEAD (`cmp`), and differs from the bundle at `6a1f2742^`.
- No session ran `supabase functions deploy`: this session's transcript has no such command.
- `supabase secrets list`: names `CRON_SECRET` (updated 2026-08-22). Vault holds `edge_anon_key`, `edge_base_url`,
  `edge_cron_secret`. `cron.job` has the five jobs, all active, at the migrations' schedules.
- `net._http_response`: the hourly calls at 15:40 through 20:40 UTC are all 200. So Vault's secret equals the
  function's, and the gate passes the cron.
- `ingest_runs`: 3,881 `ok` since 2026-08-22, 61 `error` (the last 2026-09-12), 24 left at `running` (the last
  2026-12-05).

**What is not confirmed.**

- **What deploys the functions on a push.** Most likely Supabase's GitHub integration (the dashboard shows it
  under Project Settings ▸ Integrations). It is not a workflow in this repo: `.github/workflows` holds `ci.yml`
  only, which runs on a manual dispatch and deploys nothing. My calls 11.
- **Whether a push that changes no bundle redeploys.** The thirteen pushes after `6a1f2742` that day (12:37 to
  14:02 UTC, this machine's reflog) changed no bundle, and the functions' updated time stayed at 12:26:59. Three
  of them landed between 12:37 and 12:44 UTC, around the hourly run at :40, and the run table's last `running`
  row is three days older. That reads as "no redeploy", and it is a reading, not a proof: a redeploy of
  identical code might not move the time.
- **What left the 24 `running` rows.** My calls 12.
- **Added later that day (about 22:05 UTC):** it is not Supabase's GitHub integration, which the first bullet
  above calls most likely: the dashboard shows GitHub not connected. Most likely Lovable (inferred, not observed).
  What was read is under My calls 11.

**What it changes.**

- The hold did not hold. The task said nothing was to be deployed that night, and the session kept to it as it
  understood it (no deploy command). The push was the deploy. The gate went live before anyone had read that
  `CRON_SECRET` was set; it was set, so the cron went on. Had it not been, every cron call would have been a 503
  from 12:40 UTC, with no run row to say so, until I woke.
- A commit that changes a built bundle is a deploy the moment it is pushed to `main`. A hold on a deploy is a
  hold on that push: the commit waits on a branch that does not deploy.
- The docs that called the deploy a step by hand are corrected in the commit that adds this section: `docs/STATE.md`,
  `docs/PLAN.md` RM9, `docs/architecture.md` §5, `docs/runbook.md` §7, the consolidate skill ▸ "2. Lib → edges",
  and an added line under changelog §12.161 and §12.162. The lesson is in `docs/LEARNINGS.md`.
- **Not changed, and why:** `CLAUDE.md`'s Profile still says `edge functions deploy by hand`. The correction was
  asked by the kit's session, and a session does not edit `CLAUDE.md` on another session's ask; the cause is
  also not confirmed. The line I would write is in My calls 11.

## My calls

1. **Deploy the cron gate to the five edge functions.** **CLOSED 2026-12-08: deployed by the push of `6a1f2742`
   (all five functions updated at 12:26:59 UTC), read back by the hourly cron calls of 15:40 through 20:40 UTC,
   all 200.** `CRON_SECRET` is set on the functions and equals Vault's `edge_cron_secret` (a 200 proves both).
   My words on it that morning: "I'm down to do what you recommended". Nothing is left to deploy. RM9's second
   half, the definer's `search_path`, stays open. The rest of this call is as it was written before the deploy
   was found, kept as the record of what the session believed: none of it is to do.
   - *As written:* Until I do, the deployed functions run the old check, and the hole (any caller with the public
     anon key can run a whole refresh) is open if `CRON_SECRET` is unset there.
   - **Where:** the built bundles `supabase/functions/refresh-*/index.ts` at `6a1f2742`; the rule `P41` in
     `docs/rules.md`; the route in `.claude/skills/consolidate/SKILL.md` ▸ "2. Lib → edges".
   - **Read first, (a) the secret is set on the functions:**
     `supabase secrets list --remote=ysjnqbnbtftjdepovpkt` must name `CRON_SECRET` (it shows a digest, never the value).
   - **Read first, (b) every caller sends it.** From the repo's files: there is one caller, the definer
     `public.invoke_edge_refresh(fn)`, which reads Vault's `edge_cron_secret` and sends it as `x-cron-secret`
     (`supabase/migrations/20260823150000_refresh_cron.sql:9-34`); five cron jobs call it, one a function
     (`refresh_cron.sql:40,46`, `afg_cron.sql:7`, `mu_cron.sql:8`, `anilist_rankings.sql:20`); no script and no app
     code calls a function (`grep -rn "functions/v1\|functions.invoke" scripts src`: nothing). A manual call (the
     `resolveBudget` body `refresh-anilist` takes) must send the header too.
   - **What I could not read without a sign-in:** whether `CRON_SECRET` is set on the deployed functions (the repo
     records only the Vault side, `docs/architecture.md` §5); whether Vault's `edge_cron_secret` exists and is the
     same value; whether the live `cron.job` rows and the live `invoke_edge_refresh` are the migrations'. In the SQL
     editor: `select name from vault.decrypted_secrets where name like 'edge_%';` (three rows) and
     `select jobname, schedule, command from cron.job order by jobname;` (five jobs).
   - **If `CRON_SECRET` is not listed:** set both sides to one new value in the same sitting, off the cron minutes:
     `supabase secrets set CRON_SECRET=<value> --remote=ysjnqbnbtftjdepovpkt`, then
     `select public.set_vault_secret('edge_cron_secret', '<value>');` with the service role. Deploying without it
     turns every cron call into a 503, and a refused call writes no `ingest_runs` row: the refreshes would stop and
     the run table would say nothing.
   - **The command** (from the repo root; Supabase CLI 3.5.0 on sean-m1, which asks before it changes a hosted
     project; its help read tonight, the command not run):
     `supabase functions deploy --remote=ysjnqbnbtftjdepovpkt refresh-afl refresh-afg refresh-anilist refresh-mu refresh-discovery`
     Off the cron minutes: :40 every hour; 08:10, 09:20, 09:50 UTC; Sunday 10:30 (a deploy in a run's minute kills
     the run, §12.155).
   - **Read back** (this starts a real `refresh-mu` run off its schedule: at most 20 stale rows, and most runs
     change nothing): `select public.invoke_edge_refresh('refresh-mu');` then
     `select status_code, left(content, 200) from net._http_response order by created desc limit 1;` is 200.
     401: Vault's secret is not the function's. 503: the function has none.
   - **Keeping it as is:** if the secret is set today, the old check already refuses a wrong caller and only the
     unset case differs; if it is not set, the hole is open now.
   - **Recommendation:** read (a) first. Listed: deploy as it stands. Not listed: set both sides, then deploy.
     RM9 closes when this and the definer's `search_path` (not started) are both shipped.

2. **Wear the named text styles, and rule on the odd sizes (RM40).**
   - **What:** `--tx-label`, `--tx-value`, `--tx-title` are named in `src/index.css` and no part wears one. Type is
     set by classes in 266 places (a grep of `src/**/*.tsx` at the close): `text-xs` 144, `text-sm` 96, and 26 in
     fifteen other sizes (`text-[10px]` 5, `text-[13px]` 3, `text-xl` 3, `text-[9px]` 2, `text-[11px]` 2,
     `text-base` 2, and one each of `[5px]`, `[6px]`, `[12px]`, `[15px]`, `[18px]`, `[0.64rem]`, `[0.68rem]`,
     `text-lg`, `text-2xl`).
   - **Keeping:** nothing looks different; kit frontend F4 stays unfinished (named, not worn, no gate).
   - **Changing:** each part's size classes become `font: var(--tx-…)`. The shorthand resets weight and variant, so
     each swap needs a render before and after; the fifteen odd sizes each become a named style or fold into the scale.
   - **Recommendation:** with the UI chip pass (RM12), which renders every part anyway; not before.
   - **Answered 2026-12-08:** Go with the recommendation. Nothing built: the styles are worn with the UI chip pass (RM12), not before; RM40 says so.

3. **Unused tokens and variants in `src/index.css`** (the token set is mine). Nothing reads any of these
   (a grep per name across `src/`):
   - `--sidebar-*`, eight tokens in three blocks (shadcn scaffold)
   - `--chart-1` to `--chart-5`
   - `--shadow-2xs`, `-xs`, `-xl`, `-2xl` and the bare `--shadow`
   - `--font-serif`, `--tracking-normal`
   - `--type-anime`, `--color-type-anime` and `section-band-anime` (the anime-only type was retired in T4.3)
   - `section-band-manga`, reached only by `SECTION_BAND.source_only` in `EpisodeList.tsx`, which no section can be
     (a section's type is canon, mixed or filler, by the type and by the database's check)
   - `@custom-variant dark` (no `dark:` class anywhere) and the `.light` block (never applied)
   - **Keeping:** no effect on the page; the inventory counts 108 named values, and about 30 of them are these.
   - **Recommendation:** remove all but `.light` and the `dark` variant, which are the theme question (RM35); no pixel moves.
   - **Answered 2026-12-08:** Go with the recommendation. Done in `bd05f210`: 27 named values and the two band utilities removed (the inventory counts 108 to 81), `.light` and the `dark` variant kept. No pixel moved: in the built stylesheet no rule read any of them before but the theme's own self-references and the two removed utilities, and none does after (68,944 to 67,516 bytes). **Two went back in `1c1a23e6`, before anything was pushed: `--shadow-2xs` and `--shadow-xs`.** The design doc's shadow rule says "`2xs`/`xs` are literally `none`", and that is what they are for: without them a part that wears `shadow-xs` (shadcn's default on several primitives) draws Tailwind's default shadow. My record listed them as dead; they are unread, not dead. Whether they go is call 13.

4. **Toasts follow the operating system's theme.** `src/components/ui/sonner.tsx` asks `next-themes` for the theme
   and the app has no `ThemeProvider`, so it gets "system": on a Mac in light mode a toast is light in a dark-only app.
   - **Before:** `theme={theme}` from `useTheme()` (system). **After:** `theme="dark"`, and `next-themes` can go.
   - **Recommendation:** pin dark, in a commit of its own (it is visible on a light-mode machine).
   - **Answered 2026-12-08:** Go with the recommendation. Done in `5c7bfb39`, a `(trial)` commit of its own (one revert undoes it): `theme="dark"`, `next-themes` uninstalled. Not rendered by the session. To look: a Mac in Light appearance, `https://mangamapper.vercel.app/auth`, sign in with a wrong password; the "Invalid email or password" toast is dark where it was light. In Dark appearance nothing changes.

5. **`TripleArrow`'s `compact` prop does nothing**, and four call sites pass it (two in `LibraryGroupedView.tsx`,
   two in `About.tsx`); its spacing branch left in the commits of 2026-03-07.
   - **Keeping:** as now. **Changing:** drop the prop and the four attributes (no pixel moves), or bring compact
     spacing back (a look).
   - **Recommendation:** drop it.
   - **Answered 2026-12-08:** Go with the recommendation. Done in `73ca7113`: the prop and the four attributes are gone; the built stylesheet is byte for byte the commit before it.

6. **Parts kept on purpose that nothing uses.** `src/components/SearchBar.tsx` (no importer; the old design doc
   kept it "for other surfaces"), `src/data/catalog/mockSource.ts` and its two functions in `mockAnime.ts` ("stays
   in-tree for offline reference"), `Kbd`'s `lg` and `sm` tiers, `StepperInput`'s `box` skin.
   - **Recommendation:** delete `SearchBar` and `mockSource` (git holds them; the field's grep replaced one, Supabase
     the other); keep the keycap tiers and the box skin, which are ruled vocabulary and small.
   - **Answered 2026-12-08:** Go with the recommendation. Done in `b0018bb1`: `SearchBar.tsx` and `mockSource.ts` deleted, with `getFilteredAnime` and `searchAnime` in `mockAnime.ts` and the two types only they used; the keycap tiers and the box skin kept. The built stylesheet lost 18 units, all classes only `SearchBar` wore, and gained none. The design doc's shadow rule no longer names the focused SearchBar. Left, for RM41: `getTopAiringAnime`, `getAllAnime` and the `DEV_FILLER` block in `mockAnime.ts` have no caller either.

7. **Three places this repo differs from the kit's frontend practice on purpose: write them into `CLAUDE.md`?**
   - F14: the brand tokens carry hue names (`syntax-cyan`); the role is in the doc's table. The brand is a syntax theme.
   - F35: shared class lists are `@utility` blocks in the stylesheet, Tailwind 4's own mechanism, not a TS recipes module.
   - F16: `GoogleIcon`'s four hex fills are a brand mark's own colors.
   - **Recommendation:** yes: a section "Where this project differs from the kit" with these three rows (kit W26);
     each stays as it is. `CLAUDE.md` has room (79% of its number).
   - **Answered 2026-12-08:** Go with the recommendation. **Not done, and it waits on one word from me in this repo's session.** The answer reached the session through the kit's session, and a session does not edit `CLAUDE.md` on another session's relay (Claude Code's own rule for messages between sessions). The section is written out under call 14; on my yes typed here it is one commit.
   - **Done 2026-12-08, on my yes typed in this repo's session ("Yes, all three"):** the section is in `CLAUDE.md`, after "Model policy", in `ebf7ba9e`.

8. **Quieter text by opacity (kit frontend F20).** The tone scale is `muted-foreground/60` and a type color at 0.45;
   the kit's sweep counted 119 classes with an opacity modifier (not counted again tonight). The kit says a muted token that passes contrast, never opacity.
   - **Keeping:** as now. **Changing:** new tokens at measured values, which is a look and a contrast reading.
   - **Recommendation:** measure the pairs first (S27), at the next tidy's guard step; keep until then.
   - **Answered 2026-12-08:** Go with the recommendation. Nothing built: the pairs are measured at the next tidy's guard step; a line in RM41 holds it.

9. **`docs/system-evolution.md` and `docs/restructure-plan.md` describe as planned what is done** (about fifteen places, by the docs reviewer's read:
   the air-date pass "deferred", the restructure charter "NOT started", T3.2 and T3.5 "planned", "eight hard
   invariants", "four edges", "88 of 258").
   - **Keeping:** a cold session reads them as live; `CLAUDE.md`'s router still points at the board.
   - **Recommendation:** retire both to `docs/restructure/` as history and drop the router row; their open items
     are already RM15, RM17, RM21 and RM25.
   - **Answered 2026-12-08:** Go with the recommendation. **Not done, stopped whole, for the same reason as call 7:** its last step drops `CLAUDE.md`'s router row, and moving the two files without that leaves the router pointing at nothing. What the move takes, read today so it is one pass on my yes: `git mv` of both into `docs/restructure/`; nine enforcement paths in the ledger (`t.ts` three, `p.ts` four, `r.ts` two) and `docs/rules.md` regenerated; `docs/data-pipeline.md:13`; the phase row of `docs/STATE.md`; the router row. One cite string in a ruling map (`lib/rulings/episode-types.ts:69`) names `docs/system-evolution.md` and is inside the built bundles: it stays as it is, a citation of where the ruling was written, so no bundle changes.
   - **Done 2026-12-08, on the same yes:** `7dbf9f23`. Both files are in `docs/restructure/`, each with a head note that it is history; the router row is gone; the nine enforcement paths, `docs/data-pipeline.md` and the phase row of `docs/STATE.md` follow; `docs/rules.md` regenerated; lib-hash unchanged, system census green.

10. **Dependabot and its four branches (RM11, my call of 2026-10-28: "dependabot off and its branches cleared").**
    Deleting a remote branch is a delete, so here is the list as it stands:
    - `origin/dependabot/github_actions/actions/checkout-7` (1 commit ahead of main, 2026-08-25)
    - `origin/dependabot/github_actions/actions/setup-node-7` (1 ahead, 2026-08-25)
    - `origin/dependabot/npm_and_yarn/dev-minor-patch-af1e868381` (1 ahead, 2026-11-10)
    - `origin/dependabot/npm_and_yarn/production-minor-patch-ca695e6467` (1 ahead, 2026-11-03)
    - `.github/dependabot.yml` still ignores `tailwind-merge >=3.0.0`; the repo is on 3.6.0.
    - Four more are level with main and hold nothing main lacks: `chore/modernize-toolchain`, `chore/tailwind-4`,
      `fix/pre-publish`, `wip-2026-12`. `lovable-legacy` and `theming` (RM35) were not compared.
    - **Recommendation:** delete `.github/dependabot.yml` and the four dependabot branches; the other four when I
      next tidy branches.
    - **Before the delete, each branch's last commit, so each can be put back** (read 2026-12-08 from
      `git for-each-ref refs/remotes/origin`; `git push origin <id>:refs/heads/<branch>` restores one while this
      machine's clone or GitHub still holds the commit):
      - `dependabot/github_actions/actions/checkout-7`: `5b125439e61c075bb8d3bae2c7e38e8c6581c169`
      - `dependabot/github_actions/actions/setup-node-7`: `be960701b7a2e016528a945dca8347cf4733396d`
      - `dependabot/npm_and_yarn/dev-minor-patch-af1e868381`: `2dd2651910b396d30562ca7e6014843709cbb481`
      - `dependabot/npm_and_yarn/production-minor-patch-ca695e6467`: `ed22a06f70f9f47721e0f90f09f025f62c46765c`
      - `.github/dependabot.yml` comes back with `git revert` of the commit that deletes it.
    - **Answered 2026-12-08:** Go with the recommendation. Done: `.github/dependabot.yml` deleted in `01e0cb9c`, which also holds the four ids above; the four branches deleted on GitHub with `git push origin --delete` after that commit was pushed, and read back: `git ls-remote --heads origin` lists `chore/modernize-toolchain`, `chore/tailwind-4`, `fix/pre-publish`, `lovable-legacy`, `main`, `theming`, `wip-2026-12`, and no `dependabot/` branch. The four other stale branches are not in this call.

11. **Confirm what deploys the edge functions on a push, then let the Profile say it** (added 2026-12-08, after
    the deploy was found).
    - **What:** a push to `main` deployed five functions with no command (the section "The push deployed the
      gate"). The cause is unconfirmed.
    - **Where to see it:** the Supabase dashboard, project `ysjnqbnbtftjdepovpkt`, Project Settings ▸
      Integrations: whether the GitHub integration is on for `reelatlas/mangamapper`, on which branch, and
      whether it deploys functions, migrations, or both. If it applies migrations too, a migration pushed to
      `main` runs against production the same way.
    - **Keeping it on:** a rebuilt bundle is live when it is pushed, and `P3` ("deploy every bundle") is met by
      the push. A hold is kept by keeping the commit off `main`.
    - **Turning it off:** the deploy is the command in the consolidate skill again, and nothing reaches the
      functions by a push.
    - **Then, `CLAUDE.md`'s Profile, before and after** (not changed by this session):
      before: `deploy: push main deploys (Vercel); edge functions deploy by hand, every bundle after any lib change (P3)`
      after, if it is the integration: `deploy: push main deploys (Vercel, and the edge functions: a pushed bundle is live); every bundle rebuilt after any lib change (P3)`
    - **Recommendation:** keep it on, and say so in the Profile. It closed the gap between built and deployed
      that `P3` and `P4` exist to hold, and one route is less to remember.
    - **Answered 2026-12-08:** "i need more help understanding what you mean by thi". **Open.** Nothing was done here. The kit's session is explaining it to me and went to read the Supabase dashboard in my Chrome; it met the sign-in page and waits for my sign-in. `CLAUDE.md`'s Profile line stays as it is until the cause is read.
    - **Read 2026-12-08, about 22:05 UTC, by the kit's session in my Chrome after I signed in** (each from its
      own page; this session read none of it but the last line):
      - Supabase, project `ysjnqbnbtftjdepovpkt` ▸ Project Settings ▸ Integrations: GitHub is NOT connected
        ("Connect GitHub"), the Vercel integration is not installed, no connections. **So it is not Supabase's
        GitHub integration**, which this call and the section above named as most likely.
      - Supabase ▸ Edge Functions: all five updated "10 hours ago"; 203 to 210 deployments each
        (`refresh-discovery` 43).
      - Supabase ▸ organization `srux` ▸ OAuth Apps ▸ Authorized apps: one app, Lovable, access "Organization".
      - GitHub ▸ Settings ▸ Installed GitHub Apps: lovable.dev is installed (with ChatGPT Codex Connector,
        Claude, Claude Design Import, Cursor, Vercel).
      - Not it, read from this machine: no git hook and no `core.hooksPath`, no deploy in `package.json` or
        `vercel.json`, no webhook on the repo (`gh api repos/reelatlas/mangamapper/hooks` is empty), no workflow
        run on the push, no deploy command in any of that day's transcripts for this repo.
      - Could not be read: Supabase's organization audit log (Team plan only; the account's audit log shows
        dashboard actions only). Lovable's own project page was not opened.
      - This session's own read: `git log --all --author=gpt-engineer-app` counts 2,053 commits by Lovable's
        bot in this repo, the last on 2026-04-18 (1,594 of them on `main`).
    - **The likely cause, inferred and not observed:** Lovable still holds both ends, the repo through its
      GitHub App and the Supabase organization through OAuth, and deploys the functions when `main` changes.
      What would confirm it: the Lovable project's own activity at 12:26 UTC on 2026-12-08, or revoking one
      side and seeing a push deploy nothing.
    - **What this does to the recommendation above:** it was written for Supabase's own integration, a route I
      would have chosen. If it is Lovable, the deployer is a tool whose bot last committed here in April, holding access
      to the whole Supabase organization. The choice is now: keep Lovable as the deployer, or replace it with a route I
      choose (Supabase's GitHub integration, or the command by hand) and then revoke Lovable. The kit's session
      is putting that to me. Mine to rule; nothing was acted on, and nothing was revoked.
    - **Until I rule, the Profile's line, if it is changed at all:** `deploy: push main deploys (Vercel, and
      the edge functions: by what is not confirmed, most likely Lovable); every bundle rebuilt after any lib
      change (P3)`. Not the line written above for the integration.
    - **One more read, by the kit's session:** my Lovable project "mangaMapper" lists every push of 2026-12-08
      as "Pushed from GitHub", by its commit subject, each "Build unsuccessful". So Lovable receiving every push
      is seen; that its sync is what deploys the functions is still inferred.
    - **Answered 2026-12-08** (in the kit's session, after reading the above): "Lovable as a deployer, yeah,
      we'll keep it until we work on it, and then we can address it and make sure we get it mapped to something
      that we do use. But yeah, until I go back on the project, I think as is fine." **Nothing changes now.**
      Lovable stays the deployer and keeps its access. When I am back on the project the deploy moves to a route
      I use, in the order RM43 gives: the new route first, proven by a push, and only then Lovable's access
      removed; removing it first would stop the deploys. Until then a change that must wait for my go stays off
      `main` (kit testing T107). The Profile's `deploy:` line in `CLAUDE.md` is not changed by this session: its
      before and after are the two lines above, for my word here.
    - **Done 2026-12-08, on my yes typed in this repo's session:** the Profile's line is changed in `73bac352`, to the wording under call 14 (`most likely by Lovable, until RM43`).

12. **The 24 rows of `ingest_runs` left at `running`** (the last on 2026-12-05).
    - **What:** a run whose invocation died before it closed its row stays at `running`.
    - **Already ruled: `G58`.** A run still `running` six hours after it started was killed (the edge wall clock);
      the census class `run_stuck` lists it, and the standard healer `scripts/ingest/heal-stuck-runs.ts` marks it
      `error` with a note that says so. No heal has run since the last data save point (2026-09-08), so the rows
      have stood since they were left. The next `npm run heal` marks them; nothing new needs a ruling to do that.
    - **What is worth my look:** `G58`'s budgets were built so that no run is killed. 24 since then (if they are
      all since then) is about eight a month, so some function still runs past its allowance, or something else
      kills it.
    - **What the repo's history says about a push as the cause:** no commit changed a built bundle between
      2026-09-08 00:30 UTC and 2026-12-08 12:26 UTC (`git log -- 'supabase/functions/refresh-*/index.ts'`). A row
      dated in that stretch, the one of 2026-12-05 among them, was not left by a push that changed a bundle. One
      was left that way before: afl #1391, by a deploy by hand in the run's minute (changelog §12.156).
    - **What was not read:** the rows themselves, so not which function they belong to. This session's one read
      was refused by Claude Code's permission check (a production read with the service key), and it did not try
      another way. The read is the census's own: `npm run census` prints `run_stuck` with each row's source and
      start.
    - **Recommendation:** at the next consolidate, read `run_stuck` by source before the heal marks the rows; if
      one function owns most of them, its budget is the fix (`G58`), as a piece on the roadmap.
    - **Answered 2026-12-08:** Go with the recommendation. Nothing built: `run_stuck` is read by source at the next consolidate, before the heal marks the rows; RM42 holds it.

13. **`--shadow-2xs` and `--shadow-xs`: keep them at `none`, or remove them?** (new 2026-12-08, from doing call 3)
    - **What:** two tokens no rule reads, each set to `none`. With them, a part that wears `shadow-xs` or
      `shadow-2xs` draws nothing; without them it draws Tailwind's default shadow. No part wears either today.
    - **Where:** `src/index.css` (the `@theme` block and `:root`); the rule in `DESIGN_SYSTEM.md` ▸ "Shadows are
      nearly banned".
    - **Recommendation:** keep them. They are the mechanism of a rule I wrote, and a shadcn primitive added later
      arrives wearing `shadow-xs`.

14. **The two `CLAUDE.md` edits that calls 7 and 9 need: yes, typed in this repo's session.** (new 2026-12-08)
    - **Why it is asked again:** my "go with the recommendation" came to the session through the kit's session,
      and a session does not change `CLAUDE.md` on another session's word.
    - **Call 7, a new section after "Model policy":**

      ```
      ## Where this project differs from the kit

      | kit rule | what this repo does | why |
      |---|---|---|
      | frontend F14: a token names a role, never a hue | the brand tokens carry hue names (`syntax-cyan`); each one's role is in `DESIGN_SYSTEM.md`'s table | the brand is a syntax theme |
      | frontend F35: a class list two files build is a recipe, written once | shared class lists are `@utility` blocks in `src/index.css`, not a TS recipes module | Tailwind 4's own mechanism |
      | frontend F16: no one-off values inside components | `GoogleIcon`'s four hex fills | a brand mark's own colors |
      ```
    - **Call 9, the router row that goes** (with the move described under call 9):
      before: ``| Restructure-phase board and T4.0 agenda | `docs/restructure-plan.md` |``
      after: the row is gone.
    - **A third, added after my ruling on call 11: the Profile's `deploy:` line.**
      before: `deploy: push main deploys (Vercel); edge functions deploy by hand, every bundle after any lib change (P3)`
      after: `deploy: push main deploys (Vercel, and the edge functions: most likely by Lovable, until RM43); every bundle rebuilt after any lib change (P3)`
    - **Recommendation:** yes to all three; the first two are what calls 7 and 9 already said, and the third makes
      the Profile say what a push does.
    - **Answered 2026-12-08, typed in this repo's session:** "Yes, all three". Done: `ebf7ba9e` (call 7), `7dbf9f23` (call 9), `73bac352` (the Profile's line). `CLAUDE.md` is 10,157 bytes.

15. **The cron gate's test timed out once, under load: give its first import room, at the next lib change.**
    (new 2026-12-08)
    - **What:** one gate run of this pass failed: `cron-auth.test.ts`, the first case that imports a runner, took
      6.4 s against the 5 s default. The machine's load average was 242 (the R30 sessions gating at once) and the
      whole suite took 45 s where it takes 5. The next run passed (load 170, suite 22 s). Nothing was changed to
      make it pass.
    - **Why it is not fixed now:** the test file is inside the lib hash (`scripts/ingest/lib-hash.ts` hashes test
      files too), so a change to it rebuilds the five bundles, and a pushed bundle is a deploy.
    - **Changing:** a warm-up import in a `beforeAll` with its own allowance, and test files taken out of the lib
      hash (they are not in a bundle), in one piece, with its bundles rebuilt and pushed off the cron minutes.
    - **Recommendation:** do both with the next lib change; until then a timeout in that test on a loaded
      machine is read as load first.

## Lessons, `kit: pending`

Each is a dated entry of 2026-12-08 in `docs/LEARNINGS.md`, its Promoted line ending `kit: pending`.

| the lesson, in a sentence | the case | the home I propose | new or refines |
|---|---|---|---|
| A check on a value that may be unset fails closed, in one shared function, and its test imports each real caller and is run once with the old check put back. | `if (secret && header !== secret)` in five functions, open when `CRON_SECRET` is unset | kit backend B28, which names this risk and says the fix waits | refines B28 (beside T15, T18) |
| Before a deploy that tightens what the far end must hold, read that it holds it, and write down what a refusal looks like there. | `P41` deployed to a project with no `CRON_SECRET` would stop every refresh with no run row | kit `practices/testing-gates-and-shipping.md` ▸ "Deploys" | new, beside T66 |
| Tailwind 4 reads every text file in the project, not the import graph: dead components ship their classes, and a doc that names a token changes the built CSS. | 3,358 bytes net left with three dead files; `docs/DESIGN-INVENTORY.md` made the build emit `--font-serif` | kit `practices/pitfalls.md` ▸ tailwind | new pitfall |
| Where the linter's unused-variable rule is off, the compiler's `noUnusedLocals` is the gate. | 14 unused imports and locals passed a gate that prints 456 warnings | kit testing T55 | refines T55 |
| A dynamic import in a Vitest test keeps a literal folder: Vite resolves one variable, in the file name only. | an import whose folder was a variable failed with "Unknown variable dynamic import"; a literal prefix works | kit `practices/pitfalls.md` ▸ vite (the limit is Vite's, in app code too) | new pitfall |
| A commit of part of the tree is gated on the whole tree: `gate && git commit` proves what the gate read, not what the commit holds. | `c370c827` turned `noUnusedLocals` on while one unused import it meant to remove sat in a file left for the next commit | kit testing T52 | refines T52 |
| A doc cut to its number is built from the old file's own lines, its log is generated from the lines not kept, and the proof reads the old doc from its commit. | `DESIGN_SYSTEM.md`, 231 lines, 0 lost; `docs/STATE.md`'s two cells | kit frontend F108's "How" and the `tidy` skill's `checklist.md` line on a design doc's history | refines F108 |
| Where a push to the deploying branch deploys, a commit that changes what is deployed is the deploy: a hold is kept on a branch, and "by hand" in a doc is read against the far end before it is leaned on. | the push of `6a1f2742` put the cron gate live while the docs, the task and the record all said the deploy was a step by hand; the secret was read only afterward | kit `practices/testing-gates-and-shipping.md` ▸ "Deploys", beside T66 and T107 | new (added after the pass, `kit: pending`) |

Carried 2026-12-08: the eight above are in the kit (claude-kit R30), each entry's Promoted line saying where. The two lessons of the answers pass (a token nothing reads can hold a default off; a timeout on a loaded machine is read as load first) are in the kit too: kit frontend F125 with a line in the `tidy` skill's checklist, and kit testing T30 with a bullet in the `orchestrate` skill's §5 (claude-kit `64afab4`, R31; each read in the kit before the mark came off). No entry of the log is `kit: pending` now. The log's `Audited:` line went back to stand after the entry it reads through, so the three entries written after that audit sit below it (kit docs D50).

## The kit's rules this pass leaned on

Applied, or visibly followed by this repo's code and docs:

- **Testing, gates, shipping:** T6, T15, T18, T27, T49, T51, T52, T54, T55, T58, T66, T78, T84, T103
- **Docs and hygiene:** D11, D15, D16, D17, D21, D29, D30, D39, D40, D49, D50, D51, D61
- **Frontend and design system:** F4, F29, F30, F31, F32, F33, F35, F106, F107, F108
- **Backend and data:** B26, B28, B31, B38, B43
- **Process:** W1, W3, W7, W10, W12, W13, W26
- **Pitfalls and machines:** K111, K119, K132, K134, H37
- **My standing rules:** S2, S5, S6, S7, S10, S22, S24, S26, S27, S29, S42, S43, S62, S67

## Where the kit fell short

- **The session's prompt named three headlines "flagged as labels (PF1 among them)" as this repo's.** They are
  not: the kit's record (`docs/runs/2026-12-07-milestone-5b.md:350`) names BS2 and BS11 (bigsmall) and PF1
  (portfolio). This repo's nine invariants each read as a sentence alone, so there is nothing to propose here.
- **`upkeep.py` printed `tidy: none on record` at the start and, after the first `(tidy)` commit, `0 finished
  pieces ... since the tidy of 2026-12-08`**, before any `Tidied:` mark was written: it took a commit's scope for the
  mark. The tidy skill says a tidy without the mark is counted as not run.
- **The tidy skill and the brief say a doc's history moves "by a script that finds every old line in its new
  file"**, which is the proof; neither says how the log is made. Made by hand it can lose a line the proof then
  catches late; generated from the lines the new doc does not hold, it cannot (lesson 6).
- **F32 and F108 pull against each other.** F32's worked example is this repo's fifteen motion patterns "each with
  timing"; F108 says the doc restates no value the code holds. I kept each pattern's name, rule and reduced-motion
  behavior and moved the timings to the log; the stylesheet and the contracts hold them.
- **`inventory.py` counts each export of a shadcn file as a part** (`DropdownMenuSub`, `SelectScrollUpButton`): 92
  parts where the sweep's reader counted 35. Right by its rule (one row a part), but 54 of the table's rows are
  the exports of 13 vendored primitive files; a `parts:` glob cannot say "one row a file". It also reads no part from the stylesheet's
  `@utility` blocks (the shared class lists here), since the `parts:` line names component files only.
- **The lessons skill's step 1a asks that the register card's `state` path be read:** the card
  (`idea-pad/ideas/mangamapper.md`) has `repo`, `url` and `stage: live`, all true, and no `state` field.
- **The Supabase deploy command is nowhere in the kit** (B28, T66 and the pitfalls give the mechanism, not the
  command); K119 gave the `--remote` fact that made it writable. It is in this repo's consolidate skill now.

## The sweep's list, row by row

`~/Projects/claude-kit/docs/runs/2026-12-07-milestone-6/sweep/mangamapper/gaps.md` (RM38), read against the files
as they stand tonight.

| row | standing |
|---|---|
| F4, no named text styles | named, `1c78a33d`; worn and gated: My calls 2 (RM40) |
| F5, the stale reference artifact kept as history | left: history only. Trigger: a gallery (F41), at a second theme |
| F14, hue names on the syntax scale | My calls 7 |
| F15, two token layers, tints mixed inside each utility | left. Trigger: the next token work, or a second theme |
| F16, the guard in words; F17, no guard on raw values | left: the foundations' third leg is the next tidy's step (F107: a step a tidy) |
| F16, 195 raw values in the parts | left with the guard, above |
| F16, `GoogleIcon`'s hex fills | My calls 7 |
| F20, quieter text by opacity | My calls 8 |
| F23, one active theme, `.light` unapplied; no theme test; theming parked | left. Trigger: my say on the theming branch (RM35); the `.light` block is in My calls 3 |
| F26, no `color-scheme`; F41, no gallery | left. Trigger: a second theme |
| F30, `compact` and `expanded` variants the part does not have | closed, `44c95c04` (the line is history, in the log) |
| F30, "50 files" of shadcn where 15 stood | closed, `44c95c04` (in the log; 13 stand now, `c370c827`) |
| F30, the doc named itself the source of truth | closed, `44c95c04`: the token file is, for values |
| F30, the stack line | closed, `44c95c04` (in the log; the stack is `CLAUDE.md`'s) |
| F30, the card surface at 11% | closed, `44c95c04`: no value restated; the log's head names it |
| F30, `tailwind.config.ts` | closed, `44c95c04` |
| F30, utilities listed as unused that no longer exist | closed, `44c95c04` (in the log) |
| F31, four parts with no inventory row | closed, `1c78a33d`: the script writes the inventory, the gate reads it |
| F35, `@utility` blocks, not a TS recipes module | My calls 7 |
| F35, the Select class string in three files | left: RM39, the phase-2 rework |
| F46, durations as literals in the utilities | left with the guard step |
| F76, two web font families | left: the faces are the look. A row of "differs" if I say so (My calls 7's section) |
| F81, HSL triplets bridged through `@theme` | left. Trigger: a second theme |
| the `dark:` variant on a class nothing sets | My calls 3 |
| the inventory grouped by folder and phase | closed, `1c78a33d`: levels by the script |
| the card's instrument described as code layers | left as it is: the doc now says only that the host owns the hook |
| the roadmap item to turn the system into a skill | left: RM17 stands |
| what it does that the practice does not say (four) | the kit's to weigh, not mine: seam-spacing tokens, the CVD-checked palette, the `meta-row` strut, copy as code |
| what it explored: 17 batches in no index | closed before this pass (`93a809f8`, `docs/restructure/EXPERIMENTS.md`); its pointers repointed in `974003a6` |

## Five kit rules moved into this repo's rules (2026-12-08, after the pass)

I ruled on the kit's 89 one-project principles ("I agree with your recommended": keep 83, move 6). Five of the
six are this repo's own machinery. Each was read whole in the kit and set beside the ledger; changelog §12.163.

| kit id | the rule, in the kit's words | this repo's id | added or already there |
|---|---|---|---|
| backend B23 | Every script is on a roster: standard, which runs in order, or event, which runs by hand on a named trigger. | `P33` (an unlisted script is refused), with `P20` (healers run from the roster), `P40` (an event script is read and dry-run first) and `P42` | already there; noted in `P33` and `P40` |
| backend B24 | No script deletes a canonical identity row: a deletion is a ledger entry made by a trigger. | `P40` | already there; noted |
| backend B25 | A new source enters through one checklist or not at all. | `G50`, its steps in `docs/runbook.md` §7 | already there; noted |
| backend B48 | A roster run stops at the first failure. | `P42` | **added**: the runner did it, no record said it |
| backend B54 | An approved repair moves to the manual tier. | `P8` | already there; noted |

- "Noted" is two things on the record: its origin says it stood in the kit as that id until 2026-12-08, and the
  kit id is an alias, so `kit backend B24` resolves in `docs/rules.md`'s alias index.
- `P42` was added by this repo's add-rule route, the three steps of it that apply (is it ruled already, the
  predicate, the record): the mechanism existed, there is no stored outcome to audit, no lib file changed, no
  bundle was rebuilt. `scripts/ingest/run-roster.ts` now cites `P42` where it cited `P32`.
- **What stands behind `P42`:** `ledger:check` fails if the stopping line leaves the runner. No test runs the
  runner against a failing step; that would take pulling its loop out of the script's top level. Worth adding? It
  is small, and the stop has held since 2026-08-26.
- **Noticed, not changed:** `G50`'s statement says "the same five steps" and `docs/runbook.md` §7 lists six (the
  edge rebuild and the docs are steps of their own there); the kit's B25 listed six. Rewording a statement I
  ruled is an amendment, so it is left as it is.

## What stands behind it

**Checked, by number:**

- The gate, at the pass's last commit (`b9844d14`), exit 0. Its last two lines:
  `ok   the repo has the kit's shape: profile, learnings, roadmap` and
  ``DUE  7 lessons in the log wait to go to the kit (`kit: pending` on the Promoted line; the `lessons` skill, §2, carries them and takes the mark off)``
  (a `DUE` fails no gate, kit testing T103; before them `tsc -b`, lint at 456 warnings and 0 errors, 378 tests in 36 files, the build, `ledger:check`, the
  shape step, all exit 0). `npm run system:census`: OK, nine lines, the edge bundles at lib-hash `fa5227d01019`.
- The cron gate: 31 tests. With the old check put back in one runner at a time, that runner's three unset and empty
  cases failed and the other 28 passed, for each of the five.
- The text styles: the built CSS before and after is identical once the three declarations are taken out
  (71,811 bytes each side).
- The dead-code commit: built CSS 71,964 to 68,606 bytes (the commit messages give 71,962, 68,604 and 71,809:
  those are character counts, two under the bytes); every piece of the new file stands in the old one in the
  same order, bar the theme block, which lost three variables nothing reads (`--color-black`, `--container-lg`,
  `--tw-space-x-reverse`) and gained `--font-serif` (the inventory doc names it: lesson 3).
- The design doc: `python3 docs/restructure/2026-12-08-r30-design-doc-proof.py` reads the doc at `6a1f2742`: 231
  lines of content, 0 in neither file. The state file:
  `python3 docs/restructure/2026-12-08-r30-state-queue-proof.py`: both cells word for word. Each proof was run once
  with a character removed and failed.
- **One commit does not pass alone.** `c370c827` (dead code) fails `tsc -b` if checked out by itself: it turned `noUnusedLocals` on, and the removal of `AnimeDetail.tsx`'s unused `Tv` import landed in the commit after it (`930a7255`), because I staged by path and the gate read the whole tree. Both were pushed together and every commit from `930a7255` on passes. Its message also says the unused imports were in seven files; they were in six.
- The two reviewers' findings were candidates: each fix was checked by the compiler, a grep or a `diff` before it
  was made.
- The learnings log was read by a blind checker, every home and every claim of today's entries: 40 rows, 33 hold,
  7 held in part, 0 failed. The seven are filled in the commit that moves the `Audited:` line: `noUnusedLocals`
  holds `src/` only (30 unused imports and locals in 16 files under `scripts/ingest` pass today: RM41); 3,358 bytes
  is net; the skill's read-before now names Vault and says the read-back starts a real run; two proposed kit homes
  are better neighbors (vite, the tidy checklist); the doc-cut's method is in the lesson only. It reran the five
  put-the-old-check-back cases and both proofs, and confirmed that `c370c827` fails alone.
- `python3 -I ~/Projects/claude-kit/tooling/project-shape.py .`: `ok   the repo has the kit's shape: profile, learnings, roadmap`,
  and one `DUE`: the seven lessons marked `kit: pending`, which the brief keeps out of the kit tonight; that is
  all that is left, and it is the kit session's to carry. `upkeep.py .`: `ok` for the tidy (0 pieces since the
  tidy of 2026-12-08), `ok` for the lessons (0 since the audit of 2026-12-08), and the same `DUE`.

**Not read back:**

- Nothing in production, by this session: not the functions' secrets, not Vault, not `cron.job`, not a function's
  response. The kit's session read them later that day (the section "The push deployed the gate"); what this
  record says of production rests on its reads, not on mine.
- The deploy command was written from the CLI's help, not run. It was never needed: the push deployed.
- The 24 `running` rows: this session's read was refused (My calls 12).
- The app was not rendered. No pixel claim here rests on a render: each rests on the built CSS or on the compiler.
- The reviewers did not check database counts, the 820 kB chunk, near-duplicate class lists, or props caller by caller.
- The kit's sweep rows were read against the files for the rows I closed; the rows left were not re-measured.

**Only my eye or device can judge:**

- Whether the short form of each rule in `DESIGN_SYSTEM.md` says what I meant by its paragraph in the log. The
  log's head says the doc is the rule and the log's detail still stands; the card interior (§4) and the part rules
  (§5) are the two sections cut hardest.
- Calls 2, 4, 5 and 8 are looks.
- The site after the dead-code commit, on my iPhone: nothing should differ.
