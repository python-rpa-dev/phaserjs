# Gravity Lab

## Game Description
A grid-based puzzle game where you place gravity nodes to redirect a ball toward a target zone using physics.

## Core Mechanics
- Grid-based board (8x8, scaling to 10x10+ in later levels).
- Place gravity nodes on grid cells:
  - **Attractor** — pulls the ball toward it.
  - **Repeller** — pushes the ball away from it.
  - **Mirror** — deflects the ball's trajectory at an angle.
- Press "Run" to simulate the ball's path with physics.
- Reach the target zone → level complete, earn research points.
- Ball falls off board or stops → retry.
- **Solvability guarantee**: every level is pre-solved during design; a valid path always exists.

## Difficulty Progression
1. **Levels 1-3**: Single attractor, simple path, no obstacles.
2. **Levels 4-6**: Add repellers that push the ball away from safe paths.
3. **Levels 7-9**: Narrow passages, multiple valid paths, limited node placements per level.
4. **Levels 10+**: Complex chains, moving obstacles, combined gravity fields, multiple balls.

## Tech Tree / Upgrades
- Earn **research points** per level completed (based on moves used — fewer moves = more points).
- Tech tree unlocks new node types and abilities:
  - **Tier 1** (start): Attractor, Repeller.
  - **Tier 2** (unlock): Mirror, Wall (blocks ball path).
  - **Tier 3** (unlock): Splitter (sends ball along two paths), Time Delay (activates after N seconds).
  - **Tier 4** (unlock): Portal Pair (teleport between two linked cells), Infinite Mass (immovable anchor).
- Each tier requires a set number of research points to unlock.
- Unlocks shown via popup modal with node preview.
- Tech tree progress persists in localStorage.

## Level Design & Solvability
- Every level is **pre-validated** during design: a solution path is computed and verified before the level is published.
- Levels include a **hint system** — if the player is stuck, a "Show Hint" button reveals part of the solution.
- Progressive tutorials: first few levels are guided with on-screen instructions.
- Safe fallback: if no solution exists (should never happen), the level is flagged and skipped with a note.

## Technical Approach
- **Physics engine**: Arcade Physics (lightweight, grid-friendly).
- **Grid rendering**: Phaser Graphics or Tilemap for clean grid lines.
- **Ball movement**: Arcade Physics velocity-based movement with gravity node forces.
- **Node placement**: Click-to-place UI with drag-and-drop or menu selection.
- **Simulation**: Run physics for N steps, check if ball reaches target.
- **Level system**: JSON config per level (grid size, start/end positions, obstacles, available nodes).

## Folder Structure
```
gravity_lab/
├── index.html
├── js/
│   ├── game.js
│   ├── levels.js
│   ├── gravity.js
│   ├── ui.js
│   ├── settings.js
│   ├── techtree.js
│   └── solver.js
├── setup.md
```

## Sound Effects
- Web Audio API (no external files).
- Effects: place node, run simulation, level complete, fail, hover, click, unlock.
- Sound on/off toggle button (🔊/🔇) in UI, state persisted in localStorage.
- Settings loaded from localStorage on game start, toggle icon synced.

## Shared Resources
- Phaser CDN 3.85.2 (from `shared/start.bat` context).
- Shared `start.bat` for local testing.

## Implementation Status
- **INCOMPLETE** — Grid lines not rendering visibly on the board
- Board fill, obstacles, target, and ball rendering correctly
- `Settings.gridSize` hardcoding fixed — all UI functions now use `level.gridSize`
- Grid rendering split into separate graphics objects (`boardFill` + `gridLines`)
- Phaser.Graphics `moveTo`/`lineTo` after `strokeRoundedRect` does not produce visible grid lines
- Needs investigation: Phaser.Graphics batch/rendering order issue

## Specs
- Grid-based puzzle with physics-driven ball movement.
- Progressive difficulty across levels.
- Clean, minimal UI with node placement and simulation controls.
- Solvability guarantee: every level has a verified solution path.
- Tech tree with 4 tiers of unlockable node types.
- Research points economy (fewer moves = more points).
- Hint system for stuck players.
- Popup modals for unlocks and level transitions.
- Tech tree progress persisted in localStorage.
