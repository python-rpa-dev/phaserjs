// ============================================================
// Space Invaders - Phaser 3 Clone with Sound Effects
// ============================================================

window._siAudioContext = window._siAudioContext || new (window.AudioContext || window.webkitAudioContext)();
window._siSounds = null;

function initSounds() {
    if (window._siSounds) return window._siSounds;
    const audioCtx = window._siAudioContext;
    const createBuffer = (duration, sampleRate, callback) => {
        const buffer = audioCtx.createBuffer(1, sampleRate * duration, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = callback(i / sampleRate);
        return buffer;
    };
    const buffers = {
        playerShoot: createBuffer(0.15, 44100, t => Math.sin(t * 880 * Math.PI * 2) * Math.exp(-t * 30) * 0.5),
        alienShoot: createBuffer(0.2, 44100, t => Math.sin(t * 220 * Math.PI * 2) * Math.exp(-t * 15) * 0.4),
        alienDeath: createBuffer(0.3, 44100, t => (Math.random() * 2 - 1) * Math.exp(-t * 8) * 0.6),
        playerDeath: createBuffer(0.5, 44100, t => Math.sin(t * 440 * Math.PI * 2) * Math.exp(-t * 5) * 0.5),
        step: createBuffer(0.08, 44100, t => Math.sin(t * 80 * Math.PI * 2) * Math.exp(-t * 40) * 0.3),
        ufo: createBuffer(1.0, 44100, t => Math.sin((80 + 20 * Math.sin(t * 3)) * Math.PI * 2) * 0.15),
        levelUp: createBuffer(0.5, 44100, t => {
            const freq = 440 + 440 * (t / 0.5);
            return Math.sin(freq * Math.PI * 2 * t) * Math.exp(-t * 3) * 0.4;
        }),
    };
    window._siSounds = { play(name, volume) {
        const buffer = buffers[name];
        if (!buffer) return;
        const source = audioCtx.createBufferSource();
        const gain = audioCtx.createGain();
        source.buffer = buffer;
        gain.gain.value = volume;
        source.connect(gain);
        gain.connect(audioCtx.destination);
        source.start();
    }};
    return window._siSounds;
}

// Shared texture creation helpers
function createPlayerTexture(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x00ff00);
    g.fillTriangle(12, 0, 0, 12, 24, 12);
    g.fillRect(8, 12, 3, 3); g.fillRect(13, 12, 3, 3);
    g.fillRect(4, 15, 16, 3); g.fillRect(2, 18, 20, 3);
    g.generateTexture('player', 24, 21); g.destroy();
}

class StartScene extends Phaser.Scene {
    constructor() { super('StartScene'); }

    create() {
        console.log('StartScene created');
        this.cameras.main.setBackgroundColor('#000000');

        // Title
        this.add.text(400, 180, 'SPACE INVADERS', {
            fontSize: '64px', fontFamily: '"VT323", Courier New, monospace', fill: '#00ff00',
        }).setOrigin(0.5).setDepth(100);

        // Subtitle
        this.add.text(400, 280, 'HIGH SCORE: ' + (parseInt(localStorage.getItem('si_highScore')) || 0), {
            fontSize: '28px', fontFamily: '"VT323", Courier New, monospace', fill: '#ffffff',
        }).setOrigin(0.5).setDepth(100);

        // Blinking "press to start"
        this.startText = this.add.text(400, 420, 'PRESS ANY KEY TO START', {
            fontSize: '32px', fontFamily: '"VT323", Courier New, monospace', fill: '#ffffff',
        }).setOrigin(0.5).setDepth(100);

        this.blinkTimer = 0;
        this.blinkVisible = true;

        // Decorative aliens
        const alienTypes = ['alien0', 'alien1', 'alien2'];
        alienTypes.forEach((type, i) => {
            const alien = this.add.sprite(300 + i * 100, 530, type);
            alien.setScale(3);
            alien.setAlpha(0.4);
        });

        this.input.keyboard.once('keydown', () => this.goToGame());
        this.input.once('pointerdown', () => this.goToGame());
    }

    goToGame() {
        console.log('Starting game');
        this.createTextures();
        initSounds();
        this.scene.start('GameScene');
    }

