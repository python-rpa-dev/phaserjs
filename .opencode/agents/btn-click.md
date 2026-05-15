# btn-click

Open a Puppeteer session, capture a screenshot of a Phaser game, and optionally click at specific viewport coordinates. Also analyzes the board state for checkers games.

## Usage

```
node .opencode/agents/btn-click.js [port] [game] [clickX] [clickY]
```

Examples:
```
# Just capture screenshot
node .opencode/agents/btn-click.js
node .opencode/agents/btn-click.js 8080 checkers

# Capture screenshot and click at coordinates
node .opencode/agents/btn-click.js 8080 704 398
```

## Workflow

1. Run `btn-click.js` to capture a screenshot
2. Send screenshot to **img-analyze** sub-agent to identify button coordinates or board pieces
3. Use returned viewport coordinates to click: `node btn-click.js <port> <x> <y>`
4. Compare before/after screenshots to verify the click worked
5. For checkers: board state is automatically analyzed and printed

## Output

- Saves screenshot to `e2e-screenshots/btn-click/screenshot.png`
- If click coordinates provided, also saves `e2e-screenshots/btn-click/after-click.png`
- Reports canvas position and game resolution
- For checkers: reports board state (pieces count, turn, selected piece, valid moves)

## Exit codes

- `0` — completed successfully
- `1` — error
