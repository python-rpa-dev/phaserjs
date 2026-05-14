const GameScene = new Phaser.Scene('GameScene');

GameScene.create = function () {
    Audio.init();
    const level = Levels.get(Settings.currentLevel);
    if (!level) {
        Settings.currentLevel = 1;
        this.loadLevel();
        return;
    }

    this.level = level;
    this.placedNodes = [];
    this.selectedNodeType = null;
    this.isSimulating = false;
    this.hintVisible = false;
    this.unlockedTierId = null;
    this.idleTimer = 0;

    this.gridInfo = UI.createGrid(this, level);
    this.ballRef = UI.drawBall(this, level);

    this.scoreText = UI.createScoreDisplay(this, this.cameras.main.width / 2, 20, level, Settings.researchPoints);

    this.tutorialRef = UI.createTutorial(this, level);

    this.soundBtn = UI.createSoundToggle(this);

    this.createNodeButtons();
    this.createActionButtons();

    this.input.on('pointerdown', this.onPointerDown, this);

    this.createOnScreenTutorial();

    this.time.delayedCall(8000, () => {
        if (!this.isSimulating && !this.selectedNodeType && this.placedNodes.length === 0) {
            this.showIdleHint();
        }
    });
};

GameScene.loadLevel = function () {
    this.scene.restart();
};

GameScene.createOnScreenTutorial = function () {
    const level = this.level;
    const boardX = this.cameras.main.width / 2;
    const boardY = this.cameras.main.height / 2 - 40;
    const gridTop = boardY - (level.gridSize * Settings.cellSize / 2) - Settings.boardPadding;

    const box = this.add.rectangle(boardX, gridTop - 60, 520, 50, 0x1a1a3e, 0.9).setDepth(15);
    const border = this.add.graphics().setDepth(15);
    border.lineStyle(1, 0x4ecdc4, 0.5);
    border.strokeRect(boardX - 260, gridTop - 85, 520, 50);

    const instructions = [
        '1. Click a node icon below to select it',
        '2. Click a grid cell to place it',
        '3. Press Run to simulate'
    ];

    const text = this.add.text(boardX, gridTop - 60, instructions.join('  •  '), {
        fontSize: '13px',
        fontFamily: 'monospace',
        color: '#4ecdc4',
        align: 'center'
    }).setOrigin(0.5).setDepth(16);

    this.tutorialBox = box;
    this.tutorialText = text;

    this.tweens.add({
        targets: [box, text],
        alpha: 0,
        duration: 3000,
        delay: 5000,
        onComplete: () => {
            box.destroy();
            text.destroy();
        }
    });
};

GameScene.showIdleHint = function () {
    const level = this.level;
    const boardX = this.cameras.main.width / 2;
    const gridBottom = this.cameras.main.height / 2 - 40 + (level.gridSize * Settings.cellSize / 2) + Settings.boardPadding;

    const box = this.add.rectangle(boardX, gridBottom + 30, 400, 40, 0x1a1a3e, 0.85).setDepth(15);
    const border = this.add.graphics().setDepth(15);
    border.lineStyle(1, 0xffa500, 0.5);
    border.strokeRect(boardX - 200, gridBottom + 10, 400, 40);

    const text = this.add.text(boardX, gridBottom + 30, 'Click a red ▲ node below, then click a grid cell to place it!', {
        fontSize: '14px',
        fontFamily: 'monospace',
        color: '#ffa500'
    }).setOrigin(0.5).setDepth(16);

    this.idleHintBox = box;
    this.idleHintText = text;

    this.time.delayedCall(6000, () => {
        this.tweens.add({
            targets: [box, text],
            alpha: 0,
            duration: 500,
            onComplete: () => {
                box.destroy();
                text.destroy();
            }
        });
    });
};

