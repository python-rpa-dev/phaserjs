const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const gameName = process.argv[2];
const port = process.argv[3] || '8080';
if (!gameName) {
  console.error('Usage: node check-game <game_name> [port]');
  process.exit(2);
}

const projectRoot = process.cwd();
const gameDir = path.join(projectRoot, 'games', gameName);

if (!fs.existsSync(gameDir)) {
  console.error(`Game not found: ${gameName} (checked ${gameDir})`);
  process.exit(2);
}

async function checkGame() {
  const puppeteer = require('puppeteer');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  const errors = [];

  page.on('console', (msg) => {
    const type = msg.type();
    if (type === 'error' || type === 'warning') {
      errors.push(`[${type}] ${msg.text()}`);
    }
  });

  page.on('pageerror', (err) => {
    errors.push(`[page] ${err.message}`);
  });

  try {
    await page.goto(`http://localhost:${port}/`, {
      waitUntil: 'networkidle0',
      timeout: 30000
    });
    await new Promise((r) => setTimeout(r, 3000));
  } catch (e) {
    console.log(`Note: ${e.message}`);
  }

  // Check if grid is rendered
  const gridCheck = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return { error: 'No canvas element — Phaser did not render' };

    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const bgR = 15, bgG = 15, bgB = 35;
    const tolerance = 5;

    let bgPixels = 0, nonBgPixels = 0;
    const uniqueColors = {};

    // Sample center region (where grid should be)
    const cx = Math.floor(canvas.width / 2);
    const cy = Math.floor(canvas.height / 2);
    const halfW = 300;
    const halfH = 300;

    let centerBg = 0, centerNonBg = 0;
    const centerColors = {};

    for (let y = cy - halfH; y < cy + halfH; y++) {
      for (let x = cx - halfW; x < cx + halfW; x++) {
        if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) continue;
        const i = (y * canvas.width + x) * 4;
        const r = imageData.data[i];
        const g = imageData.data[i + 1];
        const b = imageData.data[i + 2];

        const isBg = Math.abs(r - bgR) <= tolerance &&
                     Math.abs(g - bgG) <= tolerance &&
                     Math.abs(b - bgB) <= tolerance;

        if (isBg) centerBg++;
        else {
          centerNonBg++;
          const key = `${r},${g},${b}`;
          centerColors[key] = (centerColors[key] || 0) + 1;
        }
      }
    }

    const centerTotal = centerBg + centerNonBg;
    const sortedCenter = Object.entries(centerColors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([color, count]) => ({
        color: `rgb(${color})`,
        pct: (count / centerTotal * 100).toFixed(1) + '%'
      }));

    // Find the board rectangle bounds
    let boardInfo = null;
    let sceneDebug = null;
    try {
      const games = Phaser.GameManager.list;
      sceneDebug = { hasList: !!games, listLen: games?.length };
      if (games?.length) {
        const game = games[0];
        const scene = game?.scene?.getScene?.('GameScene');
        sceneDebug.sceneExists = !!scene;
        sceneDebug.sceneActive = scene?.active;
        sceneDebug.levelId = scene?.level?.id;
        sceneDebug.gridSize = scene?.level?.gridSize;
        if (scene?.active) {
          const children = [];
          scene.children.getAll?.(c => children.push(c));
          const rects = children.filter(c => c instanceof Phaser.GameObjects.Rectangle);
          const graphics = children.filter(c => c instanceof Phaser.GameObjects.Graphics);
          const lines = children.filter(c => c instanceof Phaser.GameObjects.Line);
          
          boardInfo = {
            levelId: scene.level?.id || null,
            gridSize: scene.level?.gridSize || null,
            boardX: scene.gridInfo?.boardX || null,
            boardY: scene.gridInfo?.boardY || null,
            boardW: scene.gridInfo?.boardW || null,
            boardH: scene.gridInfo?.boardH || null,
            rectangleCount: rects.length,
            graphicsCount: graphics.length,
            lineCount: lines.length,
            rectangles: rects.map(r => ({
              x: r.x, y: r.y, width: r.width, height: r.height
            }))
          };
        }
      }
    } catch (e) {
      sceneDebug = { error: e.message };
    }

    return {
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      canvasStyleWidth: canvas.style.width,
      canvasStyleHeight: canvas.style.height,
      centerNonBgPct: (centerNonBg / (centerBg + centerNonBg) * 100).toFixed(1) + '%',
      centerUniqueColors: Object.keys(centerColors).length,
      topCenterColors: sortedCenter,
      boardInfo,
      sceneDebug,
      message: `Center: ${centerNonBg / (centerBg + centerNonBg) * 100.0}% non-bg, ${Object.keys(centerColors).length} colors`
    };

  });

  // Also check the board fill color
  const boardCheck = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // Sample a few specific points
    const points = [
      { x: 100, y: 100, label: 'top-left' },
      { x: 400, y: 310, label: 'center' },
      { x: 700, y: 600, label: 'bottom-right' },
      { x: 400, y: 100, label: 'top-center' },
      { x: 400, y: 600, label: 'bottom-center' },
    ];

    // Scan for grid line pixels (bright color)
    let gridPixels = 0;
    for (let y = 150; y < 550; y++) {
      for (let x = 150; x < 650; x++) {
        if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) continue;
        const i = (y * canvas.width + x) * 4;
        const r = imageData.data[i];
        const g = imageData.data[i + 1];
        const b = imageData.data[i + 2];
        if (r > 180 && g > 180 && b > 200) gridPixels++;
      }
    }

    const samples = points.map(p => {
      const i = (p.y * canvas.width + p.x) * 4;
      const r = imageData.data[i];
      const g = imageData.data[i + 1];
      const b = imageData.data[i + 2];
      return `${p.label}: rgb(${r},${g},${b})`;
    });

    return { samples, gridPixelCount: gridPixels };
  });

  if (gridCheck.error) {
    console.log(`\n  [visual] ${gridCheck.error}`);
  } else {
    console.log(`\n  [visual] ${gridCheck.message}`);
    if (gridCheck.hasBall) console.log('  [visual] Ball object found');
    if (gridCheck.hasTarget) console.log('  [visual] Target object found');
    if (boardCheck) {
      console.log(`  [visual] Samples: ${boardCheck.samples.join(', ')}`);
      console.log(`  [visual] Grid line pixels: ${boardCheck.gridPixelCount}`);
    }
    if (gridCheck.boardInfo) {
      console.log(`  [visual] Board: level=${gridCheck.boardInfo.levelId}, grid=${gridCheck.boardInfo.gridSize}x${gridCheck.boardInfo.gridSize}, pos=(${gridCheck.boardInfo.boardX},${gridCheck.boardY}), size=${gridCheck.boardInfo.boardW}x${gridCheck.boardInfo.boardH}`);
      console.log(`  [visual] Objects: ${gridCheck.boardInfo.rectangleCount} rects, ${gridCheck.boardInfo.graphicsCount} graphics, ${gridCheck.boardInfo.lineCount} lines`);
    }
    if (gridCheck.sceneDebug) {
      console.log(`  [visual] Scene: ${JSON.stringify(gridCheck.sceneDebug)}`);
    }
  }

  await browser.close();

  if (errors.length === 0) {
    console.log('No errors found.');
    process.exit(0);
  } else {
    console.log(`\nFound ${errors.length} error(s)/warning(s):\n`);
    errors.forEach((e) => console.log(`  ${e}`));
    process.exit(1);
  }
}

checkGame().catch((e) => {
  console.error(`Fatal: ${e.message}`);
  process.exit(1);
});
