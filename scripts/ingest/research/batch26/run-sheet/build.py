"""build.py: my run sheet for batch 26 as one page I can answer on (run-sheet.html beside this file).

  python3 -I scripts/ingest/research/batch26/run-sheet/build.py      (from the repo's root)

The rows below are the one home of the run sheet: what only I can open (a sign-in, a browser check, a site whose rules
bar an agent, an episode to watch), each with the list it settles, the stored sentence, the exact address and the
question, with its answers as buttons. BY-HAND.md points here. The page is self-contained (no network at view time),
keeps my answers in the browser (localStorage) and copies them as text for the session. Same rows, same page: nothing
here reads the clock. The rows come from the verdicts' `could_not_reach` entries (out/*.json), gathered 2026-12-17.
"""
import html
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
YN = ["yes", "no"]

ARMS = {  # chapter -> (MangaDex chapter id, Viz's title, pages, volume), from MangaDex's chapter listing, read 2026-12-17
    3: ("c4953ffa-ec91-4099-9f3f-1e6fd81965b9", "Resonance", 18, 1), 4: ("84d52a46-e46f-41b4-ba65-ddc0ec675f72", "Activation", 19, 1),
    5: ("9602da76-5647-460c-9ab6-0092fb155efe", "Out of Control", 19, 1), 6: ("7ba00fb2-9161-4402-b0a8-086e8fcd136a", "The Past", 18, 1),
    139: ("759f0812-e208-48ac-8ba9-a338c594f622", "Proof", 23, 13), 140: ("c7d452f1-5e21-4d0b-8683-c95cb8e079b2", "Conception", 19, 13),
    144: ("3ac50af1-0c73-4a00-a137-3c083feed841", "Goat Song", 25, 14), 145: ("279dc418-c325-45ee-8de3-59946319467c", "Fruits", 17, 14),
    146: ("5b26fc8a-26b1-4cf5-a5a1-3054eafe44aa", "Three Magic Words", 18, 14), 147: ("56994a21-5457-490d-bbab-244037515806", "Nephilim", 18, 14),
    150: ("fb37e877-d1a3-45c0-8214-1eb7a4c3e6da", "Material", 18, 14), 151: ("d8f51004-39e0-4ad0-b9b2-b8309cdc51ea", "Edward", 18, 14),
    154: ("846154ff-195a-44eb-b97c-bd0bf5fea039", "Transcendence", 25, 14), 177: ("8fd897ab-2eaa-4558-aa9d-1f31b1f89717", "Breakdown", 24, 17),
    178: ("552ecc2b-bdab-4c0d-9cf9-b4c847ae8c46", "Dead or Alive", 19, 17), 179: ("170cf2e6-8de4-4d28-83fa-3cee5ccc3f3a", "Pulse", 19, 17),
    183: ("4ebe554b-dd64-4dae-82ce-11911554108f", "Inferno", 19, 17), 184: ("44283476-7562-4064-9d0e-7221ab164a20", "Prophecy", 19, 17),
    185: ("9de88aa7-15bf-4bb5-bb95-c420169e9f95", "Destiny", 18, 17),
}


def arms(ch, which, *qs):
    cid, title, pages, vol = ARMS[ch]
    n = 1 if which == "first" else pages
    return {
        "title": f'Chapter {ch}, "{title}" (volume {vol})',
        "where": f"{which} page ({n} of {pages})",
        "url": f"https://mangadex.org/chapter/{cid}/{n}",
        "qs": [{"q": q, "opts": opts} for q, opts in qs],
    }


