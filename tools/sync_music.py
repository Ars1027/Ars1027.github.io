"""Refresh public music data. Run with --serve for live local previews."""
import argparse
import json
import os
import time
import subprocess
from datetime import date, datetime, timedelta, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
MUSIC = ROOT / "music"
UID = 292079775
CACHE_SECONDS = 300


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def request(path, cookie=None):
    req = Request("https://music.163.com/api/" + path,
                  headers={"Referer": "https://music.163.com/", "User-Agent": "Mozilla/5.0"})
    if cookie:
        req.add_unredirected_header("Cookie", "; ".join(f"{k}={v}" for k,v in cookie.items()))
    with build_opener(NoRedirect).open(req, timeout=8) as response:
        data = json.load(response)
    if data.get("code") != 200:
        raise ValueError(f"NetEase code {data.get('code')}")
    return data


def cover(url):
    if url and (urlparse(url).hostname or "").endswith(".music.126.net"):
        return url.replace("http://", "https://", 1)
    return ""


def song(item):
    return dict(id=item["id"], title=item["name"],
                artist=" / ".join(a["name"] for a in item["ar"] if a.get("name")),
                image=cover(item["al"].get("picUrl")), album=item["al"].get("name"),
                seconds=round(item["dt"] / 1000))


def chart(period, cookie):
    key = "weekData" if period == 1 else "allData"
    items = request(f"v1/play/record?uid={UID}&type={period}", cookie)[key]
    return [dict(song(x["song"]), score=x["score"], plays=x.get("playCount") or None) for x in items]


