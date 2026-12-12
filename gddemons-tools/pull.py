#!/usr/bin/env python3
"""Pulls every Geometry Dash demon from five public lists and writes gddemons-data.js (a snapshot the page loads).

  python pull.py            pull everything (about 8 minutes: the ladder allows 25 levels a page, we ask once a second)
  python pull.py --fast     reuse raw/gddl.json if it exists, re-pull only the small lists
  python pull.py --out DIR  write gddemons-data.js into DIR (the scheduled job on the site uses this)

A list whose site does not answer keeps the rows already in gddemons-data.js, so one site being down never empties it.

Sources (all public, no login, generic client name, well under each site's rate limit):
  GD Demon Ladder   gdladder.com/api/levels            every rated demon + player-voted tier and enjoyment
  AREDL             api.aredl.net/v2/api/aredl/levels   every rated extreme demon, in order
  AREPL             api.aredl.net/v2/api/arepl/levels   platformer extreme demons, in order
  Pointercrate      pointercrate.com/api/v2/demons/listed
  Insane Demon List insanedemonlist.com/api/levels
  Pemonlist         pemonlist.com/api/list              platformer demons
"""
import json, os, sys, time, datetime, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
UA = "demon-list-builder/1.0"


def get(url, tries=5):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get("Retry-After") or 0) + 5 if e.code == 429 else 4 * (k + 1)
            print("  ", e.code, "waiting", wait, "s", flush=True)
            time.sleep(wait)
        except Exception as e:
            print("  ", type(e).__name__, "retrying", flush=True)
            time.sleep(4 * (k + 1))
    raise SystemExit("gave up on " + url)


def save(name, data):
    os.makedirs(RAW, exist_ok=True)
    json.dump(data, open(os.path.join(RAW, name + ".json"), "w", encoding="utf-8"), ensure_ascii=False)


def load(name):
    p = os.path.join(RAW, name + ".json")
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else None


def pull_gddl():
    part = load("gddl.part") or {"page": 0, "data": []}
    page, data = part["page"], part["data"]
    total = None
    while True:
        d = get(f"https://gdladder.com/api/levels?limit=25&page={page}")
        total = d["total"]
        if not d["data"]:
            break
        data += d["data"]
        page += 1
        if page % 20 == 0:
            save("gddl.part", {"page": page, "data": data})
            print(f"  ladder {len(data)}/{total}", flush=True)
        if len(data) >= total:
            break
        time.sleep(1.0)
    seen, out = set(), []
    for x in data:
        if x["id"] not in seen:
            seen.add(x["id"]); out.append(x)
    save("gddl", out)
    try: os.remove(os.path.join(RAW, "gddl.part.json"))
    except OSError: pass
    return out


def pull_pc():
    out, after = [], 0
    while True:
        d = get(f"https://pointercrate.com/api/v2/demons/listed/?limit=100&after={after}")
        if not d: break
        out += d; after = d[-1]["position"]
        if len(d) < 100: break
        time.sleep(1.0)
    return out


def previous(out_dir):
    """The snapshot already on disk, used for any list whose site does not answer."""
    try:
        t = open(os.path.join(out_dir, "gddemons-data.js"), encoding="utf-8").read()
        return json.loads(t[t.index("=") + 1:].rstrip().rstrip(";"))
    except Exception:
        return {}


def main():
    fast = "--fast" in sys.argv
    out_dir = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else HERE
    old = previous(out_dir)
    r1 = lambda v: None if v is None else round(v, 2)
    DIFF = {"Official": 0, "Easy": 1, "Medium": 2, "Hard": 3, "Insane": 4, "Extreme": 5}
    legacy = lambda x: 1 if x.get("status") == "Legacy" else 0

    crawled = [False]                                  # did the ladder really get asked just now?

    def ladder():
        raw = load("gddl") if fast else None
        crawled[0] = raw is None
        raw = raw or pull_gddl()
        # [id, name, creator, difficulty 0-5, tier, enjoyment, rate type, showcase video id]
        return [[x["id"], x["name"], x.get("publisherName") or "", DIFF.get(x["difficulty"], 0), r1(x["rating"]), r1(x["enjoyment"]),
                 x.get("rarity") or 0, x.get("showcase") or ""] for x in raw]

    def one(url, name, row, pick=lambda d: d):
        raw = pick(get(url)); save(name, raw)
        return [row(x) for x in raw]

    # key, label, fewest rows that count as a real answer, how to pull it
    jobs = [
        # [level id, name, position, legacy?, site id]
        ("aredl", "AREDL", 1000, lambda: one("https://api.aredl.net/v2/api/aredl/levels", "aredl", lambda x: [x["level_id"], x["name"], x["position"], legacy(x), x["id"]])),
        ("arepl", "AREPL", 100, lambda: one("https://api.aredl.net/v2/api/arepl/levels", "arepl", lambda x: [x["level_id"], x["name"], x["position"], legacy(x), x["id"]])),
        # [level id, name, position, creator]
        ("pc", "Pointercrate", 300, lambda: [[x["level_id"], x["name"], x["position"], (x.get("publisher") or {}).get("name") or ""] for x in pull_pc() if x.get("level_id")]),
        # [level id, name, position, creator, removed?]
        ("idl", "Insane Demon List", 200, lambda: [r for r in one("https://insanedemonlist.com/api/levels", "idl",
                                                   lambda x: [x.get("gdId"), x["name"], x["position"], x.get("publisher") or "", 1 if x.get("removalDate") else 0]) if r[0]]),
        ("pemon", "Pemonlist", 300, lambda: one("https://pemonlist.com/api/list?limit=2000", "pemon", lambda x: [x["level_id"], x["name"], x["placement"], x.get("creator") or ""], lambda d: d["data"])),
        ("gddl", "GD Demon Ladder", 10000, ladder),
    ]
    snap, fresh = {}, {}
    for key, label, least, fn in jobs:
        print(label, flush=True)
        rows = None
        try:
            rows = fn()
        except SystemExit as e:
            print("  failed:", e, flush=True)
        except Exception as e:
            print("  failed:", type(e).__name__, e, flush=True)
        fresh[key] = bool(rows) and len(rows) >= least
        if not fresh[key]:
            if not old.get(key):
                raise SystemExit(f"{label} did not answer and there is no saved copy to keep")
            print(f"  keeping the saved copy ({len(old[key])} rows)", flush=True)
            rows = old[key]
        snap[key] = rows
    if not any(fresh.values()):
        raise SystemExit("no site answered; nothing written")
    snap = {"pulled": datetime.date.today().isoformat() if fresh["gddl"] and crawled[0] else old.get("pulled", ""), **{k: snap[k] for k in ("gddl", "aredl", "arepl", "pc", "idl", "pemon")}}
    js = "window.GDD_SNAPSHOT=" + json.dumps(snap, ensure_ascii=False, separators=(",", ":")) + ";\n"
    open(os.path.join(out_dir, "gddemons-data.js"), "w", encoding="utf-8", newline="\n").write(js)
    print({k: (len(v) if isinstance(v, list) else v) for k, v in snap.items()}, f"-> gddemons-data.js ({len(js.encode('utf-8')) // 1024} KB)")


if __name__ == "__main__":
    main()
