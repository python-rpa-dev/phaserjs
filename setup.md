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
3. Run the development server — serves the game locally with hot-reload for fast iteration
4. Open the local URL in a browser to test the game

## Future Enhancements

- Specify and configure build tool (Vite, Webpack, etc.)
- Add CI/CD pipeline
- Add testing framework
- Mobile deployment support
