#!/usr/bin/env python3
"""Pulls every star-rated level (Auto to Insane, plus which demons are platformers) and the most-downloaded unrated ones from the GD History search
(history.geometrydash.eu) and writes gdlevels-data.js.   python pull_levels.py [--fresh] [--out DIR]

The search returns at most 1000 hits and does not sort, so each star value is split into level-ID ranges until every
range holds fewer than 1000 levels. Generic client name, one request a second.
"""
import json, os, re, sys, time, datetime, codecs, urllib.request, urllib.parse, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
UA = "demon-list-builder/1.0"
BASE = "https://history.geometrydash.eu/api/v1/search/level/advanced/"
TOP = 400_000_000
UNRATED_MIN = 100_000
calls = 0


def get(flt):
    global calls
    url = BASE + "?" + urllib.parse.urlencode({"query": "", "limit": 1000, "filter": flt})
    for k in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=90) as r:
                calls += 1
                time.sleep(1.0)
                return json.loads(r.read().decode("utf-8"))["hits"]
        except Exception as e:
            wait = 6 * (k + 1)
            print("  ", type(e).__name__, getattr(e, "code", ""), "waiting", wait, "s", flush=True)
            time.sleep(wait)
    raise SystemExit("gave up on " + flt)


def pull_range(base, field, lo, hi, out):
    hits = get(f"{base} AND is_deleted = false AND {field} >= {lo} AND {field} < {hi}")
    if len(hits) >= 1000 and hi - lo > 1:
        mid = (lo + hi) // 2
        pull_range(base, field, lo, mid, out); pull_range(base, field, mid, hi, out)
    else:
        for h in hits: out[h["online_id"]] = h


# Unrated levels are not checked by anyone, so names with rude words are left out (kept rot13 so this file stays clean).
_STRONG = codecs.decode("shpx fuvg ovgpu avtt sntt phag cbea cravf intvan chffl juber fyhg anmv uvgyre ergneq uragnv crqb lnbv afsj ubeal zvys qeht guvpp yrjq", "rot13").split()
_WORD = set(codecs.decode("nff snt ubr xxx phz nany frk frkl encr encrq pbpx qvpx qvpxf gvgf obbo obbof ahqr ahqrf xlf", "rot13").split())
_LEET = str.maketrans("013457@$!", "oieastasi")
_TAUNT = re.compile(codecs.decode(r"\o(rerf|lbh|be|rkgerzryl|yvxr)\f+tnl\o|\otnl\f+(be|dhvm)\o", "rot13"))      # a word used as a taunt


def rude(*texts):
    for t in texts:
        low = (t or "").lower().translate(_LEET)
        squashed = re.sub(r"[^a-z]", "", low)
        if any(b in squashed for b in _STRONG): return True
        if any(w in _WORD for w in re.findall(r"[a-z]+", low)): return True
        if _TAUNT.search(low): return True
    return False


def dl_k(n):
    """Downloads in thousands, kept to two significant figures."""
    k = round((n or 0) / 1000)
    if k < 100: return k
    m = 10 ** (len(str(k)) - 2)
    return round(k / m) * m


def main():
    fresh = "--fresh" in sys.argv                      # ignore raw/gdh_*.json and ask the site again
    out_dir = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else HERE
    os.makedirs(RAW, exist_ok=True)
    rows, plat_demons = [], []
    for stars in range(1, 11):
        cache = os.path.join(RAW, f"gdh_{stars}.json")
        if os.path.exists(cache) and not fresh:
            got = {int(k): v for k, v in json.load(open(cache, encoding="utf-8")).items()}
        else:
            got = {}
            pull_range(f"cache_stars = {stars}", "online_id", 0, TOP, got)
            json.dump(got, open(cache, "w", encoding="utf-8"), ensure_ascii=False)
        print(f"stars {stars}: {len(got)} levels ({calls} requests so far)", flush=True)
        for i, h in sorted(got.items()):
            if stars == 10:
                if h.get("cache_length") == 5: plat_demons.append(i)
                continue
            feat = 0
            if (h.get("cache_featured") or 0) > 0: feat = 1
            if (h.get("cache_epic") or 0) > 0: feat = 1 + min(3, h["cache_epic"])
            rows.append((i, h.get("cache_level_name") or "?", h.get("cache_username") or "", stars,
                         dl_k(h.get("cache_downloads")), h.get("cache_length") or 0, feat))
    if len(rows) < 40000:                               # the site answered, but with far too little: keep the old file
        raise SystemExit(f"only {len(rows)} levels came back; not writing")
    # unrated: there are over 43 million, so only the ones with 100,000 downloads or more
    cache = os.path.join(RAW, "gdh_0.json")
    if os.path.exists(cache) and not fresh:
        got = {int(k): v for k, v in json.load(open(cache, encoding="utf-8")).items()}
    else:
        got = {}
        pull_range("cache_stars = 0", "cache_downloads", UNRATED_MIN, 200_000_000, got)
        json.dump(got, open(cache, "w", encoding="utf-8"), ensure_ascii=False)
    dropped = 0
    for i, h in got.items():
        if rude(h.get("cache_level_name"), h.get("cache_username")): dropped += 1; continue
        rows.append((i, h.get("cache_level_name") or "?", h.get("cache_username") or "", 0,
                     dl_k(h.get("cache_downloads")), h.get("cache_length") or 0, 0))
    print(f"unrated: {len(got)} levels with {UNRATED_MIN:,}+ downloads, {dropped} left out for their names ({calls} requests so far)", flush=True)
    rows.sort(key=lambda r: (-r[3], -r[4], r[0]))       # most stars first, then most downloaded
    creators, cidx = [], {}
    levels = []
    for i, name, by, stars, dl, ln, feat in rows:
        if by not in cidx: cidx[by] = len(creators); creators.append(by)
        # [id, name, creator index, stars (0 = unrated), downloads in thousands, length 0-5 (5 = platformer), rate type 0-4]
        levels.append([i, name, cidx[by], stars, dl, ln, feat])
    snap = {"pulled": datetime.date.today().isoformat(), "creators": creators, "levels": levels, "unratedMin": UNRATED_MIN, "platDemons": plat_demons}
    js = "window.GDL_SNAPSHOT=" + json.dumps(snap, ensure_ascii=False, separators=(",", ":")) + ";\n"
    open(os.path.join(out_dir, "gdlevels-data.js"), "w", encoding="utf-8", newline="\n").write(js)
    print(len(levels), "levels,", len(creators), "creators,", len(plat_demons), f"platformer demons -> gdlevels-data.js ({len(js.encode('utf-8')) // 1024} KB)")


if __name__ == "__main__":
    main()
