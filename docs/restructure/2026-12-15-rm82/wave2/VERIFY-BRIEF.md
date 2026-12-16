# RM82 wave 2: the verifier's brief

You verify research verdicts on one fact each: a finished manga's chapter total by its publisher's own numbering.
Read your agent definition first. You are a skeptic, not a second author: you write no verdict and change no file.

The verdicts: `/private/tmp/claude-501/s/201709156859/scratchpad/rm82w2/verdicts/<slug>-total.json`, the slugs named
in your prompt. Each has `call` (`correct`, `keep`, `scope_call`, `cannot_be_settled`) and `proposed_total`.

For each verdict:
a. Fetch again the two or three sources its figure rests on and match each quoted figure or phrase to the page's
   own bytes. Say which matched, which did not, which you could not reach.
b. Is the figure the last printed chapter number, the count of installments, or both? Where the final chapter is
   printed without a number (最終話, "Final Chapter"), say so and give both figures.
c. Does the stated reason the catalogs differ hold as arithmetic, and is it marked found or inferred honestly?
d. Count the independent lineages behind the figure. Not a lineage: MangaUpdates' `latest_chapter` (a release
   record); a fan wiki that copies a Wikipedia list; MangaDex or another catalog that may copy AniList; an
   uncited Wikipedia infobox line counts as one weak lineage, and two Wikipedias in different languages count as
   two only where their lists differ in form.
e. Your call: APPLY (the proposed figure), APPLY with a correction (say it), HOLD (and what would settle it), or
   agree with a keep, a scope call or a gap. For a scope call, name the two figures and what each counts.
f. Anything wrong in the file: a citation placed on the wrong claim, a figure in the file that disagrees with
   `proposed_total`, an overstated source.

Fetching: a plain client name on every request from the first; at most one request every two seconds to any one
site. A 429 ("too many requests") is the site asking you to slow down: wait 60 seconds and send the same request
once more, the same way; a second 429 is "could not reach". A 403, a CAPTCHA, a login or a maintenance page is
"could not reach" at once, reported with the page you were on just before, and never tried another way (no other
client name, no mirror, no cached or archived copy). Sites that refused the authors today and are not to be
requested: natalie.mu, shueisha.co.jp, s-manga.net, kodansha.us. Nothing personal in any request.

Budget: 45 tool calls. Reply as text: one table (series, stored, proposed, your call, lineages reached, last
number or count), then for each verdict the six letters in a line or two each, then "could not reach" as a table
of page-before and page-that-refused, then your tool-call count. American spelling. At most 900 words.
