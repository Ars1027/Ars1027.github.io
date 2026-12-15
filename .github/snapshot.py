"""Use the newest complete snapshot if a music refresh fails."""
import json
import os
import sys
from pathlib import Path
from urllib.request import urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from sync_music import UID, refresh, saved, write_data


def deployed(name):
    with urlopen(f"https://ars1027.github.io/music/{name}.js", timeout=10) as response:
        data = response.read(4_000_000).decode("utf8")
    return json.loads(data.removeprefix(f"const {name} = "))


def main():
    scheduled = os.getenv("GITHUB_EVENT_NAME") == "schedule"
    report_due = os.getenv("REFRESH_REPORT") == "true"
    live = None
    try:
        library = deployed("library")
        samples = deployed("samples")
        if library["uid"] == UID and isinstance(samples, dict):
            live = library
            if library["updated"] >= saved("library")["updated"]:
                write_data("library", library)
                write_data("samples", samples)
    except (OSError, ValueError, KeyError, TypeError):
        print("Using the repository snapshot as the starting point.")

    try:
        refresh()
    except Exception as error:
        # Avoid printing request headers, payloads or raw upstream errors.
        print(f"::warning::Music sync unavailable ({type(error).__name__}). Keeping last snapshot.")
        if scheduled and not (report_due and live):
            sys.exit(1)
    latest = saved("library")
    if not latest.get("daily") or latest.get("uid") != UID:
        sys.exit("Incomplete music snapshot")
    if os.environ["NETEASE_MUSIC_U"] and any(
        os.environ["NETEASE_MUSIC_U"] in json.dumps(saved(name)) for name in ("library", "samples")
    ):
        sys.exit("Refusing to publish session data")
    deploy = "yes"
    if scheduled and not report_due and live and dict(live, updated=None) == dict(latest, updated=None) and samples == saved("samples"):
        deploy = "no"
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf8") as output:
        print(f"deploy={deploy}", file=output)


if __name__ == "__main__":
    main()
