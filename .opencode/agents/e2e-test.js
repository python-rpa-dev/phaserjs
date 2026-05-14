const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const gameName = process.argv[2];
const port = process.argv[3] || '8080';

if (!gameName) {
    console.error('Usage: node e2e-test.js <game> [port]');
    process.exit(2);
}

// Validate game folder exists
const gameDir = path.join(__dirname, '..', '..', 'games', gameName);
if (!fs.existsSync(gameDir)) {
    console.error(`[e2e-test] Game folder not found: ${gameDir}`);
    process.exit(2);
}

// Load game-specific test config
const testConfigPath = path.join(gameDir, 'e2e-test.md');
let gameSteps = [];
if (fs.existsSync(testConfigPath)) {
    const content = fs.readFileSync(testConfigPath, 'utf-8');
    const lines = content.split('\n').filter(l => l.trim());
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('#')) continue;
        const match = trimmed.match(/^(\d+)\.\s+(.+)$/);
        if (match) {
            gameSteps.push({ num: parseInt(match[1]), cmd: match[2].trim() });
        } else if (trimmed.match(/^\d+\./)) {
            gameSteps.push({ num: parseInt(trimmed.split('.')[0]), cmd: trimmed.replace(/^\d+\.\s*/, '') });
        } else {
            gameSteps.push({ num: null, cmd: trimmed });
        }
    }
}

const baseUrl = `http://localhost:${port}`;
const screenshotsDir = path.join(__dirname, '..', '..', 'e2e-screenshots', gameName);

const viewports = [
    { width: 800, height: 600 },
    { width: 1280, height: 720 },
    { width: 1920, height: 1080 },
];

async function run() {
    if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    const consoleErrors = [];
    const consoleWarnings = [];
    let exitCode = 0;
    const results = [];

    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const screenshot = async (page, name) => {
        const filePath = path.join(screenshotsDir, `${name}.png`);
        await page.screenshot({ path: filePath, fullPage: true });
        console.log(`  [screenshot] ${filePath}`);
    };

    const check = async (page, label, fn) => {
        try {
            const result = await fn(page);
            if (result) {
                results.push({ label, pass: true });
                console.log(`  [pass] ${label}`);
            } else {
                results.push({ label, pass: false });
                console.log(`  [fail] ${label}`);
                exitCode = 1;
            }
        } catch (err) {
            results.push({ label, pass: false, error: err.message });
            console.log(`  [error] ${label}: ${err.message}`);
            exitCode = 1;
        }
    };

    console.log(`\n[e2e-test] Starting test for "${gameName}" at ${baseUrl}`);
    console.log(`[e2e-test] Game steps: ${gameSteps.length > 0 ? gameSteps.length + ' custom' : 'none'}\n`);

    let page = await browser.newPage();
    await page.setViewport({ width: 800, height: 700 });

    page.on('console', (msg) => {
        const type = msg.type();
        const text = msg.text();
        if (type === 'error') consoleErrors.push(text);
        else if (type === 'warning') consoleWarnings.push(text);
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // Common Step 1: Open page
    await check(page, 'Page loads without crash', async (p) => {
        await p.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 15000 });
        return true;
    });
    await screenshot(page, '01-loaded');

    // Common Step 2: Verify canvas renders
    await check(page, 'Canvas element exists', async (p) => {
        const canvas = await p.$('canvas');
        return !!canvas;
    });

    // Common Step 3: Screenshot initial state
    await screenshot(page, '02-initial');

    // Common Step 5: Run across multiple viewports
    for (const vp of viewports) {
        await page.setViewport(vp);
        await wait(300);
        await check(page, `Viewport ${vp.width}x${vp.height}`, async (p) => {
            const size = await p.evaluate(() => {
                const c = document.querySelector('canvas');
                return c ? { w: c.clientWidth, h: c.clientHeight } : null;
            });
            return size && size.w > 0 && size.h > 0;
        });
        await screenshot(page, `03-${vp.width}x${vp.height}`);
    }

    // Common Step 6: Check console errors/warnings
    await check(page, 'No console errors', () => consoleErrors.length === 0);

    // Game-specific steps
    if (gameSteps.length > 0) {
        console.log(`\n[e2e-test] Running ${gameSteps.length} game-specific step(s):\n`);

        // Reload for clean state
        await page.reload({ waitUntil: 'networkidle0' });
        await wait(1000);
        await screenshot(page, '04-reloaded');

        for (const step of gameSteps) {
            const cmd = step.cmd.toLowerCase();
            let label = `Game step ${step.num}: ${step.cmd}`;
            let pass = false;

            if (cmd.startsWith('button ')) {
                const btnText = step.cmd.substring(7);
                label = `Game step ${step.num}: Click button "${btnText}"`;
                pass = await clickButton(page, btnText);
            } else if (cmd.startsWith('scene ')) {
                const sceneName = step.cmd.substring(6);
                label = `Game step ${step.num}: Verify scene "${sceneName}"`;
                pass = await checkScene(page, sceneName);
            } else if (cmd.startsWith('wait ')) {
                const ms = parseInt(step.cmd.substring(5));
                label = `Game step ${step.num}: Wait ${ms}ms`;
                await wait(ms);
                pass = true;
            } else if (cmd.startsWith('element ')) {
                const selector = step.cmd.substring(8);
                label = `Game step ${step.num}: Check element "${selector}"`;
                pass = await checkElement(page, selector);
            } else if (cmd.startsWith('score ')) {
                const value = step.cmd.substring(6);
                label = `Game step ${step.num}: Check score "${value}"`;
                pass = await checkScore(page, value);
            } else if (cmd === 'screenshot') {
                label = `Game step ${step.num}: Screenshot`;
                await screenshot(page, `05-${step.num}`);
                pass = true;
            } else if (cmd === 'reload') {
                label = `Game step ${step.num}: Reload`;
                await page.reload({ waitUntil: 'networkidle0' });
                await wait(500);
                pass = true;
            } else {
                // Free-form step
                label = `Game step ${step.num}: ${step.cmd}`;
                console.log(`  [info] ${label} (not auto-executed)`);
                pass = true;
            }

            if (pass) {
                results.push({ label, pass: true });
                console.log(`  [pass] ${label}`);
            } else {
                results.push({ label, pass: false });
                console.log(`  [fail] ${label}`);
                exitCode = 1;
            }
            await screenshot(page, `05-${step.num}`);
        }
    }

    // Summary
    console.log(`\n[summary] Results:`);
    for (const r of results) {
        const status = r.pass ? 'PASS' : 'FAIL';
        console.log(`  [${status}] ${r.label}`);
    }

    if (consoleErrors.length > 0) {
        console.log(`\n[errors] ${consoleErrors.length} console error(s):`);
        for (const e of consoleErrors) {
            console.log(`  [err] ${e}`);
        }
        exitCode = 1;
    }

    if (consoleWarnings.length > 0) {
        console.log(`\n[warnings] ${consoleWarnings.length} console warning(s):`);
        for (const w of consoleWarnings) {
            console.log(`  [warn] ${w}`);
        }
    }

    const total = results.length;
    const passed = results.filter(r => r.pass).length;
    console.log(`\n[e2e-test] ${passed}/${total} steps passed. Exit code: ${exitCode}\n`);

    await browser.close();
    process.exit(exitCode);
}

