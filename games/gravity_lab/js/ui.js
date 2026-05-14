const UI = {
    createGrid(scene, level) {
        const gs = level.gridSize;
        const cs = Settings.cellSize;
        const pad = Settings.boardPadding;
        const boardW = gs * cs + pad * 2;
        const boardH = gs * cs + pad * 2;
        const boardX = scene.cameras.main.width / 2;
        const boardY = scene.cameras.main.height / 2 - 40;

        const fillX = boardX - boardW / 2;
        const fillY = boardY - boardH / 2;

        const boardFill = scene.add.graphics().setDepth(1);
        boardFill.fillStyle(0x1a1a4a, 1);
        boardFill.fillRoundedRect(fillX, fillY, boardW, boardH, 8);
        boardFill.lineStyle(3, Settings.colors.gridLine, 1);
        boardFill.strokeRoundedRect(fillX, fillY, boardW, boardH, 8);
        boardFill.closePath();

        const left = boardX - pad - (gs * cs / 2);
        const right = boardX + pad + (gs * cs / 2);
        const top = boardY - pad - (gs * cs / 2);
        const bottom = boardY + pad + (gs * cs / 2);

        const gridLines = scene.add.graphics().setDepth(2);
        gridLines.lineStyle(5, 0x99aacc, 1);
        for (let i = 1; i < gs; i++) {
            const lineX = left + i * cs;
            gridLines.moveTo(lineX, top);
            gridLines.lineTo(lineX, bottom);
        }
        for (let i = 1; i < gs; i++) {
            const lineY = top + i * cs;
            gridLines.moveTo(left, lineY);
            gridLines.lineTo(right, lineY);
        }
        gridLines.closePath();

        this.drawObstacles(scene, level);
        this.drawTarget(scene, level);
        this.drawBall(scene, level);

        return { boardX, boardY, boardW, boardH, pad, cs };
    },

    drawObstacles(scene, level) {
        const gs = level.gridSize;
        for (const obs of level.obstacles) {
            const px = (scene.cameras.main.width / 2) + (obs.x * Settings.cellSize) - (gs * Settings.cellSize / 2);
            const py = (scene.cameras.main.height / 2 - 40) + (obs.y * Settings.cellSize) - (gs * Settings.cellSize / 2);
            const g = scene.add.graphics().setDepth(3);
            g.fillStyle(0x333355, 1);
            g.fillRect(px, py, Settings.cellSize - 2, Settings.cellSize - 2);
            g.lineStyle(1, 0x555577, 1);
            g.strokeRect(px, py, Settings.cellSize - 2, Settings.cellSize - 2);
        }
    },

    drawTarget(scene, level) {
        const gs = level.gridSize;
        const px = (scene.cameras.main.width / 2) + (level.target.x * Settings.cellSize) - (gs * Settings.cellSize / 2);
        const py = (scene.cameras.main.height / 2 - 40) + (level.target.y * Settings.cellSize) - (gs * Settings.cellSize / 2);
        const cx = px + Settings.cellSize / 2;
        const cy = py + Settings.cellSize / 2;

        const pulse = scene.add.circle(cx, cy, 18, Settings.colors.target).setAlpha(0.3).setDepth(3);
        scene.tweens.add({
            targets: pulse,
            alpha: 0.1,
            duration: 1000,
            yoyo: true,
            repeat: -1
        });

        scene.add.circle(cx, cy, 10, Settings.colors.target).setDepth(4);
        scene.add.circle(cx, cy, 5, 0xffffff).setDepth(5);
    },

    drawBall(scene, level, offsetX = 0, offsetY = 0) {
        const gs = level.gridSize;
        const px = (scene.cameras.main.width / 2) + (level.ballStart.x * Settings.cellSize) - (gs * Settings.cellSize / 2) + offsetX;
        const py = (scene.cameras.main.height / 2 - 40) + (level.ballStart.y * Settings.cellSize) - (gs * Settings.cellSize / 2) + offsetY;
        const cx = px + Settings.cellSize / 2;
        const cy = py + Settings.cellSize / 2;

        const glow = scene.add.circle(cx, cy, Settings.ballRadius + 6, Settings.colors.ballGlow).setAlpha(0.4).setDepth(6);
        scene.add.circle(cx, cy, Settings.ballRadius, Settings.colors.ball).setDepth(7);
        scene.add.circle(cx - 3, cy - 3, 4, 0xffffff).setAlpha(0.6).setDepth(8);

        return { cx, cy, glow };
    },

    createNodeButton(scene, x, y, type, label, color, width = 80, height = 50) {
        const bg = scene.add.rectangle(x, y, width, height, color).setAlpha(0.6).setDepth(10);
        bg.setStrokeStyle(1, 0x4a4a8a, 0.5);
        bg.setInteractive({ useHandCursor: true });

        const text = scene.add.text(x, y, label, {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#e0e0e0'
        }).setOrigin(0.5).setDepth(11);

        bg.on('pointerover', () => {
            bg.setAlpha(0.9);
            Audio.play('hover');
        });
        bg.on('pointerout', () => {
            bg.setAlpha(0.6);
        });

        return { bg, text, type };
    },

    createButton(scene, x, y, label, color, width = 120, height = 40, onClick) {
        const bg = scene.add.rectangle(x, y, width, height, color).setAlpha(0.7).setDepth(10);
        bg.setInteractive({ useHandCursor: true });

        const text = scene.add.text(x, y, label, {
            fontSize: '18px',
            fontFamily: 'monospace',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(11);

        bg.on('pointerover', () => {
            bg.setAlpha(1);
            Audio.play('hover');
        });
        bg.on('pointerout', () => {
            bg.setAlpha(0.7);
        });
        bg.on('pointerdown', () => {
            Audio.play('click');
            onClick();
        });

        return { bg, text };
    },

    createScoreDisplay(scene, x, y, level, points) {
        const movesLeft = level.maxMoves - Settings.movesUsed;
        const text = scene.add.text(x, y, `Level ${level.id}  |  Moves: ${movesLeft}/${level.maxMoves}  |  RP: ${Settings.researchPoints}`, {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: Settings.colors.text
        }).setDepth(10);
        return text;
    },

    createTutorial(scene, level) {
        if (!level.tutorial) return null;
        const w = 500;
        const h = 80;
        const x = scene.cameras.main.width / 2;
        const y = scene.cameras.main.height / 2 - level.gridSize * Settings.cellSize / 2 - 30;

        const bg = scene.add.rectangle(x, y, w, h, 0x1a1a3e).setAlpha(0.8).setDepth(10);
        const border = scene.add.graphics().setDepth(10);
        border.lineStyle(1, 0x4a4a8a, 0.5);
        border.strokeRect(x - w / 2, y - h / 2, w, h);

        const text = scene.add.text(x, y, level.tutorial, {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: Settings.colors.textDim,
            align: 'center',
            wordWrap: { width: w - 20 }
        }).setOrigin(0.5).setDepth(11);

        return { bg, text };
    },

    createHintDisplay(scene, level, hint) {
        const w = 450;
        const h = 60;
        const x = scene.cameras.main.width / 2;
        const y = scene.cameras.main.height / 2 + level.gridSize * Settings.cellSize / 2 + 50;

        const bg = scene.add.rectangle(x, y, w, h, 0x1a1a3e).setAlpha(0.8).setDepth(10);
        const border = scene.add.graphics().setDepth(10);
        border.lineStyle(1, 0x4a4a8a, 0.5);
        border.strokeRect(x - w / 2, y - h / 2, w, h);

        const text = scene.add.text(x, y, 'Hint: ' + hint, {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#ffe66d',
            align: 'center',
            wordWrap: { width: w - 20 }
        }).setOrigin(0.5).setDepth(11);

        return { bg, text };
    },

    createSoundToggle(scene) {
        const x = scene.cameras.main.width - 30;
        const y = 30;
        const icon = Settings.soundEnabled ? '🔊' : '🔇';

        const bg = scene.add.rectangle(x, y, 40, 40, 0x1a1a3e, 0.6).setDepth(20);
        bg.setInteractive({ useHandCursor: true });

        const text = scene.add.text(x, y, icon, {
            fontSize: '20px'
        }).setOrigin(0.5).setDepth(21);

        bg.on('pointerover', () => bg.setAlpha(0.9));
        bg.on('pointerout', () => bg.setAlpha(0.6));
        bg.on('pointerdown', () => {
            Audio.play('click');
            Settings.soundEnabled = !Settings.soundEnabled;
            saveSettings();
            const newIcon = Settings.soundEnabled ? '🔊' : '🔇';
            text.setText(newIcon);
        });

        return { bg, text };
    },

    createLevelCompleteOverlay(scene, level, points) {
        const overlay = scene.add.rectangle(
            scene.cameras.main.width / 2,
            scene.cameras.main.height / 2,
            scene.cameras.main.width,
            scene.cameras.main.height,
            0x000000
        ).setAlpha(0.6).setDepth(50);

        const bg = scene.add.graphics().setDepth(51);
        const w = 350;
        const h = 250;
        const x = (scene.cameras.main.width - w) / 2;
        const y = (scene.cameras.main.height - h) / 2;
        bg.fillStyle(0x1a1a3e, 1);
        bg.fillRoundedRect(x, y, w, h, 16);
        bg.lineStyle(2, 0x4ecdc4, 1);
        bg.strokeRoundedRect(x, y, w, h, 16);

        scene.add.text(w / 2, y + 40, 'Level Complete!', {
            fontSize: '32px',
            fontFamily: 'monospace',
            color: '#4ecdc4'
        }).setOrigin(0.5).setDepth(52);

        scene.add.text(w / 2, y + 90, `+${points} Research Points`, {
            fontSize: '22px',
            fontFamily: 'monospace',
            color: '#ffe66d'
        }).setOrigin(0.5).setDepth(52);

        const nextBtn = scene.add.text(w / 2, y + 180, 'Next Level', {
            fontSize: '20px',
            fontFamily: 'monospace',
            color: '#ffffff',
            backgroundColor: '#4ecdc4',
            padding: { x: 24, y: 10 }
        }).setOrigin(0.5).setDepth(52);
        nextBtn.setInteractive({ useHandCursor: true });

        let hovered = false;
        nextBtn.on('pointerover', () => {
            nextBtn.setStyle({ color: '#0f0f23' });
            Audio.play('hover');
        });
        nextBtn.on('pointerout', () => {
            nextBtn.setStyle({ color: '#ffffff' });
        });
        nextBtn.on('pointerdown', () => {
            Audio.play('click');
            overlay.destroy();
            bg.destroy();
            nextBtn.destroy();
            scene.input.enabled = true;
            if (scene.onLevelComplete) scene.onLevelComplete(points);
        });

        scene.input.enabled = false;
    },

    createFailOverlay(scene) {
        const overlay = scene.add.rectangle(
            scene.cameras.main.width / 2,
            scene.cameras.main.height / 2,
            scene.cameras.main.width,
            scene.cameras.main.height,
            0x000000
        ).setAlpha(0.6).setDepth(50);

        const bg = scene.add.graphics().setDepth(51);
        const w = 350;
        const h = 200;
        const x = (scene.cameras.main.width - w) / 2;
        const y = (scene.cameras.main.height - h) / 2;
        bg.fillStyle(0x1a1a3e, 1);
        bg.fillRoundedRect(x, y, w, h, 16);
        bg.lineStyle(2, 0xff6b6b, 1);
        bg.strokeRoundedRect(x, y, w, h, 16);

        scene.add.text(w / 2, y + 50, 'Ball Lost!', {
            fontSize: '28px',
            fontFamily: 'monospace',
            color: '#ff6b6b'
        }).setOrigin(0.5).setDepth(52);

        const retryBtn = scene.add.text(w / 2, y + 130, 'Retry', {
            fontSize: '20px',
            fontFamily: 'monospace',
            color: '#ffffff',
            backgroundColor: '#ff6b6b',
            padding: { x: 24, y: 10 }
        }).setOrigin(0.5).setDepth(52);
        retryBtn.setInteractive({ useHandCursor: true });

        retryBtn.on('pointerover', () => {
            retryBtn.setStyle({ color: '#0f0f23' });
            Audio.play('hover');
        });
        retryBtn.on('pointerout', () => {
            retryBtn.setStyle({ color: '#ffffff' });
        });
        retryBtn.on('pointerdown', () => {
            Audio.play('click');
            overlay.destroy();
            bg.destroy();
            retryBtn.destroy();
            scene.input.enabled = true;
            if (scene.onFail) scene.onFail();
        });

        scene.input.enabled = false;
    }
};
