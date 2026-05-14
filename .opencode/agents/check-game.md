# check-game

Check a game for console errors and warnings using Puppeteer.

## Usage

```
node check-game <game_name>
```

Examples:
```
node check-game gravity_lab
node check-game tictactoe
node check-game space_invaders
```

## Output

- Exit code 0: No errors found
- Exit code 1: Errors/warnings found (listed in output)
- Exit code 2: Usage error (missing game name or game not found)

## Requirements

- Puppeteer installed (`npm install puppeteer` in project root)
- Python installed (for HTTP server)
