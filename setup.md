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
├── framework/
│   └── phaser-3.85.2/
│       └── types/
├── games/
│   └── <game>/
│       ├── setup.md
│       └── ...
├── shared/
│   ├── assets/
│   ├── scripts/
│   └── ...
├── types/
│   └── phaser.d.ts
├── tsconfig.json
├── check-game.js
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

Use the shared `start.bat` or `start.py` script to launch a game:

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

> `start.bat` delegates to `start.py` for cross-platform compatibility.

The server runs on `http://localhost:<port>`.

### Game Switching API

While the server is running, you can switch to a different game without restarting:

```
curl http://localhost:8080/switch?game=space_invaders
```

Available endpoints:

| Endpoint | Description |
|----------|-------------|
| `GET /switch?game=<name>` | Switch served game directory |
| `POST /switch?game=<name>` | Switch served game directory (POST) |
| `GET /reload` | Send reload signal to connected clients |
| `GET /api/status` | Show current server status (JSON) |
| `GET /api/watch` | SSE connection for reload events |

Example responses:

```json
// GET /switch?game=tictactoe
{
  "status": "ok",
  "serving": "tictactoe",
  "path": "C:/proj/phaserjs/games/tictactoe"
}

// GET /api/status
{
  "status": "ok",
  "serving": "tictactoe",
  "port": 8080,
  "clients": 1
}
```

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

## Tooling

- TypeScript language server installed for JS autocomplete and type checking
- Phaser 3.85.2 types available at `framework/phaser-3.85.2/types/phaser.d.ts`
- VS Code uses the TypeScript language server automatically for `.js` files
- `tsconfig.json` configured with `allowJs: true`, Phaser types, and `@types/node`
- All game files under `games/` and `shared/` are included in the TypeScript project
- `types/phaser.d.ts` provides module reference to local Phaser types

### TypeScript LSP Status

- [x] `tsconfig.json` created with `allowJs: true`, `checkJs: false`, Phaser 3.85.2 types
- [x] `types/phaser.d.ts` module reference set up for local Phaser type discovery
- [x] All game files (`games/**/*.js`, `shared/**/*.js`) included in the TypeScript project
- [x] `@types/node` included for Node.js globals
- [x] Root `setup.md` updated to document LSP configuration

### Future Enhancements

#### Server

- **Hot reload via file watching** — auto-trigger browser reload when game files change
- **CORS headers** — enable cross-origin requests for `check-game.js`
- **`directory` attribute fix** — properly set for subpath file serving
- **Game launcher page** — UI to browse and switch between games
- **HTTPS support** — for tests that require secure context (e.g. Web Audio autoplay)

#### Project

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

Use `node .opencode/agents/e2e-test.js <game> [port]` to run automated browser tests.

Each game can define its own test steps in `games/<game>/e2e-test.md`:

```
button <label>   — click button by visible text
scene <name>     — verify the game is in a specific scene
wait <ms>        — wait N milliseconds
element <sel>    — verify a DOM element exists
score <value>    — verify score display contains a value
screenshot       — take a screenshot
reload           — reload the page
```

Screenshots are saved to `e2e-screenshots/<game>/`.

Exit code 0 = all pass, 1 = any failure.
