# MediaWiki:Gadgets-definition on Community Central (rows o-30, o-31)

1. It is the configuration page of MediaWiki's Gadgets extension: each line defines one gadget (a JavaScript tool) and how it loads.
2. Read 2026-12-12 through `action=parse` (downloads/cc-gadgets-def.json, 939 bytes): two sections, `internal-gadgets` and `interface-gadgets`, seven gadgets.
3. internal: interwiki, interwiki2 (right InterwikiEdit), cu (checkuser), templates (blog-articles-edit).
4. interface: accountage (quicktools), wham (delete, block, rollback), dda (posts:deleteall).
5. Every one loads through ResourceLoader with a dependency on `ext.fandom.ContentReview.legacyLoaders.js`.
6. Every one is gated by a staff or moderator right, so none can be turned on by an ordinary account, and none was.
7. They are moderation and staff tools (account age, mass delete or block, check-user, interwiki editing).
8. Nothing on the page reads, exports or rate-limits wiki data, and nothing in it bears on a program reading a series wiki.
9. What does bear on reading is elsewhere: api.php itself (o-29), the database dumps (o-26) and the Terms (o-1 to o-8).
10. Line 1 is reasoned from the page's own format; MediaWiki's docs on the Gadgets extension were not fetched.
