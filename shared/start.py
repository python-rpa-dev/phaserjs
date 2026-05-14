#!/usr/bin/env python3
"""Minimal HTTP server for Phaser game development with hot-reload and game switching."""

import sys
import os
import json
import threading
import time
from http.server import HTTPServer, SimpleHTTPRequestHandler


class GameHandler(SimpleHTTPRequestHandler):
    """HTTP handler with /switch, /reload, and /api/status endpoints."""

    base_dir = None
    clients = set()
    directory = None

    def do_GET(self):
        if self.path.startswith("/switch") or self.path.startswith("/reload") or self.path.startswith("/api/"):
            handler_map = {
                "/switch": self._handle_switch,
                "/reload": self._handle_reload,
                "/api/status": self._handle_status,
                "/api/watch": self._handle_watch,
            }
            for prefix, handler in handler_map.items():
                if self.path.startswith(prefix):
                    handler()
                    return
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith("/switch") or self.path.startswith("/reload"):
            if self.path.startswith("/switch"):
                self._handle_switch()
            else:
                self._handle_reload()
            return
        return super().do_POST()

    def _handle_switch(self):
        query = self.path.split("?", 1)[1] if "?" in self.path else ""
        params = dict(p.split("=", 1) for p in query.split("&") if "=" in p)
        game = params.get("game", params.get("g", ""))

        if not game:
            self._send_json(400, {
                "status": "error",
                "message": "Missing game parameter. Use /switch?game=<name>"
            })
            return

        project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        game_path = os.path.join(project_root, "games", game)

        if not os.path.isdir(game_path):
            available = [e for e in os.listdir(os.path.join(project_root, "games"))
                         if os.path.isdir(os.path.join(project_root, "games", e))]
            self._send_json(404, {
                "status": "error",
                "message": f"Game '{game}' not found",
                "available": available
            })
            return

        GameHandler.base_dir = game_path
        os.chdir(game_path)
        self._broadcast_reload()

        self._send_json(200, {
            "status": "ok",
            "serving": game,
            "path": game_path
        })

    def _handle_reload(self):
        self._broadcast_reload()
        self._send_json(200, {"status": "ok", "message": "Reload signal sent"})

    def _handle_status(self):
        self._send_json(200, {
            "status": "ok",
            "serving": os.path.basename(os.getcwd()),
            "port": self.server.server_address[1],
            "clients": len(self.clients)
        })

    def _handle_watch(self):
        GameHandler.clients.add(self)
        try:
            while True:
                time.sleep(60)
        finally:
            GameHandler.clients.discard(self)

    def _send_json(self, code, data):
        body = json.dumps(data, indent=2).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _broadcast_reload(self):
        for client in list(GameHandler.clients):
            try:
                body = json.dumps({"type": "reload"}).encode("utf-8")
                client.send_response(200)
                client.send_header("Content-Type", "text/event-stream")
                client.send_header("Content-Length", str(len(body)))
                client.end_headers()
                client.wfile.write(body)
                client.wfile.flush()
            except Exception:
                GameHandler.clients.discard(client)

    def log_message(self, format, *args):
        print(f"[server] {args[0]}")


def main():
    if len(sys.argv) < 2:
        print("Usage: start.py <game> [port]")
        print("Available games:")
        games_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "games")
        if os.path.isdir(games_dir):
            for entry in sorted(os.listdir(games_dir)):
                full = os.path.join(games_dir, entry)
                if os.path.isdir(full):
                    print(f"  {entry}")
        print("\nAPI endpoints (while server is running):")
        print("  GET /switch?game=<name>    - Switch to a different game")
        print("  GET /reload                 - Send reload signal to connected clients")
        print("  GET /api/status             - Show current server status")
        print("  GET /api/watch              - SSE connection for reload events")
        sys.exit(1)

    game = sys.argv[1]
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8080

    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    game_path = os.path.join(project_root, "games", game)

    if not os.path.isdir(game_path):
        print(f"Error: game '{game}' not found")
        print("Available games:")
        for entry in sorted(os.listdir(os.path.join(project_root, "games"))):
            full = os.path.join(project_root, "games", entry)
            if os.path.isdir(full):
                print(f"  {entry}")
        sys.exit(1)

    print(f'Starting "{game}" on http://localhost:{port}')
    print("API: /switch?game=<name>  /reload  /api/status  /api/watch")
    print("Press Ctrl+C to stop the server")

    GameHandler.base_dir = game_path
    os.chdir(game_path)

    server = HTTPServer(("127.0.0.1", port), GameHandler)
    server.serve_forever()


if __name__ == "__main__":
    main()
