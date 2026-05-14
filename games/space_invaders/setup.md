# Space Invaders Clone - Specification

## Overview
A Space Invaders clone built with Phaser 3 (v3.85.2) using procedural textures and Web Audio API sound effects. No external assets required.

## Files
- `index.html` - Entry point with Phaser 3 CDN
- `js/game.js` - Complete game logic
- `setup.md` - This file

## Running the Game
The game **must** be served via HTTP (not opened as `file://`). Use the shared start script:

```
C:\Users\cleme\projekte\ai\phaserjs\shared\start.bat space_invaders
```

Then open `http://localhost:8080`.

**Why HTTP is required:** Phaser 3 renders the game in an internal iframe. The `file://` protocol blocks cross-origin iframe operations, causing physics, collision, and scene management to fail silently.

**Why HTTP is required:** Phaser 3 renders the game in an internal iframe. The `file://` protocol blocks cross-origin iframe operations, causing physics, collision, and scene management to fail silently.

## Game Features

### Player
- Green ship sprite (programmatically generated)
- Left/right movement via arrow keys
- Shooting via spacebar (0.3s fire rate, max 3 bullets on screen)
- 3 lives with invulnerability flash on hit

### Aliens
- 5 rows x 11 columns grid (55 total)
- 3 alien types with different colors and point values:
  - Row 0 (red squid): 30 points
  - Rows 1-2 (blue crab): 20 points
  - Rows 3-4 (cyan octopus): 10 points
- Grid movement: moves horizontally, drops on edge hit
- Speeds up as fewer aliens remain
- Fire bursts: 1-5 aliens fire per cooldown cycle (scales with remaining count)
- Global 0.5s cooldown between alien fire bursts

### Barriers (Shields)
- 4 destructible shields at fixed positions (x: 140, 290, 440, 590)
- 100 health each
- Player bullets deal 25 damage (4 hits to destroy)
- Alien bullets deal 15 damage (~7 hits to destroy)
- **Visual degradation** in 4 stages as health decreases:
  - 100%: Full barrier (no damage)
  - 75%: Top sections damaged
  - 50%: Middle sections damaged
  - 25%: Bottom sections damaged
  - 0%: Destroyed (removed from screen)

### Mystery Ship (UFO)
- Flies across top of screen randomly (every 15s)
- 50-150 random points
- Magenta tinted sprite
- Appears when all aliens are cleared

### Difficulty Progression
Per level:
- Alien speed increases by +10
- Alien fire rate increases by +0.005
- Step interval decreases (minimum 0.15s)
- Speed multiplier based on remaining alien count

### Sound Effects (Web Audio API)
All sounds generated programmatically — no external audio files:
- Player laser fire (880Hz sine sweep)
- Alien laser fire (220Hz sine sweep)
- Alien death explosion (noise burst)
- Player death (440Hz sine sweep)
- Invader step thump (80Hz low tone)
- UFO hum (frequency-modulated tone)
- Level up fanfare (rising arpeggio)

### UI
- Score display (top-left, white)
- Lives display (top-right, white)
- Level display (top-center, white)
- Game over / level complete messages (centered, large text)
- Clickable RESTART button (appears on game over / level complete)
- Pause overlay (semi-transparent black rectangle with "PAUSED" text)

## Controls
| Key/Button | Action |
|------------|--------|
| Left Arrow | Move left |
| Right Arrow | Move right |
| Spacebar | Fire |
| P | Pause/resume |
| R | Restart / Next level |
| Click RESTART | Restart / Next level |

## Technical Details
- Phaser 3 Arcade Physics (gravity disabled)
- Procedural texture generation (no external assets)
  - 5 barrier health textures (full, 75%, 50%, 25%, destroyed)
- Web Audio API for all sound effects
- Manual rectangle collision detection (no physics overlaps for bullets/barriers)
- Immediate bullet/barrier destruction on hit (no delayed cleanup)
- Per-alien fire cooldown (0.5s global cooldown between bursts)
- Barrier visual degradation via texture swapping based on health thresholds
- Responsive scaling (FIT mode, centered)
- 800x600 game resolution
- 100 static star background particles

## Known Design Decisions
- Manual collision detection used instead of Phaser physics overlaps to avoid freeze bugs
- Bullets are plain rectangle graphics tracked in arrays, not physics bodies
- Barriers are plain sprites tracked in arrays, not physics bodies
- Scene restart goes through BootScene to ensure clean state
- Audio context stored globally (`window._siAudioContext`) to survive scene transitions