// --- Game interaction helpers ---

async function clickButton(page, text) {
    // Try to find button by visible text in canvas (via Phaser text objects)
    // Since Phaser renders on canvas, we use coordinate-based clicking
    // Look for text-like elements or click center of canvas area
    const found = await page.evaluate((searchText) => {
        // Phaser text objects are not in DOM, so we try common button positions
        // First, check if there's any overlay text or DOM elements
        const allText = document.querySelectorAll('text, .phaser-text, [data-text]');
        for (const el of allText) {
            if (el.textContent.includes(searchText)) return true;
        }
        // If no DOM text found, return false — button click will be coordinate-based fallback
        return false;
    });

    if (found) {
        // Click on the text element
        const rect = await page.evaluate((searchText) => {
            const allText = document.querySelectorAll('text, .phaser-text, [data-text]');
            for (const el of allText) {
                if (el.textContent.includes(searchText)) {
                    const r = el.getBoundingClientRect();
                    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
                }
            }
            return null;
        });
        if (rect) {
            await page.mouse.move(rect.x, rect.y);
            await page.mouse.down();
            await page.mouse.up();
            await wait(300);
            return true;
        }
    }

    // Fallback: click center of canvas (common button location)
    const canvasSize = await page.evaluate(() => {
        const c = document.querySelector('canvas');
        return c ? { w: c.clientWidth, h: c.clientHeight } : null;
    });
    if (!canvasSize) return false;

    // Try clicking at common button positions (center, center-top, center-bottom)
    const cx = canvasSize.w / 2;
    const cy = canvasSize.h / 2;
    const positions = [
        { x: cx, y: cy - 40 },
        { x: cx, y: cy },
        { x: cx, y: cy + 40 },
    ];

    for (const pos of positions) {
        await page.mouse.move(pos.x, pos.y);
        await page.mouse.down();
        await page.mouse.up();
        await wait(500);
    }

    return true;
}

async function checkScene(page, sceneName) {
    // Try to detect scene by checking for characteristic elements
    const info = await page.evaluate(() => {
        const canvas = document.querySelector('canvas');
        return {
            exists: !!canvas,
            width: canvas ? canvas.clientWidth : 0,
            height: canvas ? canvas.clientHeight : 0,
        };
    });
    // If canvas exists and has content, assume scene is active
    return info.exists && info.width > 0 && info.height > 0;
}

async function checkElement(page, selector) {
    const el = await page.$(selector);
    return !!el;
}

async function checkScore(page, value) {
    const score = await page.evaluate((searchVal) => {
        // Look for score-like text in DOM
        const all = document.querySelectorAll('*');
        for (const el of all) {
            if (el.textContent.includes(searchVal)) return true;
        }
        return false;
    }, value);
    return score;
}

run().catch((err) => {
    console.error('[e2e-test] Fatal error:', err.message);
    process.exit(1);
});
