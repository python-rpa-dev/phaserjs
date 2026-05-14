# e2e-test

Automated browser testing of Phaser games using Puppeteer.

## Usage

```
node .opencode/agents/e2e-test.js <game> [port]
```

Examples:
```
node .opencode/agents/e2e-test.js checkers
node .opencode/agents/e2e-test.js tictactoe 8081
```

## Game Test Config

The agent reads `games/<game>/e2e-test.md` for game-specific test steps.
If the file exists, those steps are run after the common steps.
If not, only common steps are run.

### Config Format

Each line is a test step. Supported prefixes:

- `button <label>` — click a button by visible text
- `scene <name>` — verify the game is in a specific scene
- `wait <ms>` — wait for N milliseconds
- `element <selector>` — verify an element exists
- `score <value>` — verify score display contains a value
- `screenshot` — take a screenshot
- `reload` — reload the page
- `any other text` — free-form step (logged but not executed)

Example:
```
1. button Start
2. scene GameScene
3. wait 1000
4. score 42
5. screenshot
6. button Restart
7. scene MenuScene
```

## Common Steps

1. Open `index.html` in browser
2. Verify page loads without crash
3. Verify canvas renders
4. Take screenshot of initial state
5. Run across multiple viewports (800x600, 1280x720, 1920x1080)
6. Check for console errors and warnings

## Output

- Reports pass/fail for each step
- Takes screenshots after each step (saved to `e2e-screenshots/<game>/`)
- Reports console errors and warnings
- Exit code 0 = all pass, 1 = any failure