GameScene.createNodeButtons = function () {
    this.nodeButtons = [];
    const availableNodes = getAvailableNodes();
    const startX = (this.cameras.main.width - (availableNodes.length * 90)) / 2;
    const y = this.cameras.main.height - 50;

    const nodeColors = {
        attractor: 0xff6b6b,
        repeller: 0x6b6bff,
        mirror: 0x6bff6b,
        wall: 0x888888,
        splitter: 0xff6bff,
        delay: 0xffa500,
        portal: 0x00ffff,
        infinite: 0xffd700
    };

    const nodeLabels = {
        attractor: '▲',
        repeller: '▼',
        mirror: '◆',
        wall: '■',
        splitter: '⬡',
        delay: '◷',
        portal: '◎',
        infinite: '★'
    };

    availableNodes.forEach((nodeType, i) => {
        const x = startX + i * 90;
        const color = nodeColors[nodeType] || 0x4a4a8a;
        const label = nodeLabels[nodeType] || '?';
        const btn = UI.createNodeButton(this, x, y, nodeType, label, color, 80, 50);
        this.nodeButtons.push(btn);

        btn.bg.on('pointerdown', () => {
            if (this.isSimulating) return;
            Audio.play('click');
            this.selectedNodeType = this.selectedNodeType === nodeType ? null : nodeType;
            this.updateNodeButtonStates();
        });

        if (i === 0 && availableNodes.length <= 2) {
            this.selectedNodeType = nodeType;
            btn.bg.setAlpha(1);
        }
    });
};

GameScene.updateNodeButtonStates = function () {
    this.nodeButtons.forEach(btn => {
        const isSelected = this.selectedNodeType === btn.type;
        const nodeColor = {
            attractor: 0xff6b6b,
            repeller: 0x6b6bff,
            mirror: 0x6bff6b,
            wall: 0x888888,
            splitter: 0xff6bff,
            delay: 0xffa500,
            portal: 0x00ffff,
            infinite: 0xffd700
        }[btn.type] || 0x4a4a8a;

        btn.bg.setAlpha(isSelected ? 1 : 0.6);
        if (isSelected) {
            btn.bg.setFillStyle(nodeColor, 0.8);
        } else {
            btn.bg.setFillStyle(nodeColor, 0.5);
        }

        if (btn.border) btn.border.destroy();
        btn.border = this.add.graphics().setDepth(11);
        btn.border.lineStyle(2, isSelected ? 0xffffff : 0x4a4a8a, isSelected ? 1 : 0.5);
        btn.border.strokeRect(btn.bg.x - 40, btn.bg.y - 25, 80, 50);
    });
};

GameScene.createActionButtons = function () {
    const centerX = this.cameras.main.width / 2;
    const btnY = this.cameras.main.height - 120;

    this.runBtn = UI.createButton(this, centerX - 140, btnY, '▶ Run', 0x4ecdc4, 100, 40, () => {
        if (this.isSimulating) return;
        this.runSimulation();
    });

    this.resetBtn = UI.createButton(this, centerX, btnY, '↺ Reset', 0x888888, 100, 40, () => {
        this.resetLevel();
    });

    this.hintBtn = UI.createButton(this, centerX + 140, btnY, '? Hint', 0xffa500, 100, 40, () => {
        this.showHint();
    });

    this.techBtn = UI.createButton(this, this.cameras.main.width - 100, this.cameras.main.height - 50, '⚙', 0x4a4a8a, 50, 40, () => {
        TechTree.showUpgradePanel(this);
    });
};

