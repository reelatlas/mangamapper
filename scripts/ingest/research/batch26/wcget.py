"""One paced, logged request to a surveyed reader site or its image hosts, shared by every agent of a wave.

Hosts: read from scripts/ingest/lib/read-from/tool-hosts.json, the hosts whose record in the Read-from register
(docs/read-from.md, RM96) says they are read through this tool only; written by `npm run ledger:docs`. Without that
file every host is refused. Today: Weeb Central and its three image hosts; twbzmg.com and its two (SCAN-SURVEY-3.md).

usage:
  python3 -I wcget.py --list <list-name> --out <file> <url>            fetch one URL to a file
  python3 -I wcget.py --list <list-name> --images <chapter-id>         print a chapter's page-image URLs, one a line
  python3 -I wcget.py --count <list-name>                              images fetched so far for a list

What it holds for every caller (PROTOCOL.md, "A fan scan may be a source"):
  - one request at a time across ALL agents, 12 s after the last one to any of these hosts (Weeb Central asks 10 s);
  - each host's robots file read first and alone (kept 6 h). A file that names `Claude-User`, or that does not answer
    200 or 404, stops the host (exit 3): it goes to Sean with the other sources to try. A path the file disallows
    for every agent (`*`) is weighed, not a stop (my ruling of 2026-12-31, kit S73): the page is fetched at this
    tool's pace and what the file says goes in the log. A file that names only training crawlers (ClaudeBot,
    anthropic-ai, Claude-Web) is no bar (my call 87, 2026-12-17);
  - a plain client name, no Referer, no cookies, no retry but one after a 429 (60 s later) or a timeout (120 s later);
  - the first refusal of a host stops that host for every caller (exit 3): report it, do not work past it;
  - a 404 is not a refusal: the address does not exist (exit 5), the host stays open; two timeouts in a row are
    "could not reach" and stop the host (exit 3);
  - a cap of page images a list (default 40; --cap N only where the brief gives the number): exit 4 past it.
Exit 0 on a 200. Everything is logged to <lockdir>/log.tsv.

<lockdir> is the folder named by the environment variable WCGET_DIR: one folder a wave, in the session's scratch
space, shared by every agent of the wave (it holds the clock, the robots files as read, the stops and the log).
The tool refuses to run without it. Written 2026-12-17 for batch 26's wave 6 (PROTOCOL.md, "A fan scan may be a
source"): three readers 30 s apart each was a promise each agent kept alone; one clock keeps it for all of them.
"""
import fcntl
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

LOCKDIR = os.environ.get("WCGET_DIR", "")
UA = "mangamapper-research/1.0"
GAP = 12
HOSTS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "lib", "read-from", "tool-hosts.json")


