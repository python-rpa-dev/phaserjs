#!/usr/bin/env python3
"""Minimal HTTP server for Phaser game development."""

import sys
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler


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
    print("Press Ctrl+C to stop the server")

    os.chdir(game_path)
    server = HTTPServer(("127.0.0.1", port), SimpleHTTPRequestHandler)
    server.serve_forever()


if __name__ == "__main__":
    main()
