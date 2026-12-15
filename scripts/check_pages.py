"""Consistency check for the static pages and their project thumbnails.

Every page duplicates the navbar and footer markup by design (no build step,
see AGENTS.md). This script fails if those blocks drift apart across the
*.html files, so a change to one page cannot be forgotten on the others.

Run from the repo root:  python scripts/check_pages.py
Stdlib only. Exits non-zero and prints the offending pages on mismatch.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXPECTED_SCRIPTS = [
    "assets/js/feedback-config.js",
    "assets/js/feedback.js",
    "assets/js/main.js",
]


def block(html: str, start_marker: str, close: str) -> str:
    start = html.index(start_marker)
    end = html.index(close, start) + len(close)
    return html[start:end]


def main() -> int:
    pages = sorted(ROOT.glob("*.html"))
    if not pages:
        print("no HTML pages found")
        return 1

    errors: list[str] = []
    reference: dict[str, str] = {}

    for page in pages:
        html = page.read_text(encoding="utf-8")
        name = page.name

        for label, marker, close in [
            ("navbar", '<header class="navbar"', "</header>"),
            ("footer", '<footer class="footer"', "</footer>"),
        ]:
            b = block(html, marker, close)
            if label not in reference:
                reference[label] = b
            elif b != reference[label]:
                errors.append(f"{name}: {label} differs from {pages[0].name}")

        scripts = re.findall(r'<script src="([^"]+)"></script>', html)
        if scripts != EXPECTED_SCRIPTS:
            errors.append(f"{name}: script tags {scripts} != {EXPECTED_SCRIPTS}")

        ids = re.findall(r'id="([^"]+)"', html)
        dupes = sorted({i for i in ids if ids.count(i) > 1})
        if dupes:
            errors.append(f"{name}: duplicate element ids: {', '.join(dupes)}")

        for card in re.findall(
            r'<article class="card\b[^>]*>(.*?)</article>', html, re.S
        ):
            thumb = re.search(
                r'<a class="card-thumb" href="project-([\w-]+)\.html"[^>]*>(.*?)</a>',
                card,
                re.S,
            )
            if not thumb:
                errors.append(f"{name}: project card has no thumbnail link")
                continue
            slug, svg = thumb.groups()
            gradients = re.findall(r'<radialGradient id="g-([\w-]+)"', svg)
            if (
                gradients != [slug]
                or f'class="card-link" href="project-{slug}.html"' not in card
            ):
                errors.append(
                    f"{name}: project-{slug}.html thumbnail artwork or title link mismatch"
                )

    if errors:
        print("page consistency check FAILED:")
        for e in errors:
            print("  " + e)
        return 1
    print(
        f"OK: {len(pages)} pages share navbar, footer, script order; ids and thumbnails match"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
