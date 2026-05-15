const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const port = process.argv[2] || '8080';
const game = process.argv[3] || null;
const clickX = parseInt(process.argv[4]) || null;
const clickY = parseInt(process.argv[5]) || null;
const baseUrl = game ? `http://localhost:${port}/${game}` : `http://localhost:${port}`;
const screenshotsDir = path.join(__dirname, '..', '..', 'e2e-screenshots', 'btn-click');

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
    if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    const consoleErrors = [];
    page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    console.log(`\n[btn-click] Opening ${baseUrl}`);
    await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 15000 });

    // Inject Phaser hook after page load (evaluateOnNewDocument doesn't always persist)
    await page.evaluateOnNewDocument(() => {
        window.__phaserGames = window.__phaserGames || [];
        if (typeof Phaser === 'undefined' || !Phaser.Game) {
            let attempts = 0;
            const check = setInterval(() => {
                attempts++;
                if (typeof Phaser !== 'undefined' && Phaser.Game) {
                    clearInterval(check);
                    hookPhaser();
                } else if (attempts > 200) {
                    clearInterval(check);
                }
            }, 50);
        } else {
            hookPhaser();
        }
        function hookPhaser() {
            if (Phaser.Game.__hooked) return;
            const OriginalGame = Phaser.Game;
            Phaser.Game = function() {
                const instance = new OriginalGame.apply(this, arguments);
                window.__phaserGames.push(instance);
                return instance;
            };
            for (const key of Object.keys(OriginalGame)) {
                if (Object.prototype.hasOwnProperty.call(OriginalGame, key)) {
                    Phaser.Game[key] = OriginalGame[key];
                }
            }
            Phaser.Game.prototype = OriginalGame.prototype;
            Phaser.Game.__hooked = true;
        }
    });

    // Re-inject hook and wait for game to load
    const gameCount = await page.evaluate(() => {
        return (window.__phaserGames || []).length;
    });
    if (gameCount === 0) {
        // Poll for game to initialize
        for (let i = 0; i < 30; i++) {
            const count = await page.evaluate(() => (window.__phaserGames || []).length);
            if (count > 0) break;
            await wait(200);
        }
    }

    await wait(1000);

    // Save screenshot
    const screenshotPath = path.join(screenshotsDir, 'screenshot.png');
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`[btn-click] Screenshot saved to ${screenshotPath}`);

    // Optional: click at specific coordinates
    if (clickX !== null && clickY !== null) {
        console.log(`[btn-click] Clicking at (${clickX}, ${clickY})...`);
        await page.mouse.click(clickX, clickY);
        await wait(2000);
        const afterPath = path.join(screenshotsDir, 'after-click.png');
        await page.screenshot({ path: afterPath, fullPage: false });
        console.log(`[btn-click] After-click screenshot saved to ${afterPath}`);
    }

    // Analyze board if it's a checkers game
    const boardState = await page.evaluate(() => {
        const games = window.__phaserGames || [];
        for (const g of games) {
            if (g.scene?.scenes) {
                for (const sc of g.scene.scenes) {
                    if (sc.sceneKey === 'GameScene' && sc.currentBoard) {
                        return {
                            type: 'game',
                            board: sc.currentBoard,
                            turn: sc.currentTurn,
                            selected: sc.selectedSquare,
                            validMoves: sc.validMoveHighlights,
                            gameOver: sc.gameOver,
                        };
                    }
                }
            }
        }
        // Check if we're on MenuScene
        for (const g of games) {
            if (g.scene?.scenes) {
                for (const sc of g.scene.scenes) {
                    if (sc.sceneKey === 'MenuScene') {
                        return { type: 'menu', sceneKey: 'MenuScene' };
                    }
                }
            }
        }
        return null;
    });

    if (boardState && boardState.board) {
        let redCount = 0, blackCount = 0;
        const pieces = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = boardState.board[row][col];
                if (piece) {
                    if (piece.color === 'red') redCount++;
                    else blackCount++;
                    pieces.push({ color: piece.color, row, col, isKing: piece.isKing });
                }
            }
        }
        const selectedStr = boardState.selected ? `selected: (${boardState.selected.x}, ${boardState.selected.y})` : 'no piece selected';
        const movesStr = boardState.validMoves.length > 0 ? `valid moves: ${boardState.validMoves.map(m => `(${m.x},${m.y})`).join(', ')}` : 'no valid moves';
        console.log(`\n[btn-click] Board state: ${redCount} red, ${blackCount} black pieces`);
        console.log(`[btn-click] Turn: ${boardState.turn}, ${selectedStr}`);
        console.log(`[btn-click] ${movesStr}`);
        console.log(`[btn-click] Board: ${redCount > 0 || blackCount > 0 ? 'full initial board' : 'empty'}`);
    } else {
        const canvas = await page.evaluate(() => {
            const c = document.querySelector('canvas');
            if (!c) return null;
            const r = c.getBoundingClientRect();
            return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
        });
        if (canvas) {
            console.log(`\n[btn-click] No game scene found. Canvas: (${canvas.x}, ${canvas.y}, ${canvas.w}x${canvas.h})`);
            console.log(`[btn-click] Send screenshot to img-analyze agent to identify visible elements.`);
        }
    }

    // Save canvas info
    const canvasInfo = await page.evaluate(() => {
        const canvas = document.querySelector('canvas');
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        return {
            x: Math.round(rect.left),
            y: Math.round(rect.top),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            gameWidth: canvas.game?.scale?.width || canvas.game?.config?.width || 800,
            gameHeight: canvas.game?.scale?.height || canvas.game?.config?.height || 600,
        };
    });

    if (canvasInfo) {
        console.log(`[btn-click] Canvas: (${canvasInfo.x}, ${canvasInfo.y}, ${canvasInfo.width}x${canvasInfo.height})`);
        console.log(`[btn-click] Game resolution: ${canvasInfo.gameWidth}x${canvasInfo.gameHeight}`);
    } else {
        console.log(`[btn-click] No canvas found.`);
    }

    // Keep browser open for follow-up clicks
    // Write browser state to a temp file for reuse
    const statePath = path.join(screenshotsDir, '.browser-state.json');
    fs.writeFileSync(statePath, JSON.stringify({
        type: 'keep-open',
        screenshotPath,
        canvasInfo,
    }));

    console.log(`\n[btn-click] Screenshot ready for visual analysis.`);
    console.log(`[btn-click] Use img-analyze agent on: ${screenshotPath}`);
    console.log(`[btn-click] To click a button, provide viewport coordinates.`);

    await browser.close();

    if (consoleErrors.length > 0) {
        console.log(`\n[btn-click] ${consoleErrors.length} console error(s):`);
        for (const e of consoleErrors) {
            console.log(`  [err] ${e}`);
        }
    }
}

run().catch((err) => {
    console.error('[btn-click] Fatal error:', err.message);
    process.exit(1);
});