GameScene.onPointerDown = function (pointer) {
    if (this.isSimulating) return;

    const level = this.level;
    const boardX = this.cameras.main.width / 2 - (level.gridSize * Settings.cellSize / 2) - Settings.boardPadding;
    const boardY = this.cameras.main.height / 2 - 40 - (level.gridSize * Settings.cellSize / 2) - Settings.boardPadding;

    const gridX = Math.floor((pointer.x - boardX) / Settings.cellSize);
    const gridY = Math.floor((pointer.y - boardY) / Settings.cellSize);

    if (gridX < 0 || gridX >= level.gridSize || gridY < 0 || gridY >= level.gridSize) return;

    if (level.obstacles.find(o => o.x === gridX && o.y === gridY)) return;
    if (gridX === level.ballStart.x && gridY === level.ballStart.y) return;
    if (gridX === level.target.x && gridY === level.target.y) return;

    const existingIdx = this.placedNodes.findIndex(n => n.x === gridX && n.y === gridY);

    if (existingIdx >= 0) {
        this.placedNodes.splice(existingIdx, 1);
        Audio.play('remove');
        this.redrawNodes();
        return;
    }

    if (!this.selectedNodeType) return;

    const granted = level.grantedNodes;
    const placed = {};
    for (const n of this.placedNodes) {
        placed[n.type] = (placed[n.type] || 0) + 1;
    }
    if ((placed[this.selectedNodeType] || 0) >= granted[this.selectedNodeType]) return;

    this.placedNodes.push({ type: this.selectedNodeType, x: gridX, y: gridY });
    Settings.movesUsed++;
    Audio.play('place');
    this.redrawNodes();
    this.scoreText.setText(`Level ${level.id}  |  Moves: ${level.maxMoves - Settings.movesUsed}/${level.maxMoves}  |  RP: ${Settings.researchPoints}`);
};

