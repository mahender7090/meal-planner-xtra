#!/usr/bin/env python3
"""Builds a self-contained static copy of the app in mobile-app/dist/ for hosting (no server code needed).

    python3 mobile-app/build.py            # writes mobile-app/dist/

dist/ holds the app, the icons, the service worker and a COPY of the recipe catalogue plus catalogue/index.json
(the dev server builds that index on the fly; a static host cannot). Host it on any HTTPS static host
(GitHub Pages, Netlify, an intranet web server) and people can install it from their phone's browser.
"""
import json
import os
import pathlib
import shutil

HERE = pathlib.Path(__file__).resolve().parent
CATALOGUE = pathlib.Path(os.environ.get("MEALPLANNER_CATALOGUE") or HERE.parent / "initiative-store" / "exercise" / "data" / "recipes")
DIST = HERE / "dist"
FILES = ["index.html", "styles.css", "manifest.webmanifest", "sw.js"]
FOLDERS = ["src", "icons"]


def build(dist: pathlib.Path = DIST, catalogue: pathlib.Path = CATALOGUE) -> list[str]:
    if dist.exists():
        shutil.rmtree(dist)
    dist.mkdir(parents=True)
    for name in FILES:
        shutil.copy2(HERE / name, dist / name)
    for folder in FOLDERS:
        shutil.copytree(HERE / folder, dist / folder, ignore=shutil.ignore_patterns(".DS_Store"))
    out = dist / "catalogue"
    out.mkdir()
    recipes = sorted(p.name for p in catalogue.glob("*.recipe.jsonld"))
    for name in recipes:
        shutil.copy2(catalogue / name, out / name)
    (out / "index.json").write_text(json.dumps(recipes))
    return recipes


if __name__ == "__main__":
    recipes = build()
    print(f"Built {DIST} with {len(recipes)} recipes. Serve it from any static host (HTTPS for phone install).")
