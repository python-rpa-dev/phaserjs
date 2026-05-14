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

## E2E Testing

Use `node .opencode/agents/e2e-test.js <game> [port]` to run automated browser tests.

Each game can define its own test steps in `games/<game>/e2e-test.md` using this format:

```
button <label>   — click button by visible text
scene <name>     — verify the game is in a specific scene
wait <ms>        — wait N milliseconds
element <sel>    — verify a DOM element exists
score <value>    — verify score display contains a value
screenshot       — take a screenshot
reload           — reload the page
```

Screenshots are saved to `e2e-screenshots/<game>/`. Add this to `.gitignore` to avoid committing them.

Exit code 0 = all pass, 1 = any failure.