GameScene.redrawNodes = function () {
    const level = this.level;
    const boardX = this.cameras.main.width / 2 - (level.gridSize * Settings.cellSize / 2) - Settings.boardPadding;
    const boardY = this.cameras.main.height / 2 - 40 - (level.gridSize * Settings.cellSize / 2) - Settings.boardPadding;

    for (const node of this.placedNodes) {
        const px = boardX + node.x * Settings.cellSize + 4;
        const py = boardY + node.y * Settings.cellSize + 4;
        const size = Settings.cellSize - 8;

        const nodeColors = {
            attractor: 0xff6b6b,
            repeller: 0x6b6bff,
            mirror: 0x6bff6b,
            wall: 0x888888,
            splitter: 0xff6bff,
            delay: 0xffa500,
            portal: 0x00ffff,
            infinite: 0xffd700
        };

        const g = this.add.graphics().setDepth(4);
        g.fillStyle(nodeColors[node.type] || 0x4a4a8a, 0.5);
        g.fillRoundedRect(px, py, size, size, 8);
        g.lineStyle(1, nodeColors[node.type] || 0x4a4a8a, 0.8);
        g.strokeRoundedRect(px, py, size, size, 8);

        const labels = {
            attractor: '▲',
            repeller: '▼',
            mirror: '◆',
            wall: '■',
            splitter: '⬡',
            delay: '◷',
            portal: '◎',
            infinite: '★'
        };

        this.add.text(px + size / 2, py + size / 2, labels[node.type] || '?', {
            fontSize: '24px',
            fontFamily: 'monospace',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(5);
    }
};

GameScene.runSimulation = function () {
    if (this.placedNodes.length === 0) return;
    this.isSimulating = true;
    this.input.enabled = false;
    Audio.play('run');

    const result = GravitySim.simulate(this.level, this.placedNodes);
    const path = result.path;

    if (!path || path.length === 0) {
        this.isSimulating = false;
        this.input.enabled = true;
        return;
    }

    let step = 0;
    const speed = 80 / Settings.simulationSpeed;

    const level = this.level;
    const boardX = this.cameras.main.width / 2 - (level.gridSize * Settings.cellSize / 2) - Settings.boardPadding;
    const boardY = this.cameras.main.height / 2 - 40 - (level.gridSize * Settings.cellSize / 2) - Settings.boardPadding;
    const startX = boardX + path[0].x * Settings.cellSize + Settings.cellSize / 2;
    const startY = boardY + path[0].y * Settings.cellSize + Settings.cellSize / 2;

    const ball = this.add.circle(startX, startY, Settings.ballRadius, Settings.colors.ball).setDepth(10);
    const trail = this.add.graphics().setDepth(9);
    trail.lineStyle(2, 0x4ecdc480, 0.5);
    trail.moveTo(startX, startY);

    const moveNext = () => {
        if (step >= path.length) {
            this.endSimulation(result, ball, trail);
            return;
        }

        const pos = path[step];
        const px = boardX + pos.x * Settings.cellSize + Settings.cellSize / 2;
        const py = boardY + pos.y * Settings.cellSize + Settings.cellSize / 2;

        ball.x = px;
        ball.y = py;
        trail.lineTo(px, py);

        step++;
        this.time.delayedCall(speed, moveNext);
    };

    this.time.delayedCall(speed, moveNext);
};

GameScene.endSimulation = function (result, ball, trail) {
    this.isSimulating = false;

    if (result.result === 'success') {
        Audio.play('complete');
        const reward = calcLevelReward(Settings.movesUsed, this.level.maxMoves);
        Settings.researchPoints += reward;
        Settings.totalPoints += reward;
        saveSettings();

        this.time.delayedCall(500, () => {
            UI.createLevelCompleteOverlay(this, this.level, reward);
        });
    } else {
        Audio.play('fail');
        this.time.delayedCall(500, () => {
            UI.createFailOverlay(this);
        });
    }

    ball.destroy();
    trail.destroy();
};

GameScene.resetLevel = function () {
    Settings.movesUsed = 0;
    Settings.hintsUsed = 0;
    this.placedNodes = [];
    this.selectedNodeType = null;
    this.updateNodeButtonStates();

    const level = this.level;
    this.ballRef = UI.drawBall(this, level);

    this.scoreText.setText(`Level ${level.id}  |  Moves: ${level.maxMoves}/0  |  RP: ${Settings.researchPoints}`);

    if (this.hintVisible) {
        if (this.hintText) this.hintText.destroy();
        if (this.hintBg) this.hintBg.destroy();
        this.hintVisible = false;
    }
};

GameScene.showHint = function () {
    if (this.hintVisible) return;
    const level = this.level;
    Settings.hintsUsed++;
    Audio.play('hint');

    const hint = level.hint;
    this.hintBg = UI.createHintDisplay(this, level, hint);
    this.hintText = this.hintBg.text;
    this.hintVisible = true;

    this.time.delayedCall(5000, () => {
        if (this.hintBg) {
            this.tweens.add({
                targets: [this.hintBg.bg, this.hintText],
                alpha: 0,
                duration: 500,
                onComplete: () => {
                    if (this.hintBg) this.hintBg.bg.destroy();
                    if (this.hintText) this.hintText.destroy();
                    this.hintVisible = false;
                    this.hintBg = null;
                    this.hintText = null;
                }
            });
        }
    });
};

GameScene.onLevelComplete = function (points) {
    Settings.currentLevel++;
    saveSettings();

    const nextLevel = Levels.get(Settings.currentLevel);
    if (!nextLevel) {
        const overlay = this.add.rectangle(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            this.cameras.main.width,
            this.cameras.main.height,
            0x000000
        ).setAlpha(0.8).setDepth(60);

        const text = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'All levels complete!\nTotal RP: ' + Settings.totalPoints, {
            fontSize: '28px',
            fontFamily: 'monospace',
            color: '#ffe66d',
            align: 'center'
        }).setOrigin(0.5).setDepth(61);

        const restartBtn = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 80, 'Play Again', {
            fontSize: '20px',
            fontFamily: 'monospace',
            color: '#ffffff',
            backgroundColor: '#4ecdc4',
            padding: { x: 24, y: 10 }
        }).setOrigin(0.5).setDepth(62);
        restartBtn.setInteractive({ useHandCursor: true });
        restartBtn.on('pointerdown', () => {
            Settings.currentLevel = 1;
            Settings.researchPoints = 0;
            Settings.unlockedTiers = [1];
            Settings.unlockedNodes = ['attractor', 'repeller'];
            saveSettings();
            overlay.destroy();
            text.destroy();
            restartBtn.destroy();
            this.loadLevel();
        });
        return;
    }

    TechTree.checkUnlocks(this);
    this.loadLevel();
};

GameScene.onFail = function () {
    this.resetLevel();
};

GameScene.loadLevel = GameScene.loadLevel;

const gameConfig = {
    type: Phaser.AUTO,
    width: 800,
    height: 700,
    backgroundColor: Settings.colors.background,
    scene: [GameScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

window.__PHASER_CONFIG__ = gameConfig;
