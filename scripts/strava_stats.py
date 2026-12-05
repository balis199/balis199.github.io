"""Fetch running stats from the Strava API and write them as JSON for the site.

Run by .github/workflows/strava-stats.yml (weekly + manual). Credentials come
from GitHub repo secrets via environment variables and are never written to
the repo. Stdlib only, so the workflow needs no pip install.

Note: the Strava API v3 has no personal-records endpoint, so "PRs" here are
approximated from the activity history: for every run whose GPS distance falls
in a generous window around an official race distance, the moving time is
pace-projected onto the exact official distance, matching how Strava derives
its own distance records.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

TOKEN_URL = "https://www.strava.com/oauth/token"
ACTIVITIES_URL = "https://www.strava.com/api/v3/athlete/activities"
MAX_PAGES = 50  # 50 * 200 = 10k activities, well within the daily read limit

# name -> (min meters, max meters, official meters, json key); windows are generous because
# GPS-measured race distances drift around the official ones. Each run's moving time is pace-projected onto the exact official distance (moving_time * official / measured), matching how Strava derives its distance records
DISTANCES = {
    "marathon": (41500, 43000, 42195, "marathon_pr"),
    "half": (20500, 21600, 21097.5, "half_pr"),
    "10k": (9700, 10300, 10000, "10k_pr"),
}

# Official chip times from the race results, which take precedence over the
# pace-projected Strava moving times for these races
CHIP_TIME_OVERRIDES = {
    "marathon_pr": "3:59:32",  # TCS Amsterdam Marathon 2025, chip time (Sporthive)
    "half_pr": "1:43:55",  # NN CPC Loop Den Haag 2026, netto tijd (ACN Timing)
}


def api_call(req: urllib.request.Request) -> dict | list:
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        print(f"HTTP {e.code} from {req.full_url}: {body}", file=sys.stderr)
        raise


def get_access_token() -> str:
    payload = urllib.parse.urlencode(
        {
            "client_id": os.environ["STRAVA_CLIENT_ID"],
            "client_secret": os.environ["STRAVA_CLIENT_SECRET"],
            "refresh_token": os.environ["STRAVA_REFRESH_TOKEN"],
            "grant_type": "refresh_token",
        }
    ).encode()
    req = urllib.request.Request(TOKEN_URL, data=payload)
    return api_call(req)["access_token"]


def get_activities(token: str) -> list[dict]:
    activities: list[dict] = []
    for page in range(1, MAX_PAGES + 1):
        url = f"{ACTIVITIES_URL}?page={page}&per_page=200"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
        batch = api_call(req)
        if not batch:
            break
        activities.extend(batch)
    return activities


def fmt_time(seconds: float) -> str:
    seconds = int(seconds)
    h, rem = divmod(seconds, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def compute_stats(activities: list[dict]) -> dict:
    runs = [a for a in activities if a.get("type") == "Run"]
    stats: dict = {}
    for lo, hi, official, key in DISTANCES.values():
        efforts = [a for a in runs if lo <= a.get("distance", 0) <= hi]
        # pace-project each run's moving time onto the exact official distance
        projected = [
            a["moving_time"] * official / a["distance"]
            for a in efforts
            if a.get("distance") and a.get("moving_time")
        ]
        stats[key] = fmt_time(min(projected)) if projected else None
    lo, hi, _, _ = DISTANCES["marathon"]
    stats["marathons"] = sum(1 for a in runs if lo <= a.get("distance", 0) <= hi)
    lo, hi, _, _ = DISTANCES["half"]
    stats["half_marathons"] = sum(1 for a in runs if lo <= a.get("distance", 0) <= hi)
    return stats


def main() -> None:
    out_path = sys.argv[1] if len(sys.argv) > 1 else "assets/data/strava.json"
    activities = get_activities(get_access_token())
    stats = compute_stats(activities)
    stats.update(CHIP_TIME_OVERRIDES)
    stats["updated"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    stats["source"] = "Official chip times for marathon/half PR; Strava API v3, pace-projected best times for the rest"
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)
        f.write("\n")
    runs = [a for a in activities if a.get("type") == "Run"]
    print(f"{len(activities)} activities fetched, {len(runs)} runs")
    for a in sorted(runs, key=lambda a: a.get("distance", 0), reverse=True)[:5]:
        print(
            f"  longest run: {a.get('distance', 0) / 1000:.2f} km in "
            f"{fmt_time(a.get('moving_time', 0))} ({a.get('name', '?')})"
        )
    print(json.dumps(stats, indent=2))


if __name__ == "__main__":
    main()