def profile(cookie):
    info = request(f"v1/user/detail/{UID}")
    user = info["profile"]
    if user["userId"] != UID:
        raise ValueError("Wrong user")
    playlists = []
    offset = 0
    while True:
        # Only playlists listed to the public are eligible, even with owner access.
        batch = request(f"user/playlist/?offset={offset}&limit=100&uid={UID}")
        for p in batch["playlist"]:
            if p.get("privacy") != 0:
                continue
            playlists.append(dict(id=p["id"], title=p["name"], count=p["trackCount"],
                                  image=cover(p["coverImgUrl"]), creator=p["creator"]["nickname"],
                                  own=p["creator"]["userId"] == UID, revision=p.get("trackUpdateTime")))
        if not batch["more"] or not batch["playlist"]:
            break
        offset += len(batch["playlist"])
    visible = info.get("peopleCanSeeMyPlayRecord")
    return dict(uid=UID, name=user["nickname"], avatar=cover(user["avatarUrl"]),
                signature=user["signature"], level=info["level"], songs=info["listenSongs"],
                following=user["follows"], followers=user["followeds"],
                playlists=playlists, week=chart(1,cookie) if visible else [], total=chart(0,cookie) if visible else [],
                updated=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"))


def write_data(name, value):
    target = MUSIC / (name + ".js")
    temp = target.with_suffix(".tmp")
    text = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    temp.write_text("const " + name + " = " + text + "\n", encoding="utf8")
    temp.replace(target)


def saved(name):
    path = MUSIC / (name + ".js")
    return json.loads(path.read_text(encoding="utf8").split(" = ",1)[1]) if path.exists() else {}


def cloud_report(cookie):
    base = "content/activity/listen/data/"
    current = request(base + "realtime/report?type=week", cookie)["data"]
    end = int(current["startTime"]) - 86400000
    previous = request(base + f"report?type=week&endTime={end}", cookie)["data"]
    def days(block):
        rows = block["listenTimeDistributionBlock"]["durationDetails"]
        return [dict(day=row["period"], duration=row["duration"]) for row in rows]
    return dict(current=days(current), previous=days(previous))


def refresh(previews=False):
    cloud = os.getenv("GITHUB_ACTIONS") == "true"
    if cloud:
        if not os.getenv("NETEASE_MUSIC_U"):
            raise ValueError("Music secret is missing")
        cookie = {"MUSIC_U": os.environ["NETEASE_MUSIC_U"]}
        report = cloud_report
    else:
        try:
            from owner import report, session
            cookie = session()
        except ImportError:
            cookie = {}
    data = profile(cookie)
    prior = saved("library")
    try:
        stats = report(cookie) if cookie else None
        if stats and stats.get("current"):
            today = date.fromisoformat(data["updated"][:10])
            rows = stats["previous"] + stats["current"]
            minutes = {x["day"]: x["duration"] for x in rows if isinstance(x.get("duration"), int)}
            last_week = [(today - timedelta(days=i)).isoformat() for i in range(6, -1, -1)]
            if all(day in minutes for day in last_week):
                data["daily"] = [{"day":day, "minutes":minutes[day]} for day in last_week]
            elif all(x["day"] in minutes for x in stats["current"]):
                data["daily"] = [{"day":x["day"], "minutes":minutes[x["day"]]} for x in stats["current"]]
        elif stats:
            print("Weekly report unavailable. Check the local owner session.")
    except (OSError, ValueError, IndexError, subprocess.TimeoutExpired):
        print("Owner sync unavailable.")
    if cookie and not data.get("daily") and prior.get("daily"):
        raise ValueError("Report unavailable, retaining last complete snapshot")
    if cloud and (len(data.get("daily", [])) != 7 or
                  not any(row["plays"] for row in data["total"])):
        raise ValueError("No complete authorized music report")
    samples = {}
    old = saved("samples")
    versions = {p["id"]: p.get("revision") for p in prior.get("playlists", [])}
    for item in data["playlists"]:
        key = str(item["id"])
        if not previews and versions.get(item["id"]) == item["revision"] and key in old:
            samples[key] = old[key]
            continue
        try:
            playlist = request(f"v6/playlist/detail?id={key}&n=10",cookie)["playlist"]
            if playlist.get("privacy") == 0:
                samples[key] = [song(s) for s in playlist["tracks"][:10]]
        except (OSError, ValueError, KeyError, TypeError) as error:
            if cloud:
                raise
            print("Preview unavailable", key, error)
        time.sleep(0.45)
    if samples != old or not (MUSIC / "samples.js").exists():
        write_data("samples", samples)
        print("Saved previews:", len(samples))
    write_data("library", data)
    print("Synced", len(data["playlists"]), "playlists and", len(data["week"]), "weekly tracks")


class Site(SimpleHTTPRequestHandler):
    lock = Lock()
    last_attempt = -CACHE_SECONDS

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.headers.get("Host") not in ("127.0.0.1:8137", "localhost:8137"):
            return self.send_error(403)
        if urlparse(self.path).path in ("/music/library.js", "/music/samples.js"):
            with Site.lock:
                if time.monotonic() - Site.last_attempt > CACHE_SECONDS:
                    Site.last_attempt = time.monotonic()
                    try:
                        refresh()
                    except (ValueError, OSError, KeyError, TypeError):
                        print("Serving last saved music snapshot.")
        super().do_GET()

    def list_directory(self, path):
        self.send_error(404)

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if (not path.is_relative_to(ROOT) or any(part.startswith(".") for part in path.relative_to(ROOT).parts)
                or path.is_relative_to(ROOT / "tools")
                or path.is_relative_to(ROOT / "_sources") or path.suffix.lower() == ".pdf"):
            return self.send_error(404)
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--previews", action="store_true", help="Also refresh playlist samples")
    parser.add_argument("--serve", action="store_true", help="Refresh on visits, at most once every five minutes")
    args = parser.parse_args()
    MUSIC.mkdir(exist_ok=True)
    if args.serve:
        with ThreadingHTTPServer(("127.0.0.1", 8137), Site) as server:
            print("http://127.0.0.1:8137/music/", flush=True)
            server.serve_forever()
    else:
        refresh(args.previews)
