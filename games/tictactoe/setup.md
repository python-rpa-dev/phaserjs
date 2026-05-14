# Tic Tac Toe - Project Specifications

## Version: 0.5

## Status: Complete

All 6 specification areas have been implemented and are working.

---

## 1. Game Mechanics

- **Players**: Human (X) vs Computer (O)
- **Turns**: Human always goes first as X
- **Win condition**: 3 in a row (horizontal, vertical, or diagonal)
- **Draw condition**: Board full with no winner
- **Scoring**: Track wins, losses, and draws across games
- **Game flow**: Click cell → validate → place symbol → check win/draw → switch turn → AI move → repeat
- **Undo**: Not supported (single game at a time)
- **Board state**: Reset completely on restart (score persists)
- **Endless Battle mode**: After the player makes their 4th move, the oldest symbol fades out and is removed from the board. Keeps only the last N moves (configurable, default 6). Toggleable in settings.
- **Implemented**: ✅

## 2. AI Difficulty

- **Difficulty selector**: Easy, Medium, Hard (configurable via settings panel)
- **Easy**: Random valid moves only
- **Medium**: 50% chance of optimal move, 50% random
- **Hard**: Minimax algorithm with alpha-beta pruning (unbeatable)
- **AI delay**: 400-700ms random delay for natural feel
- **AI thinking indicator**: "Computer thinking..." status text
- **Implemented**: ✅

## 3. Visual Design

- **Theme**: Modern dark theme with neon accents
- **Color palette**:
  - Background: `#0f0f23` (deep navy)
  - Grid lines: `#4a4a8a`
  - X symbol: `#ff6b6b` (coral red)
  - O symbol: `#4ecdc4` (teal)
  - Winning message: `#ffe66d` (gold)
  - UI text: `#e0e0e0`
- **Animations**:
  - Symbol placement: scale + fade in (200ms, easeBack.out)
  - Win celebration: confetti particles
  - Hover: cell highlight on valid moves
  - Lose: subtle screen shake
  - Game result: blinking text effect
- **Typography**: Clean sans-serif, symbol font size 96px
- **Implemented**: ✅

## 4. UI/UX

- **Main screen**: Game board centered, status text below
- **Scoreboard**: Persistent display (X wins / O losses / Draws / AI difficulty) using localStorage, all on one line
- **Restart button**: Appears after game ends with fade-in animation
- **Settings panel**: Centered overlay (top "Settings" button) with:
  - AI difficulty selector (Easy/Medium/Hard) with gold highlight on active option
  - Endless Battle toggle (rolling window of last N moves)
  - Reset score button
  - Auto-closes on selection or X button press
  - Difficulty level reflected in scoreboard immediately on change
- **Game status messages**: Clear, contextual ("Your turn (X)", "Computer thinking...", "You win! 🎉", "Computer wins!", "It's a draw!")
- **Responsive**: Scales via Phaser.Scale.FIT, auto-centered
- **Accessibility**: High contrast, readable text, click targets ≥ 44px
- **Implemented**: ✅

## 5. Platform/Target

- **Primary**: Modern desktop browsers (Chrome, Firefox, Edge, Safari)
- **Secondary**: Tablet browsers (iPad, Android tablets)
- **Phaser renderer**: AUTO (WebGL preferred, falls back to Canvas2D)
- **No server required**: Fully client-side, no backend
- **No build tools**: Vanilla JS, CDN-hosted Phaser 3.85.2, single HTML file
- **Implemented**: ✅

## 6. Project Structure

```
games/tictactoe/
├── index.html          # Entry point, loads Phaser CDN + game
├── js/
│   ├── game.js         # Main game scene (board, moves, win check)
│   ├── ai.js           # AI logic (Easy/Medium/Hard strategies, minimax)
│   ├── ui.js           # UI rendering (scoreboard, buttons, settings panel)
│   ├── effects.js      # Visual effects (particles, animations, blink)
│   ├── audio.js        # Sound effects via Web Audio API
│   └── settings.js     # Settings management (difficulty, localStorage)
├── assets/
│   └── (none yet)      # Could add sounds, sprites later
└── setup.md            # This file
```

---

## Implementation Status

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Core game (board, X/O placement, win/draw detection, restart) | ✅ Complete |
| 2 | AI (Easy/Medium/Hard with minimax) | ✅ Complete |
| 3 | UI polish (scoreboard, settings panel, animations) | ✅ Complete |
| 4 | Visual effects (confetti, screen shake, blinking text) | ✅ Complete |
| 5 | Responsive design & cross-browser testing | ✅ Complete |
| 6 | Sound effects (move, win, lose, hover) | ✅ Complete |
| 7 | Sound on/off toggle button | ✅ Complete |
| 8 | Layout: board shifted up, more breathing room | ✅ Complete |
| 9 | Sound toggle icon synced with loaded settings | ✅ Complete |
| 10 | Centralize settings functions on Settings object; effects.placeSymbol returns text object; start.bat delegates to start.py | ✅ Complete |
| 11 | symbolByCell Map replaces position-based symbol lookup in removeSymbol | ✅ Complete |
| 12 | Ghost preview (faint X) on cell hover, Settings.loadScore() in game.js | ✅ Complete |
| 13 | Replay animation for AI moves (slide-in from random offset with spin) | ✅ Complete |
| 14 | Ghost preview pulse before AI move on hard difficulty | ✅ Complete |
| 15 | Board flip animation on restart, ghost preview cleanup fix | ✅ Complete |

---

## Ideas

- **Two-player mode** — toggle between vs AI and local 2-player
- **Undo last move** — let the player undo their last move
- **Game history** — view past game results or replay moves
- **Board theme customization** — different color schemes
- **Mobile touch optimizations** — larger tap targets, portrait layout
- **Animated board transitions** — fade/slide between games
- **Achievements** — e.g., "win 5 times", "win on first move", "perfect game"
- **Difficulty hint** — show which cells are winning/blocking moves on hard mode
- **Ghost preview** — show faint X/O on cell hover
- **Move replay animation** — animate AI moves instead of instant placement
- **Keyboard shortcuts** — number keys 1-9 for quick play, Enter for restart, S for sound toggle
- **Logic puzzles** — present pre-built board positions where the player must find the winning move (or surviving move). Each puzzle has a unique solution. Track puzzles solved, show difficulty rating. Start with ~10 curated puzzles.
- **Move timer** — countdown from 10 seconds, if player doesn't move the AI grabs a random cell
- **Sound themes** — different sound packs (retro 8-bit, modern, zen). Toggle from settings.
- **Confetti color customization** — let players pick their celebration colors.

---

## Known Limitations

- No mobile-specific optimizations
- No game history or replay
- No two-player mode
