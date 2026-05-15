# Game Development Environment

## Phaser Framework
- Using Phaser 3.85.2 — source is in `framework/phaser-3.85.2/`
- Types available at `framework/phaser-3.85.2/types/phaser.d.ts`

## Server Rules
- **NEVER** launch a local web server on your own — this is the user's job
- Phaser requires HTTP (file:// does not work)

## Project Structure
- `games/<game>/` — individual game folders
- `shared/` — shared assets, scripts, tools
- `framework/` — Phaser framework source
- `start.bat` / `start.py` — server scripts (shared/start.bat)
- `check-game.js` — error checking tool

## What NOT to Do
- **Never** modify framework files in `framework/`
- **Never** add npm dependencies or external packages
- **Never** launch a local web server on your own

## Common Phaser 3.85.2 Gotchas
- `setHitArea()` is on the Input Plugin, not Game Objects — use `this.input.setHitArea(gameObject, hitArea)`
- `text.setHitArea()` does not exist — it throws a runtime error
- `setInteractive()` on text without a hit area only responds on text pixels, not the full button area — remove `setInteractive` from text if the background Graphics handles interactions
- `file://` protocol does not work with Phaser — always use HTTP
- `clearMenu()` should clean up event listeners when destroying Graphics objects

## Design Principles
- Keep folders / files to a minimum
- Build minimal tooling for web deployment

## Game setup.md Structure

Each game's `setup.md` should include:
- Game name and description
- Scenes and their order
- Assets required
- Configuration and settings

## Error Checking

Use `node check-game.js <game> [port]` to check a game for console errors. Exit codes:
- `0` — no errors found
- `1` — errors/warnings found (listed in output)
- `2` — usage error (missing game name or game not found)

## Testing Workflow

When verifying a game:
1. Open `index.html` in the browser
2. Interact with UI elements (click buttons, test menus)
3. Verify game logic (win/lose conditions, state changes)
4. Test settings and toggles
5. Check across different screen sizes

## Server Commands

Start server:
```
shared\start.bat <game> [port]
```

While the server is running:
```
curl http://localhost:8080/switch?game=<name>   — switch game
curl http://localhost:8080/reload                 — reload connected clients
curl http://localhost:8080/api/status             — check server status
```

## E2E Testing

Use `node .opencode/agents/e2e-test.js <game> [port]` to run automated browser tests. Default port is 8080.

Each game can define its own test steps in `games/<game>/e2e-test.md` using this format:

```
button <label>   — click button by visible text (uses visual analysis)
scene <name>     — verify the game is in a specific scene
wait <ms>        — wait N milliseconds
element <sel>    — verify a DOM element exists
score <value>    — verify score display contains a value
screenshot       — take a screenshot
reload           — reload the page
```

### Button Click Method

The `button` step uses a **visual analysis** approach:

1. Capture a screenshot of the current page
2. Send the screenshot to the **img-analyze** sub-agent to identify button coordinates
3. Click at the identified viewport coordinates
4. Wait 800ms then compare before/after screenshots
5. Reports success if screen changed, failure if no visible change

### Workflow

1. Run `e2e-test.js` — it runs all steps until a button click is needed
2. When a button step fails (Phaser hook not available), it saves a screenshot and signals:
   ```
   send screenshot to img-analyze agent to find button coordinates
   then run: node e2e-test.js <game> <port> --resume <step>
   ```
3. Send the saved screenshot (`.visual-<step>.png`) to **img-analyze** to get coordinates
4. Click the button using `node .opencode/agents/btn-click.js <port> <x> <y>`
5. Resume the test with `--resume <step>` to skip already-executed steps

Screenshots are saved to `e2e-screenshots/<game>/`. Add this to `.gitignore` to avoid committing them.

Exit code 0 = all pass, 1 = any failure.

## Text-Find Agent

Find text in Phaser games and print coordinates. Hooks Phaser.Game constructor to access Text objects directly.

```
node .opencode/agents/text-find.js [port] [text]
```

Example:
```
node .opencode/agents/text-find.js 8080 "vs AI"
```

Outputs game-space and viewport coordinates (left/top, right/bottom, center) for each text match.

## Button-Click Agent (Visual Analysis)

Open a Puppeteer session, capture a screenshot, and click at specific viewport coordinates.
For checkers games, automatically analyzes the board state and prints a summary.

### Workflow

1. Capture screenshot: `node .opencode/agents/btn-click.js [port] [game]`
2. Send screenshot to **img-analyze** sub-agent to identify button coordinates or board pieces
3. Click using returned coordinates: `node .opencode/agents/btn-click.js <port> <x> <y>`
4. Compare before/after screenshots to verify the click
5. For checkers: board state is automatically analyzed and printed (piece count, turn, selected piece, valid moves)

### Usage

```
# Just capture
node .opencode/agents/btn-click.js 8080

# Click at coordinates
node .opencode/agents/btn-click.js 8080 704 398
```

Screenshots saved to `e2e-screenshots/btn-click/`.

### Board Analysis Output

For checkers games, after capturing or clicking, prints:
- Piece count (red/black)
- Current turn
- Selected piece (if any)
- Valid move highlights (if any)
- Board state summary (e.g., "full initial board")

