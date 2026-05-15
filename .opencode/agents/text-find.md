# text-find

Find text matching a search string in a Phaser game and print its coordinates.

## Usage

```
node .opencode/agents/text-find.js [port] [text]
```

Examples:
```
node .opencode/agents/text-find.js
node .opencode/agents/text-find.js 8080 "vs AI"
node .opencode/agents/text-find.js 8080 "Start"
```

## What it does

1. Opens the page at `http://localhost:8080`
2. Scans Phaser Text game objects for matching text
3. Prints game-space and viewport coordinates (left/top, right/bottom, center)
4. Annotates a screenshot with bounding boxes

## Fallback

If Phaser Text objects are not accessible, falls back to pixel scanning for bright regions.

## Output

- Prints coordinates in game-space and viewport coordinates
- Saves annotated screenshot to `e2e-screenshots/text-find/`

## Exit codes

- `0` — completed successfully
- `1` — error

## Requirements

- Puppeteer installed
- HTTP server running for the game
