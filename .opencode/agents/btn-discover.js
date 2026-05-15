const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const port = process.argv[2] || '8080';
const baseUrl = `http://localhost:${port}`;
const screenshotsDir = path.join(__dirname, '..', '..', 'e2e-screenshots', 'btn-discover');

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

    // Hook Phaser.Game before navigation
    await page.evaluateOnNewDocument(() => {
        window.__phaserGames = window.__phaserGames || [];
        if (typeof Phaser === 'undefined' || !Phaser.Game) return;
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
    });

    console.log(`\n[btn-discover] Opening ${baseUrl}`);
    await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(5000);
    await page.evaluate(() => new Promise(r => setTimeout(r, 500)));

    // Extract canvas info
    const canvasExists = await page.evaluate(() => !!document.querySelector('canvas'));
    const gamesCaptured = await page.evaluate(() => (window.__phaserGames || []).length);
    console.log(`[btn-discover] Debug: canvas=${canvasExists}, games=${gamesCaptured}`);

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
        console.log('[btn-discover] No canvas found. Saving page screenshot.');
        await page.screenshot({ path: path.join(screenshotsDir, '00-no-canvas.png'), fullPage: false });
        await browser.close();
        process.exit(0);
    }

    console.log(`[btn-discover] Canvas: (${canvasInfo.x}, ${canvasInfo.y}, ${canvasInfo.width}x${canvasInfo.height})`);
    console.log(`[btn-discover] Game resolution: ${canvasInfo.gameWidth}x${canvasInfo.gameHeight}`);

    // Save initial screenshot
    await page.screenshot({ path: path.join(screenshotsDir, '00-initial.png'), fullPage: false });

    // --- Text-find sub-agent: scan Phaser Text objects ---
    const textResults = await page.evaluate((canvasInfo) => {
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
                        const bounds = obj.getBounds();
                        if (bounds) {
                            matches.push({
                                text: textStr,
                                centerX: bounds.x + bounds.width / 2,
                                centerY: bounds.y + bounds.height / 2,
                                left: bounds.x,
                                top: bounds.y,
                                right: bounds.x + bounds.width,
                                bottom: bounds.y + bounds.height,
                                width: bounds.width,
                                height: bounds.height,
                                viewportX: canvasInfo.x + (bounds.x + bounds.width / 2) * canvasInfo.width / canvasInfo.gameWidth,
                                viewportY: canvasInfo.y + (bounds.y + bounds.height / 2) * canvasInfo.height / canvasInfo.gameHeight,
                            });
                        }
                    }
                }
            }
        }
        return matches;
    }, canvasInfo);

    if (textResults.length > 0) {
        console.log(`[btn-discover] Found ${textResults.length} text element(s) via Phaser scan:\n`);
        console.log('  #  text                          game-center    viewport-center    bounds');
        console.log('  -- ----------------------------  -------------  -----------------  ------------------');
        textResults.forEach((t, i) => {
            const label = t.text.length > 28 ? t.text.substring(0, 28) + '..' : t.text;
            console.log(`  ${String(i + 1).padStart(2)}  ${label.padEnd(28)}  (${String(t.centerX).padStart(4)}, ${String(t.centerY).padStart(4)})    (${String(Math.round(t.viewportX)).padStart(4)}, ${String(Math.round(t.viewportY)).padStart(4)})    [${t.left},${t.top},${t.right},${t.bottom}]`);
        });
        console.log();
    } else {
        console.log('[btn-discover] No text elements found via Phaser scan.\n');
    }

    // --- Button detection: find clickable button regions ---
    // Scan Phaser Text objects that are interactive (have setInteractive)
    const buttonTexts = await page.evaluate(() => {
        const buttons = [];
        const games = window.__phaserGames || [];
        for (const game of games) {
            if (!game.scene || !game.scene.scenes) continue;
            for (const scene of game.scene.scenes) {
                if (!scene.children) continue;
                const allText = scene.children.getAll();
                for (const obj of allText) {
                    if (obj instanceof Phaser.GameObjects.Text && obj.text && obj.input) {
                        const textStr = typeof obj.text === 'string' ? obj.text : obj.text.toString();
                        const bounds = obj.getBounds();
                        if (bounds) {
                            buttons.push({
                                text: textStr,
                                centerX: bounds.x + bounds.width / 2,
                                centerY: bounds.y + bounds.height / 2,
                                left: bounds.x,
                                top: bounds.y,
                                right: bounds.x + bounds.width,
                                bottom: bounds.y + bounds.height,
                                width: bounds.width,
                                height: bounds.height,
                            });
                        }
                    }
                }
            }
        }
        return buttons;
    });

    if (buttonTexts.length > 0) {
        console.log(`[btn-discover] Found ${buttonTexts.length} interactive button(s):\n`);
        console.log('  #  text                          game-center    viewport-center    size');
        console.log('  -- ----------------------------  -------------  -----------------  ----------');
        buttonTexts.forEach((b, i) => {
            const label = b.text.length > 28 ? b.text.substring(0, 28) + '..' : b.text;
            console.log(`  ${String(i + 1).padStart(2)}  ${label.padEnd(28)}  (${String(b.centerX).padStart(4)}, ${String(b.centerY).padStart(4)})    (${String(Math.round(canvasInfo.x + b.centerX * canvasInfo.width / canvasInfo.gameWidth)).padStart(4)}, ${String(Math.round(canvasInfo.y + b.centerY * canvasInfo.height / canvasInfo.gameHeight)).padStart(4)})    ${b.width}x${b.height}`);
        });
        console.log();
    }

    // --- Build candidate positions from buttons + text ---
    const allCandidates = [];

    // Add interactive buttons
    for (const btn of buttonTexts) {
        allCandidates.push({
            text: btn.text,
            x: canvasInfo.x + btn.centerX * (canvasInfo.width / canvasInfo.gameWidth),
            y: canvasInfo.y + btn.centerY * (canvasInfo.height / canvasInfo.gameHeight),
            gameX: btn.centerX,
            gameY: btn.centerY,
            source: 'interactive-button',
            width: btn.width,
            height: btn.height,
        });
    }

    // Add text elements that aren't buttons
    for (const t of textResults) {
        if (!buttonTexts.some(b => b.centerX === t.centerX && b.centerY === t.centerY)) {
            allCandidates.push({
                text: t.text,
                x: t.viewportX,
                y: t.viewportY,
                gameX: t.centerX,
                gameY: t.centerY,
                source: 'text-only',
            });
        }
    }

    console.log(`[btn-discover] Total candidates: ${allCandidates.length}\n`);
    console.log('  #  text                          viewport-center    source');
    console.log('  -- ----------------------------  -----------------  ------------------');
    allCandidates.forEach((c, i) => {
        const label = c.text.length > 28 ? c.text.substring(0, 28) + '..' : c.text;
        console.log(`  ${String(i + 1).padStart(2)}  ${label.padEnd(28)}  (${String(Math.round(c.x)).padStart(4)}, ${String(Math.round(c.y)).padStart(4)})    ${c.source}`);
    });
    console.log();

    // --- Annotated screenshot ---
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

        const candidates = ${JSON.stringify(allCandidates.map(c => ({
            x: Math.round(c.x),
            y: Math.round(c.y),
            text: c.text,
            source: c.source,
            w: c.width,
            h: c.height,
        })) )};

        for (let i = 0; i < candidates.length; i++) {
            const c = candidates[i];
            const dotR = 5;

            if (c.source === 'interactive-button') {
                ctx.fillStyle = 'rgba(255, 80, 80, 0.8)';
            } else {
                ctx.fillStyle = 'rgba(255, 255, 80, 0.8)';
            }
            ctx.beginPath(); ctx.arc(c.x, c.y, dotR, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 0.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(c.x - 12, c.y); ctx.lineTo(c.x + 12, c.y);
            ctx.moveTo(c.x, c.y - 12); ctx.lineTo(c.x, c.y + 12);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 0.5;
            ctx.stroke();

            // Label
            ctx.font = '10px monospace';
            const label = c.text.length > 15 ? c.text.substring(0, 15) + '..' : c.text;
            const tw = ctx.measureText(label).width;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(c.x + 8, c.y - 16, tw + 6, 14);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillText(label, c.x + 11, c.y - 6);
        }

        // Legend
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(overlay.width - 200, overlay.height - 65, 190, 55);
        ctx.font = '11px monospace';
        ctx.fillStyle = 'rgba(255, 80, 80, 0.9)';
        ctx.fillText('red = interactive button', overlay.width - 185, overlay.height - 40);
        ctx.fillStyle = 'rgba(255, 255, 80, 0.9)';
        ctx.fillText('yellow = text element', overlay.width - 185, overlay.height - 22);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillText('total: ' + candidates.length + ' candidates', overlay.width - 185, overlay.height - 6);
    })();
    `;

    await page.reload({ waitUntil: 'networkidle0' });
    await page.evaluateOnNewDocument(annotationScript);
    await wait(1000);
    await page.evaluate(() => new Promise(r => setTimeout(r, 500)));

    await page.screenshot({ path: path.join(screenshotsDir, '01-annotated-candidates.png'), fullPage: false });

    await page.evaluate(() => {
        const overlays = document.querySelectorAll('canvas[style*="99999"]');
        overlays.forEach(o => o.remove());
    });
    await wait(200);
    await page.screenshot({ path: path.join(screenshotsDir, '02-clean.png'), fullPage: false });

    const buttonCount = allCandidates.filter(c => c.source === 'interactive-button').length;
    const textCount = allCandidates.filter(c => c.source === 'text-only').length;

    console.log(`\n[btn-discover] Summary:`);
    console.log(`  Interactive buttons: ${buttonCount}`);
    console.log(`  Text elements: ${textCount}`);
    console.log(`  Total candidates: ${allCandidates.length}`);
    console.log(`\n[btn-discover] Screenshots saved to ${screenshotsDir}/`);
    console.log(`  00-initial.png            — initial game state`);
    console.log(`  01-annotated-candidates.png — candidates with labels`);
    console.log(`  02-clean.png              — clean screenshot\n`);

    if (consoleErrors.length > 0) {
        console.log(`[btn-discover] ${consoleErrors.length} console error(s):`);
        for (const e of consoleErrors) {
            console.log(`  [err] ${e}`);
        }
    }

    await browser.close();
}

run().catch((err) => {
    console.error('[btn-discover] Fatal error:', err.message);
    process.exit(1);
});
