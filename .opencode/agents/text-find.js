const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const port = process.argv[2] || '8080';
const searchText = process.argv[3] || 'vs AI';
const baseUrl = `http://localhost:${port}`;
const screenshotsDir = path.join(__dirname, '..', '..', 'e2e-screenshots', 'text-find');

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

    // Hook Phaser.Game constructor before any scripts run
    await page.evaluateOnNewDocument(() => {
        window.__phaserGames = [];

        const hookPhaser = () => {
            if (typeof Phaser === 'undefined' || !Phaser.Game) return false;
            if (Phaser.Game.__hooked) return true;

            const OriginalGame = Phaser.Game;

            Phaser.Game = function(...args) {
                const instance = new OriginalGame(...args);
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
            return true;
        };

        if (hookPhaser()) return;

        let attempts = 0;
        const check = setInterval(() => {
            attempts++;
            if (hookPhaser()) {
                clearInterval(check);
            } else if (attempts > 200) {
                clearInterval(check);
            }
        }, 50);
    });

    console.log(`\n[text-find] Opening ${baseUrl}`);
    await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(3000);

    // Extract canvas info
    const canvasInfo = await page.evaluate(() => {
        const canvas = document.querySelector('canvas');
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        return {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
            gameWidth: canvas.game?.scale?.width || canvas.game?.config?.width || 800,
            gameHeight: canvas.game?.scale?.height || canvas.game?.config?.height || 600,
        };
    });

    if (!canvasInfo) {
        console.log('[text-find] No canvas found.');
        await browser.close();
        process.exit(0);
    }

    // Save initial screenshot
    await page.screenshot({ path: path.join(screenshotsDir, '00-initial.png'), fullPage: false });

    // Find text matching the search string
    const textResults = await page.evaluate((searchStr, canvasInfo) => {
        const matches = [];
        const games = window.__phaserGames || [];

        for (const game of games) {
            if (!game.scene || !game.scene.scenes) continue;
            for (const scene of game.scene.scenes) {
                if (!scene.children) continue;
                const allText = scene.children.getAll();
                for (const obj of allText) {
                    if (obj instanceof Phaser.GameObjects.Text && obj.text) {
                        const textStr = typeof obj.text === 'string' ? obj.text : obj.text.toString();
                        if (textStr.includes(searchStr)) {
                            const bounds = obj.getBounds();
                            if (bounds) {
                                matches.push({
                                    label: textStr,
                                    centerX: bounds.x + bounds.width / 2,
                                    centerY: bounds.y + bounds.height / 2,
                                    left: bounds.x,
                                    top: bounds.y,
                                    right: bounds.x + bounds.width,
                                    bottom: bounds.y + bounds.height,
                                    width: bounds.width,
                                    height: bounds.height,
                                    viewportCenterX: canvasInfo.x + (bounds.x + bounds.width / 2) * canvasInfo.width / canvasInfo.gameWidth,
                                    viewportCenterY: canvasInfo.y + (bounds.y + bounds.height / 2) * canvasInfo.height / canvasInfo.gameHeight,
                                    viewportLeft: canvasInfo.x + bounds.x * canvasInfo.width / canvasInfo.gameWidth,
                                    viewportTop: canvasInfo.y + bounds.y * canvasInfo.height / canvasInfo.gameHeight,
                                    viewportRight: canvasInfo.x + (bounds.x + bounds.width) * canvasInfo.width / canvasInfo.gameWidth,
                                    viewportBottom: canvasInfo.y + (bounds.y + bounds.height) * canvasInfo.height / canvasInfo.gameHeight,
                                });
                            }
                        }
                    }
                }
            }
        }

        return matches;
    }, searchText, canvasInfo);

    console.log(`\n[text-find] Searching for text: "${searchText}"\n`);

    if (textResults.length === 0) {
        console.log(`[text-find] No text matching "${searchText}" found.`);
        console.log(`\n[text-find] Screenshots saved to ${screenshotsDir}/\n`);
        await browser.close();
        process.exit(0);
    }

    console.log(`[text-find] Found ${textResults.length} match(es):\n`);

    for (const r of textResults) {
        console.log(`  Label: "${r.label}"`);
        console.log(`  Game-space: left=${r.left}, top=${r.top}, right=${r.right}, bottom=${r.bottom}`);
        console.log(`  Game-space center: (${r.centerX}, ${r.centerY})`);
        console.log(`  Viewport: left=${Math.round(r.viewportLeft)}, top=${Math.round(r.viewportTop)}, right=${Math.round(r.viewportRight)}, bottom=${Math.round(r.viewportBottom)}`);
        console.log(`  Viewport center: (${Math.round(r.viewportCenterX)}, ${Math.round(r.viewportCenterY)})`);
        console.log();
    }

    // Annotate screenshot with bounding boxes
    const annotationScript = `
    (function() {
        const overlay = document.createElement('canvas');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.pointerEvents = 'none';
        overlay.style.zIndex = '99999';
        overlay.width = window.innerWidth;
        overlay.height = window.innerHeight;
        document.body.appendChild(overlay);
        const ctx = overlay.getContext('2d');

        const boxes = ${JSON.stringify(textResults.map(r => ({
            x: Math.round(r.viewportLeft),
            y: Math.round(r.viewportTop),
            w: Math.round(r.viewportRight - r.viewportLeft),
            h: Math.round(r.viewportBottom - r.top),
            cx: Math.round(r.viewportCenterX),
            cy: Math.round(r.viewportCenterY),
        })) )};

        for (const b of boxes) {
            ctx.strokeStyle = 'rgba(255, 80, 80, 0.9)';
            ctx.lineWidth = 2;
            ctx.strokeRect(b.x, b.y, b.w, b.h);
            ctx.fillStyle = 'rgba(255, 80, 80, 0.15)';
            ctx.fillRect(b.x, b.y, b.w, b.h);

            const dotR = 4;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath(); ctx.arc(b.x, b.y, dotR, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(b.x + b.w, b.y, dotR, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(b.x, b.y + b.h, dotR, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(b.x + b.w, b.y + b.h, dotR, 0, Math.PI*2); ctx.fill();

            ctx.beginPath();
            ctx.moveTo(b.cx - 10, b.cy); ctx.lineTo(b.cx + 10, b.cy);
            ctx.moveTo(b.cx, b.cy - 10); ctx.lineTo(b.cx, b.cy + 10);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(overlay.width - 220, overlay.height - 70, 210, 60);
        ctx.font = '11px monospace';
        ctx.fillStyle = 'rgba(255, 80, 80, 0.9)';
        ctx.fillText('red box = text match', overlay.width - 200, overlay.height - 45);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillText('corner dots = corners', overlay.width - 200, overlay.height - 28);
        ctx.fillText('center crosshair = center', overlay.width - 200, overlay.height - 11);
    })();
    `;

    await page.evaluateOnNewDocument(annotationScript);
    await page.reload({ waitUntil: 'networkidle0' });
    await wait(1000);
    await page.evaluate(() => new Promise(r => setTimeout(r, 500)));
    await page.screenshot({ path: path.join(screenshotsDir, '01-annotated.png'), fullPage: false });

    // Clean screenshot
    await page.evaluate(() => {
        const overlays = document.querySelectorAll('canvas[style*="99999"]');
        overlays.forEach(o => o.remove());
    });
    await wait(200);
    await page.screenshot({ path: path.join(screenshotsDir, '02-clean.png'), fullPage: false });

    console.log(`[text-find] Screenshots saved to ${screenshotsDir}/`);
    console.log(`  00-initial.png   — initial game state`);
    console.log(`  01-annotated.png — annotated with bounding boxes`);
    console.log(`  02-clean.png     — clean screenshot\n`);

    if (consoleErrors.length > 0) {
        console.log(`[text-find] ${consoleErrors.length} console error(s):`);
        for (const e of consoleErrors) {
            console.log(`  [err] ${e}`);
        }
    }

    await browser.close();
}

run().catch((err) => {
    console.error('[text-find] Fatal error:', err.message);
    process.exit(1);
});
