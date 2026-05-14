# phaser-game

When writing or reviewing Phaser game code, follow these guidelines:

## Game Architecture

- Use the scene lifecycle: `preload()`, `create()`, `update()`
- Organize scenes in `js/` folder (boot-scene.js, main-scene.js, etc.)
- Reference Phaser types from `framework/phaser-3.85.2/types/phaser.d.ts`

## Scene Setup

- Extend `Phaser.Scene` class with `extends Scene { ... }`
- Register scenes in `main.js` config: `scenes: [BootScene, GameScene]`

## Key APIs by Category

### Game Objects
- Images: `this.add.image(x, y, key)`
- Text: `this.add.text(x, y, text, style)`
- Graphics: `this.add.graphics()`
- Containers: `this.add.container()`
- Groups: `this.add.group()`
- Sprites: `this.add.sprite(x, y, key)`

### Input
- Click: `this.input.on('gameobjectdown', callback)`
- Pointer: `this.input.activePointer`
- Keyboard: `this.input.keyboard.createCursorKeys()`

### Tweens
- `this.tweens.add({ targets, duration, props, onComplete })`

### Sound
- `this.sound.play(key)`

### Tilemaps
- `this.make.tilemap()`
- `tilemap.addTilesetImage()`
- `tilemap.createLayer()`

### Physics
- Arcade: `body.setBounce()`, `body.setCollideWorldBounds()`
- Collisions: `this.physics.add.collider(a, b)`

## Asset Pipeline

- Load in `preload()`: `this.load.image()`, `this.load.spritesheet()`, `this.load.audio()`
- Use keys consistently across `load` and `create`

## Project Conventions

- Files in `games/<game>/js/`
- Assets in `games/<game>/assets/`
- Entry point: `games/<game>/index.html`
- Serve via `shared/start.bat <game>` or `shared/start.py <game> [port]`

### Server API

While the dev server is running, you can switch games and trigger reloads:

- `curl http://localhost:8080/switch?game=<name>` — switch served game without restart
- `curl http://localhost:8080/reload` — send reload signal to browser
- `curl http://localhost:8080/api/status` — get server status as JSON
