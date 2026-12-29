#!/usr/bin/env python3
"""Local server for the meal planner. No installs needed.

Serves this folder at / and the read-only recipe catalogue at /catalogue/
(read straight from initiative-store/exercise/data/recipes, never copied).

    python3 mobile-app/serve.py [port]      # default 8000, then open http://localhost:8000/
"""
import http.server
import json
import os
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
# MEALPLANNER_CATALOGUE points the server at another folder of recipes (used by the live tests).
CATALOGUE = pathlib.Path(os.environ.get("MEALPLANNER_CATALOGUE") or HERE.parent / "initiative-store" / "exercise" / "data" / "recipes")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(HERE), **kwargs)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/catalogue/index.json":
            return self._send(200, "application/json", json.dumps(sorted(p.name for p in CATALOGUE.glob("*.recipe.jsonld"))).encode())
        if path.startswith("/catalogue/"):
            file = CATALOGUE / pathlib.PurePosixPath(path).name
            if file.is_file() and file.name.endswith(".recipe.jsonld"):
                return self._send(200, "application/json", file.read_bytes())
            return self._send(404, "text/plain", b"Not found")
        return super().do_GET()

    def _send(self, status, content_type, body):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Plan my week: http://localhost:{port}/  (Ctrl+C to stop)")
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