SECTIONS = [
    {
        "key": "W", "title": "Episodes to watch",
        "sub": "Two lists are open only because no page says what the episode itself shows",
        "desc": "Both stream on Crunchyroll in the US (JustWatch, read 2026-12-17). Bandai Channel, the address the research found, plays only in Japan.",
        "items": [
            {
                "title": "Kingdom, season 1, episode 16", "settles": "settles this list", "stored": "48, 96-100",
                "where": "the whole episode, on Crunchyroll (Bandai Channel is locked to Japan)", "url": "https://www.crunchyroll.com/search?q=kingdom",
                "qs": [
                    {"q": "Xin and Ten at home three months on: dinner, night practice (chapter 48)", "opts": ["in it", "not in it"]},
                    {"q": "After Lü Buwei enters, he says he was behind an attempt on the king (chapter 98, p.26-32)", "opts": ["in it", "not in it"]},
                    {"q": "Cai Ze's \"I will only serve the strong\", then he leaves (chapter 98, p.35)", "opts": ["in it", "not in it"]},
                    {"q": "Meng Wu's report and the Six Great Generals exchange (chapter 98 p.35 to chapter 99 p.58)", "opts": ["in it", "not in it", "cut short"]},
                    {"q": "Lü Buwei and Li Si outside: \"What fun is there in certainty?\" (chapter 100's opening)", "opts": ["in it", "not in it"]},
                    {"q": "Zheng and Xin on the wall: the merchant, the mountain tribes, \"the next war\" (chapter 100, p.65-74)", "opts": ["in it", "not in it"]},
                    {"q": "The last scene of the episode", "opts": ["Ten reads the Wei call-up", "something else"]},
                ],
            },
            {
                "title": "ReLIFE, episode 14 (the first of the four final episodes)", "settles": "settles this list",
                "stored": "109-111, 116-128 (112-115 omitted/condensed)",
                "where": "the opening and the last scene, on Crunchyroll: the four final episodes, 14 to 17 (Bandai Channel is locked to Japan)", "url": "https://www.crunchyroll.com/search?q=relife",
                "qs": [
                    {"q": "Before the credits: a flashback of Hishiro's first year (her first meeting with Yoake, his collapse at work, the winter offer to repeat the year)", "opts": ["none", "one short scene", "several minutes"]},
                    {"q": "The last scene of the episode", "opts": ["Kaizaki and Hishiro in an empty classroom, he recalls her fireworks-day wish", "something else"]},
                ],
            },
        ],
    },
    {
        "key": "V", "title": "Episodes to check, only if I am watching anyway",
        "sub": "Each list here is already applied at medium confidence",
        "desc": "An answer would firm it up or correct a detail; nothing waits on these.",
        "items": [
            {
                "title": "BTOOOM!, episode 12", "settles": "a second check", "stored": "47 (p.31-46: Taira's delusion at the tower, relocated), 48 (from p.21: the lock-on and the Homing BIM attack), 49 (to p.43: Taira's death and Ryota's grief), 50 (complete, to its last page)",
                "where": "right after the opening delusion scene, and Taira's death", "url": None,
                "qs": [
                    {"q": "After the opening scene, the episode", "opts": ["shows the Homing BIM's approach on the ladder again", "picks up at the lock-on"]},
                    {"q": "A flashback of Taira's young son facing thugs", "opts": ["in it", "not in it"]},
                ],
            },
            {
                "title": "Orange, episode 13", "settles": "a second check", "stored": "21 (most: from its February letter page through the friends' cheer as Kakeru takes the chocolates), 22 (LAST LETTER, complete, through the time capsule burial)",
                "where": "the first minutes, the chocolates scene, the ending", "url": None,
                "qs": [
                    {"q": "A morning locker greeting before the Home Ec chocolates", "opts": ["in it", "not in it"]},
                    {"q": "Suwa's scene with the friends after Kakeru takes the chocolates", "opts": ["in it", "not in it"]},
                    {"q": "Anything after the time capsule burial (the adults, years later)", "opts": ["yes", "no"]},
                ],
            },
            {
                "title": "Fist of the Blue Sky: Regenesis, episode 9", "settles": "a second check", "stored": "254 (p.10-22: Erika at Fei Yan's grave, Yasaka's pistol, the magatama's history, Erika's mercy; …)",
                "where": "the minutes before the grave scene", "url": None,
                "qs": [{"q": "The ship back to Shanghai and the arrival at the port", "opts": ["in it", "not in it"]}],
            },
            {
                "title": "Attack on Titan, episode 80", "settles": "a one-source piece (RM81 wave 1, my call 3)", "stored": "END 123; 124 (opening) kept as a one-source partial",
                "where": "21:01 to 22:05, the last scene before the credits", "url": None,
                "qs": [
                    {"q": "Annie's father kneeling alone in the sand (chapter 124's first page, wordless)", "opts": ["in it", "not in it"]},
                ],
            },
            {
                "title": "Attack on Titan, episode 77", "settles": "the subtitle track and two page counts", "stored": "START 118, END 118: 117 (from Reiner pinning Eren to Zeke's arrival), 118, 119 (pp.1-2)",
                "where": "the middle, and the last minute before the credits", "url": None,
                "qs": [
                    {"q": "Reiner pins the Attack Titan and tears its jaw", "opts": ["in it", "not in it"]},
                    {"q": "Levi: \"the last person who should have that power is you, Eren\"", "opts": ["in it", "not in it"]},
                ],
            },
            {
                "title": "Attack on Titan, episode 86", "settles": "a page count the scan alone gives", "stored": "END 129; 130 (pp.1-4) as its post-credits scene",
                "where": "after the credits", "url": None,
                "qs": [
                    {"q": "Hange and Annie on the ship, setting the course for Odiha", "opts": ["after the credits", "before them", "not in it"]},
                ],
            },
            {
                "title": "Hunter x Hunter (2011), episode 136", "settles": "where its START sits (my call 2)", "stored": "START 315, END 318, rearranged {315-316}",
                "where": "the first three minutes", "url": None,
                "qs": [
                    {"q": "It opens on the narrated aftermath (five million survivors, refugees)", "opts": ["yes, under a minute", "yes, longer", "no"]},
                ],
            },
            {
                "title": "Hunter x Hunter (2011), episode 87", "settles": "the subtitle track", "stored": "a moved scene: 197 (p.12-13), the Queen's meatballs",
                "where": "around 02:34", "url": None,
                "qs": [
                    {"q": "The Queen asks for 250 meatballs a day", "opts": ["in it", "not in it"]},
                ],
            },
            {
                "title": "The Promised Neverland, episode 22", "settles": "a one-page lineage", "stored": "+ 171 (one scene): the Mamas' chips already disabled",
                "where": "around 16:48", "url": None,
                "qs": [
                    {"q": "Isabella says the chips in their chests were nullified in the system hack", "opts": ["in it", "not in it"]},
                ],
            },
            {
                "title": "The Promised Neverland, episode 15", "settles": "the subtitle track", "stored": "END 55 [50]: 50, 51, 52, 54 (the HELP room), 55",
                "where": "around 17:13, and the last minute", "url": None,
                "qs": [
                    {"q": "Mujika's people explain the shelter's water and geothermal power", "opts": ["in it", "not in it"]},
                    {"q": "It ends on a phone call behind a closing door", "opts": ["yes", "no"]},
                ],
            },
            {
                "title": "Demon Slayer, episode 26", "settles": "the size of chapter 51's share", "stored": "END 53 [51] proposed (a flag, not applied)",
                "where": "between the reflex test and the biwa", "url": None,
                "qs": [
                    {"q": "The Lower Moons summoned before Muzan", "opts": ["most of the meeting", "only its end", "not in it"]},
                ],
            },
            {
                "title": "Jujutsu Kaisen, episode 59", "settles": "the subtitle track and a finale's tail", "stored": "END 181 [174]: ch 181's first pages",
                "where": "the last minutes", "url": None,
                "qs": [
                    {"q": "Yuta spares Ryu and Uro and takes their points", "opts": ["in it", "not in it"]},
                ],
            },
        ],
    },
    {
        "key": "A", "title": "Project ARMS: 22 pages, free to open",
        "sub": "Three lists wait on these: episodes 2, 42 and 48",
        "desc": "The scan site the agents read does not carry this series, and MangaDex bars agents from its page images, so the session does not page through its reader, in my browser either: I open a page and it reads my screenshot. Fastest: open each link in order, press Cmd+Shift+3, and say the shots are on my Desktop. The first one is done.",
        "groups": [
            {"title": "Episode 2", "stored": "3-4 (bulk = 4)", "items": [
                arms(3, "last", ("Chapter 3 ends on", ["Claw seizing Katsumi as a hostage", "later in the fight", "something else"])),
                arms(4, "first", ("Chapter 4 opens on", ["Claw saying Ryo is Hayato's kin", "Katsumi breaking free", "later in the fight", "something else"])),
                arms(4, "last", ("Chapter 4 ends on", ["the Jabberwock flinging Claw", "the escape from the police", "the next-day talk (Hayato's village, Keith)", "something else"])),
                arms(5, "first", ("Chapter 5 opens on", ["the next-day talk (Hayato's village, \"Keith\", nanomachines)", "Takeshi", "something else"])),
                arms(6, "first", ("Chapter 6 tells", ["Hayato's village", "Takeshi's accident with Maya", "something else"])),
            ]},
            {"title": "Episode 42", "stored": "139-154", "items": [
                arms(139, "first", ("Chapter 139 opens on", ["the Drakken story", "Tillinghast starting to tell Alice's story", "something else"])),
                arms(140, "first", ("Already inside Tillinghast's telling (Alice's conception, the Chapel children)", YN)),
                arms(144, "last", ("Chapter 144 ends on", ["Alice being shot", "Azazel breaking out", "something else"])),
                arms(145, "last", ("Azazel's fusion with Alice (the four original ARMS) is done by this page", YN)),
                arms(146, "first", ("This page is", ["still Alice's story", "the present day (Takeshi in Alice's world)"])),
                arms(147, "first", ("The Keith series (White's clones) enters here", YN)),
                arms(150, "first", ("Black is here, the first clone to take an ARMS, razing the lab", YN)),
                arms(151, "first", ("Tillinghast is giving the four cores to the boy Edward", YN)),
                arms(154, "last", ("The flashback is over (present day, Samuel urging Ryo)", YN)),
            ]},
            {"title": "Episode 48", "stored": "~178-185, 191-192 (…)", "items": [
                arms(177, "last", ("Chapter 177 ends", ["at the self-destruct and the way down to Alice", "running on into the collapse"])),
                arms(178, "first", ("Chapter 178 opens on", ["Huey in the rubble", "Dewey's last words", "the group heading down", "something else"])),
                arms(178, "last", ("Huey has died by this page", YN), ("Samuel has been wounded shielding Al", YN)),
                arms(179, "first", ("This page is", ["still the collapse (Samuel, Al, Huey)", "the lead-in to Keith Silver"])),
                arms(183, "last", ("After Silver's defeat, the tower's collapse begins here", YN)),
                arms(184, "first", ("Chapter 184 opens on", ["Black's Pandora's-box line", "Samuel's last scene with Iwao", "something else"])),
                arms(184, "last", ("Samuel is dead by this page, Iwao beside him", YN)),
                arms(185, "first", ("Chapter 185 opens on", ["Samuel's end", "Black's Pandora line", "the story moved to Violet", "something else"])),
            ]},
        ],
    },
    {
        "key": "H", "title": "Wiki pages behind a browser check",
        "sub": "Heaven's Lost Property 12: a second source for a list applied at medium",
        "desc": "The live wiki answers an agent with a challenge and the archive holds no copy. I open the three, then tell the session \"go\" and it reads what I have open.",
        "items": [
            {"title": "Chapter 20, \"Date\"", "settles": "a second check", "stored": None, "where": "the chapter's summary", "url": "https://soranootoshimono.fandom.com/wiki/Date",
             "qs": [{"q": "This page", "opts": ["is open: read it", "would not open"]}]},
            {"title": "Chapter 15, \"Toy\"", "settles": "a second check", "stored": None, "where": "the chapter's summary", "url": "https://soranootoshimono.fandom.com/wiki/Toy",
             "qs": [{"q": "This page", "opts": ["is open: read it", "would not open"]}]},
            {"title": "Chapter 13, \"Multiply\"", "settles": "a second check", "stored": None, "where": "the chapter's summary", "url": "https://soranootoshimono.fandom.com/wiki/Multiply",
             "qs": [{"q": "This page", "opts": ["is open: read it", "would not open"]}]},
        ],
    },
    {
        "key": "S", "title": "Second checks behind a sign-in or a purchase",
        "sub": "Only if I have the account",
        "desc": "Each list is applied at medium on a fan scan alone; an official page would be its second source. None blocks anything.",
        "items": [
            {"title": "We Never Learn 15: chapter 56 on Viz", "settles": "a second check", "stored": "54, 56", "where": "first page and last story page (a Shonen Jump membership)",
             "url": "https://www.viz.com/shonenjump/we-never-learn-chapter-56/chapter/16847?action=read",
             "qs": [{"q": "First page: the chapter's title over Kirisu's memorization lecture", "opts": YN + ["no access"]},
                    {"q": "Last story page: Nariyuki carrying Kirisu to bed, then \"the next day\"", "opts": YN + ["no access"]}]},
            {"title": "We Never Learn 15: chapter 55 on Viz", "settles": "a second check", "stored": "54, 56", "where": "first page (a Shonen Jump membership)",
             "url": "https://www.viz.com/shonenjump/we-never-learn-chapter-55/chapter/16881?action=read",
             "qs": [{"q": "First page: the \"I love you\" game at the maid café", "opts": YN + ["no access"]}]},
            {"title": "Fist of the Blue Sky 9: the publisher's web reader", "settles": "a second check, and which count our numbers follow", "stored": "254 (p.10-22: …)",
             "where": "open 桜下の語らい, then go to the next chapter, 慈悲深き幼心 (it may ask a purchase)", "url": "https://comic-zenon.com/episode/2550912964933788375",
             "qs": [{"q": "The number the reader prints on 慈悲深き幼心", "opts": ["253", "254", "another number", "no access"]},
                    {"q": "Its page 10: the cemetery opens on this page", "opts": YN + ["no access"]},
                    {"q": "Its page 19: Erika tells the magatama's history", "opts": YN + ["no access"]}]},
            {"title": "Heaven's Lost Property 12: the publisher's trial of volume 4", "settles": "a second check", "stored": "14, 15 (opening page: the painted-on smile mask washed off Ikaros's face), 20",
             "where": "the first story page and the one after (a free trial read)", "url": "https://bookwalker.jp/de88a1c68c-9fe8-45d2-920d-f3672642fb43/?sample=1&from=1",
             "qs": [{"q": "First story page: Tomoki washing the painted-on mask off Ikaros's face", "opts": YN + ["no access"]},
                    {"q": "The next page is already the Harpies planning", "opts": YN + ["no access"]}]},
            {"title": "Orange 13: LETTER 21 (第21話), a paid chapter, or volume 5", "settles": "a second check", "stored": "21 (most: …), 22 (…)",
             "where": "first story page and last three story pages (a purchase on Comic Action, or the book)", "url": "https://comic-action.com/",
             "qs": [{"q": "First story page is a locker greeting, directly before the letter page dated 2月14日", "opts": YN + ["no access"]},
                    {"q": "The last three story pages are Suwa's scene, closing on 明日", "opts": YN + ["no access"]}]},
        ],
    },
]


