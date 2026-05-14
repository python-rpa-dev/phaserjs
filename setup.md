# Game Development Environment

## Setup

- This project is a phaser.js 4.x game development environment
- Folder .opencode should contain opencode specific files, skills, agents and so on
- Folder games/ contains individual game subfolders, each with its own setup.md
- Folder shared/ includes assets, scripts, and other elements used by most or all games
- Keep folders / files to a minimum 
- Build minimal tooling for web deployment

## Expected Structure

```
phaserjs/
├── .opencode/
├── games/
│   └── <game>/
│       ├── setup.md
│       └── ...
├── shared/
│   ├── assets/
│   ├── scripts/
│   └── ...
└── setup.md
```

## Game setup.md

Each game's `setup.md` should include:

- Game name and description
- Scenes and their order
- Assets required
- Configuration and settings

## Quick Start

1. (Optional) Clone the repository
2. Set up the game folder and `setup.md`
3. Run the development server — serves the game locally (HTTP is required, `file://` does not work with Phaser)
4. Open the local URL in a browser to test the game

### Development Server

Use the shared `start.bat` script to launch a game:

```
shared\start.bat <game> [port]
```

- `game` — name of the game folder under `games/`
- `port` — optional, defaults to `8080`

Examples:

```
shared\start.bat tictactoe
shared\start.bat gravity_lab 8081
```

The server runs on `http://localhost:<port>`.

### Error Checking

Use `check-game.js` to check a game for console errors and warnings:

```
node check-game.js <game> [port]
```

- `game` — name of the game folder under `games/`
- `port` — optional, defaults to `8080` (must match the server port)

Example:

```
node check-game.js tictactoe
node check-game.js gravity_lab 8081
```

Exit codes:
- `0` — no errors found
- `1` — errors/warnings found (listed in output)
- `2` — usage error (missing game name or game not found)

## Future Enhancements

- Specify and configure build tool (Vite, Webpack, etc.)
- Add CI/CD pipeline
- Add testing framework
- Mobile deployment support

## Skills

| Name   | Description                                |
|--------|--------------------------------------------|
| commit | Update game specs before committing changes |
| check-game | Automated error checking of games (Puppeteer) |

## Agents

| Name | Description |
|------|-------------|
| e2e-test | Automated browser testing of games (Puppeteer/Playwright) |
| check-game | Check a game for console errors and warnings |

### e2e-test

Steps:

1. Open `index.html` in a browser
2. Click grid cells to make moves
3. Verify symbols appear correctly
4. Check win/lose/draw detection
5. Test settings panel interactions
6. Verify scoreboard updates
7. Test sound toggle
8. Run across different screen sizes