def tool_hosts():
    """The register's hosts for this tool. None (every host refused) when the file is missing or unreadable, or when its
    `hosts` is anything but a list of strings (null, a number, a mapping, a list holding anything else)."""
    try:
        with open(HOSTS_FILE, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return ()
    hosts = data.get("hosts") if isinstance(data, dict) else None
    if not isinstance(hosts, list) or not all(isinstance(h, str) for h in hosts):
        return ()
    return tuple(hosts)


HOSTS = tool_hosts()
IMG = re.compile(r"\.(png|jpe?g|webp)(\?|$)", re.I)
# the agent this tool fetches for: a group that names it stops the host until Sean has said (kit S73); the training
# crawlers (claudebot, anthropic-ai, claude-web) are not it, and a file that names only them is no bar (my call 87)
CLOSES = ("claude-user",)


def die(code, msg):
    print(msg, file=sys.stderr)
    sys.exit(code)


def log(listname, kind, status, size, url):
    with open(os.path.join(LOCKDIR, "log.tsv"), "a") as f:
        f.write(f"{time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}\t{listname}\t{kind}\t{status}\t{size}\t{url}\n")


def count(listname):
    n = 0
    try:
        for line in open(os.path.join(LOCKDIR, "log.tsv")):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 4 and p[1] == listname and p[2] == "image" and p[3] == "200":
                n += 1
    except FileNotFoundError:
        pass
    return n


def raw_get(url):
    """One request, paced against the shared clock. Caller holds the lock."""
    stamp = os.path.join(LOCKDIR, "last")
    try:
        last = float(open(stamp).read().strip())
    except (FileNotFoundError, ValueError):
        last = 0.0
    wait = last + GAP - time.time()
    if wait > 0:
        time.sleep(wait)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            body, status = r.read(), r.status
    except urllib.error.HTTPError as e:
        body, status = b"", e.code
    except Exception as e:  # noqa: BLE001
        body, status = repr(e).encode(), 0
    with open(stamp, "w") as f:
        f.write(str(time.time()))
    return status, body


def robots_ok(host, path, listname):
    """Read the host's robots file (first and alone, cached 6 h) and judge the path."""
    cache = os.path.join(LOCKDIR, f"robots-{host}.txt")
    if not os.path.exists(cache) or time.time() - os.path.getmtime(cache) > 6 * 3600:
        status, body = raw_get(f"https://{host}/robots.txt")
        log(listname, "robots", status, len(body), f"https://{host}/robots.txt")
        with open(cache, "w") as f:
            f.write(f"#status {status}\n" + (body.decode("utf-8", "replace") if status == 200 else ""))
    text = open(cache).read()
    status = int(text.split("\n", 1)[0].split()[1])
    if status == 404:
        return True, "no robots file (404)"
    if status != 200:
        return False, f"robots file answered {status}"
    groups, agents, fresh = [], [], True
    for raw in text.split("\n")[1:]:
        line = raw.split("#", 1)[0].strip()
        if ":" not in line:
            continue
        k, v = (s.strip() for s in line.split(":", 1))
        k = k.lower()
        if k == "user-agent":
            if not fresh:
                agents = []
            agents.append(v.lower())
            fresh = True
            groups.append((agents, []))
        elif k in ("disallow", "allow"):
            fresh = False
            if groups:
                groups[-1][1].append((k, v))
    said = "robots allows"
    for ags, rules in groups:
        named = [a for a in ags if any(x in a for x in CLOSES)]
        star = "*" in ags
        for k, v in rules:
            if k != "disallow" or not v:
                continue
            if named:
                return False, f"robots names {named[0]} with Disallow: {v}"
            if star:
                pat = re.escape(v).replace(r"\*", ".*").replace(r"\$", "$")
                if re.match(pat, path):
                    said = f"robots disallows {v} for *: weighed, not a stop"
    return True, said


def get(url, listname, kind):
    host = url.split("/")[2]
    path = "/" + url.split("/", 3)[3] if url.count("/") >= 3 else "/"
    if host not in HOSTS:
        if not HOSTS:
            die(2, f"REFUSED by the tool: no list of hosts in {HOSTS_FILE} (run npm run ledger:docs), so every host is refused.")
        die(2, f"REFUSED by the tool: {host} is not one of {HOSTS} (docs/read-from.md). A new image host is reported to the session, not fetched.")
    stop = os.path.join(LOCKDIR, f"stop-{host}")
    if os.path.exists(stop):
        die(3, f"HOST STOPPED: {host}: {open(stop).read().strip()}. Report it; do not work past it.")
    ok, why = robots_ok(host, path, listname)
    if not ok:
        with open(stop, "w") as f:
            f.write(why)
        die(3, f"HOST STOPPED: {host}: {why}. Report it; do not work past it.")
    if "weighed" in why:
        log(listname, "robots-weighed", 0, 0, f"{url}  ({why})")
    status, body = raw_get(url)
    if status == 429:
        log(listname, kind, status, 0, url)
        time.sleep(60)
        status, body = raw_get(url)
    if status == 0:
        log(listname, kind, status, 0, url)
        time.sleep(120)
        status, body = raw_get(url)
        if status == 0:
            log(listname, kind, status, 0, url)
            with open(stop, "w") as f:
                f.write(f"could not reach: two timeouts in a row on {url}")
            die(3, f"HOST STOPPED: {host} could not be reached (two timeouts in a row on {url}). Report it; do not work past it.")
    log(listname, kind, status, len(body), url)
    if status == 404:
        die(5, f"NOT FOUND (404): {url}. The address does not exist; this is not a refusal and the host stays open.")
    if status != 200:
        with open(stop, "w") as f:
            f.write(f"answered {status} to {url}")
        die(3, f"HOST STOPPED: {host} answered {status} to {url}. Report it; do not work past it.")
    return body


def main():
    a = sys.argv[1:]
    if not LOCKDIR:
        die(2, "WCGET_DIR is not set: name the wave's shared folder (see this file's head).")
    os.makedirs(LOCKDIR, exist_ok=True)
    if a and a[0] == "--count":
        print(count(a[1]))
        return
    if len(a) < 4 or a[0] != "--list":
        die(2, __doc__)
    listname, cap = a[1], 40
    rest = a[2:]
    if rest[0] == "--cap":
        cap, rest = int(rest[1]), rest[2:]
    with open(os.path.join(LOCKDIR, "lock"), "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        if rest[0] == "--images":
            url = f"https://weebcentral.com/chapters/{rest[1]}/images?is_prev=False&current_page=1&reading_style=long_strip"
            body = get(url, listname, "page-list").decode("utf-8", "replace")
            srcs = re.findall(r'src="(https://[^"]+\.(?:png|jpe?g|webp))"', body)
            print("\n".join(srcs))
            print(f"{len(srcs)} files", file=sys.stderr)
            return
        if rest[0] != "--out" or len(rest) != 3:
            die(2, __doc__)
        out, url = rest[1], rest[2]
        is_img = bool(IMG.search(url))
        if is_img and count(listname) >= cap:
            die(4, f"CAP: {listname} has had {count(listname)} page images (cap {cap}). Stop and say which pages would settle it.")
        body = get(url, listname, "image" if is_img else "html")
        with open(out, "wb") as f:
            f.write(body)
        print(f"200 {len(body)}B -> {out}" + (f" (image {count(listname)} of {cap} for {listname})" if is_img else ""))


main()