def number(sections):
    """ids: W1, W1.2 … one a question; an item with one question is its bare id"""
    out = []
    for s in sections:
        n = 0
        groups = s.get("groups") or [{"title": None, "stored": None, "items": s["items"]}]
        gs = []
        for g in groups:
            items = []
            for it in g["items"]:
                n += 1
                iid = f"{s['key']}{n}"
                qs = [{"id": iid if len(it["qs"]) == 1 else f"{iid}.{i + 1}", "q": q["q"], "opts": q["opts"]} for i, q in enumerate(it["qs"])]
                items.append({"id": iid, "title": it["title"], "settles": it.get("settles"), "stored": it.get("stored"), "where": it["where"], "url": it.get("url"), "qs": qs})
            gs.append({"title": g["title"], "stored": g["stored"], "items": items})
        out.append({"key": s["key"], "title": s["title"], "sub": s["sub"], "desc": s["desc"], "groups": gs})
    return out


# what I have answered, by question id: the row stays in its place with the answer and takes no buttons
DONE = {
    "W1.1": "the dinner is in it, about 3:13 (supper ready, Shin stuffed, Ten 'peaceful'); night practice not seen (my viewing, 2026-12-17)",
    "W1.2": "not noted by me; Crunchyroll's own description has the 'scarcely veiled threat' (the recaps place it)",
    "W1.3": "in it, at 14:45: he serves only those of real strength; he does not leave (my viewing, 2026-12-17)",
    "W1.4": "in part: at 16:36, still in the hall, the legs line and 'my underlings will quietly keep control'; I could not say whether the title is named",
    "W1.5": "not as the manga has it: the old man and Lü Buwei talk walking down the steps, no carriages; then Lü Buwei alone in a carriage, cut against the rooftop talk",
    "W1.6": "in it, before the notice (my viewing, 2026-12-17)",
    "W1.7": "the notice, about 23:00; Shin is the one reading it",
    "W2.1": "one short scene, about 1.5 minutes: the recruitment and first meeting, people eating at tables, her stuck at her desk; no scolding, no collapse (my viewing on a fan site, 2026-12-17; Crunchyroll's license has expired)",
    "W2.2": "something else: the two alone in the classroom, she dozes, he nearly touches her hair, 'I think I'm in love with her'; no fireworks wish (report 139's scene, not 128's)",
    "V1.1": "shows the approach on the ladder again, then the lock-on (my screenshots, 2026-12-17)",
    "A1": "later in the fight: Hayato faces Claw and tells Ryo and Katsumi to run (my screenshot, 2026-12-17)",
    "V1.2": "not in it: the flashback I saw is Ryota's own past, a small boy and then an adolescent, before Taira dies (my viewing, 2026-12-17)",
    "S1.1": "no access: Viz asks a paid Shonen Jump subscription (checked in my browser 2026-12-17)",
    "S1.2": "no access: the same",
    "S2": "no access: the same",
    "S3.1": "253 (the reader's chapter list, read in my browser 2026-12-17; the last chapter is 254)",
    "S3.2": "no access: the chapter asks 40 points",
    "S3.3": "no access: the same",
    "H1": "read in my browser 2026-12-17: the page has no summary",
    "H2": "read in my browser 2026-12-17: its plot summary is empty",
    "H3": "read in my browser 2026-12-17: three sentences, the spring flower viewing; nothing of episode 12",
}
DATA = number(SECTIONS)
seen = set()
for s_ in DATA:
    for g_ in s_["groups"]:
        for it_ in g_["items"]:
            for q_ in it_["qs"]:
                if q_["id"] in DONE:
                    q_["done"] = DONE[q_["id"]]
                    seen.add(q_["id"])
assert seen == set(DONE), f"an answered id is not a question of the sheet: {sorted(set(DONE) - seen)}"
TOTAL = sum(1 for s in DATA for g in s["groups"] for it in g["items"] for q in it["qs"] if "done" not in q)
TEMPLATE = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()
page = TEMPLATE.replace("/*DATA*/", json.dumps(DATA, ensure_ascii=False).replace("</", "<\\/")).replace("<!--TOTAL-->", html.escape(str(TOTAL)))
open(os.path.join(HERE, "run-sheet.html"), "w", encoding="utf-8").write(page)
print(f"run-sheet.html: {len(DATA)} sections, {sum(len(g['items']) for s in DATA for g in s['groups'])} things to open, {TOTAL} questions open, {len(DONE)} answered")
