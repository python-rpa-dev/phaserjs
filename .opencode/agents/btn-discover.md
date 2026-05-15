# btn-discover

Discover clickable button positions in a Phaser game by scanning pixel data and grid coordinates.

## Usage

```
node .opencode/agents/btn-discover.js [port]
```

Examples:
```
node .opencode/agents/btn-discover.js
node .opencode/agents/btn-discover.js 8080
```

## What it does

1. Opens the start page using default settings (port 8080, game "test")
2. Scans the canvas pixel data to find potential button regions
3. Generates a grid of candidate positions across the canvas
4. Prints all candidate positions with viewport and game coordinates
5. Creates annotated screenshots with 50x dots marking click positions

## Output

- Prints all candidate positions in a formatted table
- Saves screenshots to `e2e-screenshots/btn-discover/`:
  - `00-initial.png` — initial game state
  - `01-candidate-dots.png` — screenshot before annotation
  - `02-annotated-50x-dots.png` — annotated with red/yellow dots
  - `03-clean.png` — clean screenshot (overlay removed)

## Legend

- **Red dots** — positions found via pixel scanning (likely real buttons)
- **Yellow dots** — positions from grid scan (fallback candidates)

## Exit codes

- `0` — completed successfully
- `1` — error

## Requirements

- Puppeteer installed (`npm install puppeteer` in project root)
- HTTP server running for the game