    createTextures() {
        createPlayerTexture(this);
        let gr;
        gr = this.make.graphics({ x: 0, y: 0, add: false });
        gr.fillStyle(0xff0000);
        gr.fillRect(8, 0, 8, 4); gr.fillRect(4, 4, 16, 4); gr.fillRect(0, 8, 24, 8);
        gr.fillRect(4, 16, 4, 4); gr.fillRect(16, 16, 4, 4);
        gr.fillRect(6, 24, 4, 4); gr.fillRect(14, 24, 4, 4);
        gr.fillStyle(0x000000); gr.fillRect(6, 10, 4, 4); gr.fillRect(14, 10, 4, 4);
        gr.generateTexture('alien0', 24, 28); gr.destroy();
        gr = this.make.graphics({ x: 0, y: 0, add: false });
        gr.fillStyle(0x0000ff);
        gr.fillRect(4, 0, 16, 4); gr.fillRect(0, 4, 24, 4); gr.fillRect(4, 8, 16, 8);
        gr.fillRect(0, 16, 4, 4); gr.fillRect(8, 16, 4, 4); gr.fillRect(16, 16, 4, 4);
        gr.fillRect(0, 20, 4, 4); gr.fillRect(20, 20, 4, 4);
        gr.fillRect(4, 24, 4, 4); gr.fillRect(16, 24, 4, 4);
        gr.fillStyle(0xffffff); gr.fillRect(6, 10, 4, 4); gr.fillRect(14, 10, 4, 4);
        gr.generateTexture('alien1', 24, 28); gr.destroy();
        gr = this.make.graphics({ x: 0, y: 0, add: false });
        gr.fillStyle(0x00ffff);
        gr.fillRect(8, 0, 8, 4); gr.fillRect(4, 4, 16, 4); gr.fillRect(0, 8, 24, 8);
        gr.fillRect(4, 16, 16, 4); gr.fillRect(0, 20, 4, 4); gr.fillRect(8, 20, 4, 4);
        gr.fillRect(16, 20, 4, 4); gr.fillRect(0, 24, 4, 4); gr.fillRect(20, 24, 4, 4);
        gr.fillStyle(0x000000); gr.fillRect(6, 10, 4, 4); gr.fillRect(14, 10, 4, 4);
        gr.generateTexture('alien2', 24, 28); gr.destroy();

        gr = this.make.graphics({ x: 0, y: 0, add: false });
        gr.fillStyle(0xffffff); gr.fillRect(0, 0, 3, 10);
        gr.generateTexture('playerBullet', 3, 10); gr.destroy();
        gr = this.make.graphics({ x: 0, y: 0, add: false });
        gr.fillStyle(0xffffff); gr.fillRect(0, 0, 3, 12);
        gr.generateTexture('alienBullet', 3, 12); gr.destroy();

        gr = this.make.graphics({ x: 0, y: 0, add: false });
        gr.fillStyle(0xffaa00); gr.fillCircle(8, 8, 8);
        gr.generateTexture('explosion', 16, 16); gr.destroy();

        const patterns = [
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[0,8,4,8],[28,8,4,8],[4,16,24,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[0,8,4,4],[28,8,4,4],[4,16,24,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[0,8,4,2],[28,8,4,2],[4,16,12,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[4,16,8,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            [],
        ];
        patterns.forEach((rects, i) => {
            const mg = this.make.graphics({ x: 0, y: 0, add: false });
            mg.fillStyle(0x00ff00);
            rects.forEach(([x, y, w, h]) => mg.fillRect(x, y, w, h));
            mg.generateTexture('barrier' + i, 32, 28);
            mg.destroy();
        });
    }

    update(time) {
        this.blinkTimer += time.delta;
        if (this.blinkTimer > 500) {
            this.blinkTimer = 0;
            this.blinkVisible = !this.blinkVisible;
            this.startText.setVisible(this.blinkVisible);
        }
    }
}

class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }
    preload() {
        createPlayerTexture(this);
        this.createAlienTextures();
        this.createBulletTextures();
        this.createExplosionTexture();
        this.createBarrierTextures();
        initSounds();
    }
    createAlienTextures() {
        let g;
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xff0000);
        g.fillRect(8, 0, 8, 4); g.fillRect(4, 4, 16, 4); g.fillRect(0, 8, 24, 8);
        g.fillRect(4, 16, 4, 4); g.fillRect(16, 16, 4, 4);
        g.fillRect(6, 24, 4, 4); g.fillRect(14, 24, 4, 4);
        g.fillStyle(0x000000); g.fillRect(6, 10, 4, 4); g.fillRect(14, 10, 4, 4);
        g.generateTexture('alien0', 24, 28); g.destroy();
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x0000ff);
        g.fillRect(4, 0, 16, 4); g.fillRect(0, 4, 24, 4); g.fillRect(4, 8, 16, 8);
        g.fillRect(0, 16, 4, 4); g.fillRect(8, 16, 4, 4); g.fillRect(16, 16, 4, 4);
        g.fillRect(0, 20, 4, 4); g.fillRect(20, 20, 4, 4);
        g.fillRect(4, 24, 4, 4); g.fillRect(16, 24, 4, 4);
        g.fillStyle(0xffffff); g.fillRect(6, 10, 4, 4); g.fillRect(14, 10, 4, 4);
        g.generateTexture('alien1', 24, 28); g.destroy();
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x00ffff);
        g.fillRect(8, 0, 8, 4); g.fillRect(4, 4, 16, 4); g.fillRect(0, 8, 24, 8);
        g.fillRect(4, 16, 16, 4); g.fillRect(0, 20, 4, 4); g.fillRect(8, 20, 4, 4);
        g.fillRect(16, 20, 4, 4); g.fillRect(0, 24, 4, 4); g.fillRect(20, 24, 4, 4);
        g.fillStyle(0x000000); g.fillRect(6, 10, 4, 4); g.fillRect(14, 10, 4, 4);
        g.generateTexture('alien2', 24, 28); g.destroy();
    }
    createBulletTextures() {
        let g;
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xffffff); g.fillRect(0, 0, 3, 10);
        g.generateTexture('playerBullet', 3, 10); g.destroy();
        g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xffffff); g.fillRect(0, 0, 3, 12);
        g.generateTexture('alienBullet', 3, 12); g.destroy();
    }
    createExplosionTexture() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xffaa00); g.fillCircle(8, 8, 8);
        g.generateTexture('explosion', 16, 16); g.destroy();
    }
    createBarrierTextures() {
        const patterns = [
            // 100% - full
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[0,8,4,8],[28,8,4,8],[4,16,24,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            // 75% - top damaged
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[0,8,4,4],[28,8,4,4],[4,16,24,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            // 50% - middle damaged
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[0,8,4,2],[28,8,4,2],[4,16,12,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            // 25% - bottom only
            [[0,0,32,4],[0,4,4,4],[28,4,4,4],[4,16,8,4],[4,20,4,4],[24,20,4,4],[8,24,16,4]],
            // 0% - destroyed
            [],
        ];
        patterns.forEach((rects, i) => {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0x00ff00);
            rects.forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
            g.generateTexture('barrier' + i, 32, 28);
            g.destroy();
        });
    }
    create() { this.scene.start('StartScene'); }
}

class GameScene extends Phaser.Scene {
    constructor() { super('GameScene'); }

    create() {
        this.sounds = initSounds();
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('si_highScore')) || 0;
        this.lives = 3;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        this.playerSpeed = 280;
        this.playerFireRate = 0.3;
        this.playerFireTimer = 0;
        this.alienSpeed = 40;
        this.alienFireRate = 0.003;
        this.alienStepTimer = 0;
        this.alienStepInterval = 0.5;
        this.alienDirection = 1;
        this.alienDropDistance = 8;
        this.alienStepSize = 8;
        this.ufo = null;
        this.ufoActive = false;
        this.ufoTimer = 0;
        this.ufoInterval = 15;
        this._lastAlienFireTime = 0;
        this._alienFireCooldown = 0.5;
        this.playerInvulnerable = false;
        this.playerInvulnerableTime = 0;
        this.alienAnimationFrame = false;

        this.cameras.main.setBackgroundColor('#000000');
        this.createStars();

        this.player = this.physics.add.sprite(400, 580, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.setScale(2);
        this.player.setDepth(10);

        this.aliens = this.physics.add.group();
        this.createAlienGrid();

        this.barriers = [];
        this.createBarriers();

        this.playerBullets = [];
        this.alienBullets = [];

        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.pauseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
        this.restartKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

        this.createUI();
        this.startWave();
    }

    createStars() {
        for (let i = 0; i < 100; i++) {
            this.add.rectangle(
                Phaser.Math.Between(0, 800),
                Phaser.Math.Between(0, 600),
                2, 2,
                Phaser.Math.Between(100, 255)
            ).setDepth(0);
        }
    }

    createAlienGrid() {
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 11; col++) {
                let alienType;
                if (row === 0) alienType = 'alien0';
                else if (row < 3) alienType = 'alien1';
                else alienType = 'alien2';

                const alien = this.aliens.create(100 + col * 50, 60 + row * 45, alienType);
                alien.setDepth(5);
                alien.alienType = row;
                alien.alive = true;
                alien.setScale(1.5);
            }
        }
    }

    createBarriers() {
        [140, 290, 440, 590].forEach(x => {
            const barrier = this.add.sprite(x, 480, 'barrier0');
            barrier.setScale(2);
            barrier.setDepth(3);
            barrier.barrierHealth = 100;
            this.barriers.push(barrier);
        });
    }

    updateBarrierTexture(barrier) {
        const health = barrier.barrierHealth;
        let texture;
        if (health >= 75) texture = 'barrier0';
        else if (health >= 50) texture = 'barrier1';
        else if (health >= 25) texture = 'barrier2';
        else if (health > 0) texture = 'barrier3';
        else texture = null;
        if (texture) {
            barrier.setTexture(texture);
        }
    }

    createUI() {
        this.scoreText = this.add.text(16, 10, 'SCORE: 0\nHIGH: 0', {
            fontSize: '20px', fontFamily: 'VT323, Courier New, monospace', fill: '#ffffff',
        }).setDepth(100);
        this.livesText = this.add.text(600, 10, 'LIVES: 3', {
            fontSize: '20px', fontFamily: 'VT323, Courier New, monospace', fill: '#ffffff',
        }).setDepth(100);
        this.levelText = this.add.text(370, 10, 'LEVEL: 1', {
            fontSize: '20px', fontFamily: 'VT323, Courier New, monospace', fill: '#ffffff',
        }).setDepth(100);

        this.messageText = this.add.text(400, 250, '', {
            fontSize: '48px', fontFamily: 'VT323, Courier New, monospace', fill: '#ffffff', align: 'center',
        }).setDepth(200).setOrigin(0.5).setVisible(false);
        this.subText = this.add.text(400, 320, '', {
            fontSize: '24px', fontFamily: 'VT323, Courier New, monospace', fill: '#00ff00',
        }).setDepth(200).setOrigin(0.5).setVisible(false);

        this.pauseOverlay = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7)
            .setDepth(150).setVisible(false);
        this.pauseText = this.add.text(400, 280, 'PAUSED', {
            fontSize: '64px', fontFamily: 'VT323, Courier New, monospace', fill: '#ffffff',
        }).setDepth(200).setOrigin(0.5).setVisible(false);
        this.pauseSubText = this.add.text(400, 360, 'Press P to resume', {
            fontSize: '24px', fontFamily: 'VT323, Courier New, monospace', fill: '#aaaaaa',
        }).setDepth(200).setOrigin(0.5).setVisible(false);

        this.createRestartButton();
    }

    createRestartButton() {
        const btnX = 400, btnY = 420, btnW = 200, btnH = 50;
        this.restartBtnBg = this.add.rectangle(btnX, btnY, btnW, btnH, 0x333333, 0.8)
            .setDepth(200).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);
        this.restartBtnBorder = this.add.rectangle(btnX, btnY, btnW, btnH, 0x00ff00, 0.5)
            .setDepth(200).setOrigin(0.5).setVisible(false);
        this.restartBtnText = this.add.text(btnX, btnY, 'RESTART', {
            fontSize: '24px', fontFamily: 'VT323, Courier New, monospace', fill: '#00ff00',
        }).setDepth(201).setOrigin(0.5).setVisible(false);
        this.restartBtnBg.on('pointerover', () => this.restartBtnBg.setFillStyle(0x444444));
        this.restartBtnBg.on('pointerout', () => this.restartBtnBg.setFillStyle(0x333333));
        this.restartBtnBg.on('pointerdown', () => this.restartGame());
    }

    showRestartButton() {
        this.restartBtnBg.setVisible(true);
        this.restartBtnBorder.setVisible(true);
        this.restartBtnText.setVisible(true);
    }
    hideRestartButton() {
        this.restartBtnBg.setVisible(false);
        this.restartBtnBorder.setVisible(false);
        this.restartBtnText.setVisible(false);
    }
    showPauseOverlay() {
        this.pauseOverlay.setVisible(true);
        this.pauseText.setVisible(true);
        this.pauseSubText.setVisible(true);
    }
    hidePauseOverlay() {
        this.pauseOverlay.setVisible(false);
        this.pauseText.setVisible(false);
        this.pauseSubText.setVisible(false);
    }

    togglePause() {
        if (this.gameOver) return;
        this.paused = !this.paused;
        if (this.paused) this.showPauseOverlay();
        else this.hidePauseOverlay();
    }

    restartGame() {
        this.scene.start('BootScene');
    }

    startWave() {
        // Clear existing aliens and barriers, then recreate them
        this.aliens.clear(true, true);
        this.barriers.forEach(barrier => {
            if (barrier && barrier.active) barrier.destroy();
        });
        this.barriers = [];
        this.createAlienGrid();
        this.createBarriers();
        this.alienDirection = 1;
        this.alienSpeed = 40 + (this.level - 1) * 10;
        this.alienStepInterval = Math.max(0.15, 0.8 - (this.level - 1) * 0.1);
        this.alienStepTimer = 0;
        this.alienFireRate = 0.015 + (this.level - 1) * 0.005;
        this.ufoActive = false;
        this.ufoTimer = 0;
        this.ufoInterval = 15;
        if (this.ufo) { this.ufo.destroy(); this.ufo = null; }
    }

    rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
        return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    }

    update(time, delta) {
        if (this.pauseKey.isDown && !this.gameOver) {
            this.pauseKey.isDown = false;
            this.togglePause();
            return;
        }
        if (this.paused) return;
        if (this.gameOver) {
            if (this.restartKey.isDown) this.restartGame();
            return;
        }

        const scaledDelta = delta / 1000;

        // Invulnerability timer
        if (this.playerInvulnerable && this.playerInvulnerableTime) {
            this.playerInvulnerableTime -= scaledDelta * 1000;
            if (this.playerInvulnerableTime <= 0) {
                this.playerInvulnerable = false;
                this.playerInvulnerableTime = 0;
            }
        }

        // Player movement
        if (this.cursors.left.isDown) this.player.setVelocityX(-this.playerSpeed);
        else if (this.cursors.right.isDown) this.player.setVelocityX(this.playerSpeed);
        else this.player.setVelocityX(0);

        // Player shooting
        this.playerFireTimer -= scaledDelta;
        if (this.playerFireTimer <= 0 && this.spaceKey.isDown) {
            if (this.playerBullets.length < 3) {
                const bullet = this.add.rectangle(
                    this.player.x, this.player.y - 14, 3, 10, 0xffffff
                );
                bullet.setDepth(11);
                bullet.isPlayerBullet = true;
                bullet.markedForDestroy = false;
                this.playerBullets.push(bullet);
                this.sounds.play('playerShoot', 0.6);
            }
            this.playerFireTimer = this.playerFireRate;
        }

        // Move player bullets
        for (let i = this.playerBullets.length - 1; i >= 0; i--) {
            const b = this.playerBullets[i];
            if (b.markedForDestroy) { this.playerBullets.splice(i, 1); continue; }
            b.y -= 400 * scaledDelta;
            if (b.y < -10) { this.playerBullets.splice(i, 1); b.destroy(); continue; }
        }

        // Move alien bullets
        for (let i = this.alienBullets.length - 1; i >= 0; i--) {
            const b = this.alienBullets[i];
            if (b.markedForDestroy) { this.alienBullets.splice(i, 1); continue; }
            b.y += (200 + this.level * 20) * scaledDelta;
            if (b.y > 610) { this.alienBullets.splice(i, 1); b.destroy(); continue; }
        }

        // Alien movement
        this.updateAliens(scaledDelta);

        // Alien shooting
        this.updateAlienShooting(scaledDelta, time);

        // Collision: player bullets vs aliens
        for (let i = this.playerBullets.length - 1; i >= 0; i--) {
            const pb = this.playerBullets[i];
            if (pb.markedForDestroy) continue;
            const pbRect = pb.getBounds();
            let hit = false;
            for (const alien of this.aliens.getChildren()) {
                if (!alien.alive || !alien.active) continue;
                const aRect = alien.getBounds();
                if (this.rectsOverlap(pbRect.x, pbRect.y, pbRect.width, pbRect.height,
                                      aRect.x, aRect.y, aRect.width, aRect.height)) {
                    let points = 10;
                    if (alien.alienType === 0) points = 30;
                    else if (alien.alienType === 1) points = 20;
                    this.score += points;
                    this.createExplosion(alien.x, alien.y);
                    alien.alive = false;
                    alien.setVisible(false);
                    alien.body.enable = false;
                    pb.destroy();
                    pb.markedForDestroy = true;
                    hit = true;
                    this.sounds.play('alienDeath', 0.5);
                    break;
                }
            }
            if (hit) continue;

            // Player bullets vs barriers
            for (const barrier of this.barriers) {
                if (!barrier || !barrier.active) continue;
                const bRect = barrier.getBounds();
                if (this.rectsOverlap(pbRect.x, pbRect.y, pbRect.width, pbRect.height,
                                      bRect.x, bRect.y, bRect.width, bRect.height)) {
                    barrier.barrierHealth -= 25;
                    this.updateBarrierTexture(barrier);
                    pb.destroy();
                    pb.markedForDestroy = true;
                    if (barrier.barrierHealth <= 0) {
                        barrier.destroy();
                    }
                    break;
                }
            }
        }

        // Collision: alien bullets vs player
        for (const ab of this.alienBullets) {
            if (ab.markedForDestroy || !ab.active) continue;
            const abRect = ab.getBounds();
            const pRect = this.player.getBounds();
            if (this.rectsOverlap(abRect.x, abRect.y, abRect.width, abRect.height,
                                  pRect.x, pRect.y, pRect.width, pRect.height)) {
                if (!this.playerInvulnerable) {
                    ab.destroy();
                    ab.markedForDestroy = true;
                    this.lives--;
                    this.sounds.play('playerDeath', 0.7);
                    this.playerInvulnerable = true;
                    this.playerInvulnerableTime = 2000;
                    this.player.alpha = 0.5;
                    this.time.delayedCall(1000, () => {
                        if (this.player && this.player.active) this.player.alpha = 1;
                    });
                    this.time.delayedCall(2000, () => {
                        this.playerInvulnerable = false;
                    });
                    if (this.lives <= 0) {
                        if (this.score > this.highScore) {
                            this.highScore = this.score;
                            localStorage.setItem('si_highScore', this.highScore);
                        }
                        this.gameOver = true;
                        this.messageText.setText('GAME OVER!\nFINAL SCORE: ' + this.score);
                        this.messageText.setColor('#ff0000');
                        this.messageText.setVisible(true);
                        this.subText.setText('Press R or click to play again');
                        this.subText.setVisible(true);
                        this.hideRestartButton();
                        this.showRestartButton();
                    } else {
                        this.time.delayedCall(1000, () => {
                            if (this.player && this.player.active) {
                                this.player.x = 400;
                                this.player.y = 580;
                            }
                        });
                    }
                } else {
                    ab.destroy();
                    ab.markedForDestroy = true;
                }
                break;
            }
        }

        // Collision: alien bullets vs barriers
        for (const ab of this.alienBullets) {
            if (ab.markedForDestroy || !ab.active) continue;
            const abRect = ab.getBounds();
            for (const barrier of this.barriers) {
                if (!barrier || !barrier.active) continue;
                const bRect = barrier.getBounds();
                if (this.rectsOverlap(abRect.x, abRect.y, abRect.width, abRect.height,
                                      bRect.x, bRect.y, bRect.width, bRect.height)) {
                    ab.destroy();
                    ab.markedForDestroy = true;
                    barrier.barrierHealth -= 15;
                    this.updateBarrierTexture(barrier);
                    if (barrier.barrierHealth <= 0) {
                        barrier.destroy();
                    }
                    break;
                }
            }
        }

        // Collision: aliens vs barriers (aliens destroy barriers they touch)
        for (const alien of this.aliens.getChildren()) {
            if (!alien.alive || !alien.active) continue;
            const aRect = alien.getBounds();
            for (const barrier of this.barriers) {
                if (!barrier.active) continue;
                const bRect = barrier.getBounds();
                if (this.rectsOverlap(aRect.x, aRect.y, aRect.width, aRect.height,
                                      bRect.x, bRect.y, bRect.width, bRect.height)) {
                    alien.alive = false;
                    alien.setVisible(false);
                    alien.body.enable = false;
                    break;
                }
            }
        }

        // Check aliens reached bottom
        for (const alien of this.aliens.getChildren()) {
            if (alien.alive && alien.y >= 560) {
                this.gameOver = true;
                this.messageText.setText('GAME OVER!\nFINAL SCORE: ' + this.score);
                this.messageText.setColor('#ff0000');
                this.messageText.setVisible(true);
                this.subText.setText('Press R or click to play again');
                this.subText.setVisible(true);
                this.hideRestartButton();
                this.showRestartButton();
                break;
            }
        }

        // UFO
        this.updateUfo(scaledDelta);

        // Win condition
        const aliveCount = this.aliens.getChildren().filter(a => a.alive && a.active).length;
        if (aliveCount === 0) {
            this.gameOver = true;
            this.level++;
            this.sounds.play('levelUp', 0.6);
            this.messageText.setText('LEVEL ' + (this.level - 1) + ' COMPLETE!\nSCORE: ' + this.score);
            this.messageText.setColor('#00ff00');
            this.messageText.setVisible(true);
            this.subText.setVisible(false);
            this.hideRestartButton();

            // Countdown display
            this.countdownText = this.add.text(400, 420, '3', {
                fontSize: '120px', fontFamily: 'VT323, Courier New, monospace', fill: '#00ff00',
            }).setDepth(300).setOrigin(0.5).setVisible(true);

            let count = 3;
            this.countdownTimer = this.time.addEvent({
                delay: 1000,
                callback: () => {
                    count--;
                    if (count > 0) {
                        this.countdownText.setText(String(count));
                    } else {
                        this.countdownText.setVisible(false);
                        this.countdownText.destroy();
                        this.countdownText = null;
                        this.countdownTimer = null;
                        this.gameOver = false;
                        this.messageText.setVisible(false);
                        this.subText.setVisible(false);
                        this.startWave();
                    }
                },
                repeat: 2,
            });
            return;
        }

        this.scoreText.setText('SCORE: ' + this.score + '\nHIGH: ' + this.highScore);
        this.livesText.setText('LIVES: ' + this.lives);
        this.levelText.setText('LEVEL: ' + this.level);
    }

    updateAliens(s) {
        const aliveCount = this.aliens.getChildren().filter(a => a.alive && a.active).length;
        if (aliveCount === 0) return;
        const speedMultiplier = Math.min(1 + (55 - aliveCount) / 55 * 8, 12);
        const stepInterval = this.alienStepInterval / (speedMultiplier * (1 + (this.level - 1) * 0.15));
        this.alienStepTimer += s;
        if (this.alienStepTimer >= stepInterval) {
            this.alienStepTimer = 0;
            const aliveAliens = this.aliens.getChildren().filter(a => a.alive && a.active);
            let shouldDrop = false;
            for (const alien of aliveAliens) {
                if ((this.alienDirection === 1 && alien.x + this.alienStepSize * this.alienDirection > 760) ||
                    (this.alienDirection === -1 && alien.x + this.alienStepSize * this.alienDirection < 40)) {
                    shouldDrop = true; break;
                }
            }
            if (shouldDrop) {
                this.alienDirection *= -1;
                aliveAliens.forEach(a => { a.y += this.alienDropDistance; });
                this.sounds.play('step', 0.3);
                aliveAliens.forEach(a => {
                    a.flipX = this.alienAnimationFrame;
                });
                this.alienAnimationFrame = !this.alienAnimationFrame;
            } else {
                const stepSize = this.alienStepSize * this.alienDirection;
                aliveAliens.forEach(a => { a.x += stepSize; });
                // Toggle animation on every horizontal step
                this.alienAnimationFrame = !this.alienAnimationFrame;
                aliveAliens.forEach(a => {
                    a.flipX = this.alienAnimationFrame;
                });
                this.sounds.play('step', 0.3);
            }
        }
    }

    updateAlienShooting(s, time) {
        const aliveAliens = this.aliens.getChildren().filter(a => a.alive && a.active);
        if (aliveAliens.length === 0) return;

        // Global cooldown between any alien fire
        if (time - this._lastAlienFireTime < this._alienFireCooldown * 1000) return;

        // Only some aliens fire each cooldown cycle
        const fireCount = Math.min(Math.max(1, 1 + Math.floor((55 - aliveAliens.length) / 15)), Math.max(1, Math.floor(aliveAliens.length / 3)));
        const shuffled = [...aliveAliens].sort(() => Math.random() - 0.5);

        for (let i = 0; i < fireCount; i++) {
            const alien = shuffled[i];
            const bullet = this.add.rectangle(alien.x, alien.y + 14, 3, 12, 0xff4444);
            bullet.setDepth(6);
            bullet.isPlayerBullet = false;
            bullet.markedForDestroy = false;
            this.alienBullets.push(bullet);
            this.sounds.play('alienShoot', 0.4);
        }

        this._lastAlienFireTime = time;
    }

    updateUfo(s) {
        if (!this.ufoActive) {
            this.ufoTimer += s;
            if (this.ufoTimer >= this.ufoInterval) {
                this.ufoTimer = 0;
                const direction = Math.random() > 0.5 ? 1 : -1;
                this.ufo = this.add.sprite(direction === 1 ? -30 : 830, 30, 'alien0');
                this.ufo.setScale(2.5);
                this.ufo.setTint(0xff00ff);
                this.ufo.setDepth(8);
                this.ufo.direction = direction;
                this.ufo.speed = 150;
                this.ufo.alive = true;
                this.ufo.points = Phaser.Math.Between(50, 150);
                this.ufoActive = true;
                this.sounds.play('ufo', 0.3);
            }
        } else if (this.ufo && this.ufo.active) {
            this.ufo.x += this.ufo.speed * this.ufo.direction * s;
            if ((this.ufo.direction === 1 && this.ufo.x > 850) || (this.ufo.direction === -1 && this.ufo.x < -50)) {
                this.ufo.destroy();
                this.ufo = null;
                this.ufoActive = false;
            }
        }

        // UFO vs player bullets (manual check)
        if (this.ufo && this.ufo.active && this.ufo.alive) {
            const ufoRect = this.ufo.getBounds();
            for (const pb of this.playerBullets) {
                if (pb.markedForDestroy || !pb.active) continue;
                const pbRect = pb.getBounds();
                if (this.rectsOverlap(pbRect.x, pbRect.y, pbRect.width, pbRect.height,
                                      ufoRect.x, ufoRect.y, ufoRect.width, ufoRect.height)) {
                    pb.destroy();
                    pb.markedForDestroy = true;
                    this.ufo.alive = false;
                    this.score += this.ufo.points;
                    this.createExplosion(this.ufo.x, this.ufo.y);
                    this.ufo.destroy();
                    this.ufo = null;
                    this.ufoActive = false;
                    this.sounds.play('alienDeath', 0.5);
                    break;
                }
            }
        }
    }

    createExplosion(x, y) {
        const explosion = this.add.sprite(x, y, 'explosion').setScale(2);
        explosion.setAlpha(1);
        this.tweens.add({
            targets: explosion, alpha: 0, scale: 4, duration: 300,
            onComplete: () => { if (explosion && explosion.active) explosion.destroy(); },
        });
    }
}

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false },
    },
    scene: [BootScene, StartScene, GameScene],
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
};

const game = new Phaser.Game(config);
