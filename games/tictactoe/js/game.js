class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.board = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        this.currentPlayer = 'X';
        this.gameOver = false;
        this.settingsPanelOpen = false;
        this.moveHistory = [];
        this.symbolByCell = new Map();
    }

    create() {
        this.cellPositions = [];
        this.cameras.main.setBackgroundColor(Settings.colors.background);

        const { centerX, centerY } = this.cameras.main;
        this.boardOffsetY = -40;

        UI.createGrid(this);
        UI.createStatusText(this);
        UI.createScoreboard(this);
        UI.createRestartButton(this);
        UI.createSettingsButton(this);
        UI.createSettingsPanel(this);

        this.cameras.main.setBackgroundColor(Settings.colors.background);

        // Ensure sound button reflects loaded settings
        if (this.soundBtnText) {
            this.soundBtnText.setText(Settings.soundEnabled ? '🔊' : '🔇');
        }
        if (this.soundBtnBg) {
            this.soundBtnBg.setFillStyle(Settings.soundEnabled ? 0x4a4a8a : 0x8b2020);
        }
    }

    makeMove(row, col) {
        if (this.gameOver || this.board[row][col] !== 0 || this.currentPlayer !== 'X' || this.settingsPanelOpen) return;

        Audio.init();
        Audio.play('click');
        this.moveHistory.push({ r: row, c: col, player: 'X' });
        this.board[row][col] = 1;
        const pos = this.getCellPosition(row, col);
        const symbol = Effects.placeSymbol(this, pos.x, pos.y, 'X');
        this.symbolByCell.set(`${row},${col}`, symbol);
        Audio.play('move');

        if (Settings.rollingWindow && this.moveHistory.length > Settings.windowSize) {
            const oldest = this.moveHistory.shift();
            this.board[oldest.r][oldest.c] = 0;
            this.removeSymbol(oldest.r, oldest.c);
        }

        if (this.checkWin()) {
            this.handleWin(1);
            return;
        }

        if (this.board.every(row => row.every(cell => cell !== 0))) {
            this.handleDraw();
            return;
        }

        this.currentPlayer = 'O';
        this.statusText.setText("Computer thinking...");
        AI.move(this);
    }

    computerPlace(row, col) {
        if (this.gameOver) return;

        this.board[row][col] = -1;
        const pos = this.getCellPosition(row, col);
        Effects.placeSymbol(this, pos.x, pos.y, 'O');

        if (this.checkWin()) {
            this.handleWin(-1);
            return;
        }

        if (this.board.every(row => row.every(cell => cell !== 0))) {
            this.handleDraw();
            return;
        }

        this.currentPlayer = 'X';
        this.statusText.setText("Your turn (X)");
    }

    handleWin(player) {
        this.gameOver = true;
        const winCells = this.getWinCells();

        if (player === 1) {
            Effects.celebrateWin(this);
            this.statusText.setText("You win! 🎉");
            this.statusText.setStyle({ fill: '#ffe66d' });
            Effects.blinkText(this, this.statusText);
            Audio.play('win');
            const score = Settings.loadScore();
            score.wins++;
            Settings.saveScore(score);
        } else {
            Effects.screenShake(this);
            this.statusText.setText("Computer wins!");
            this.statusText.setStyle({ fill: '#ff6b6b' });
            Effects.blinkText(this, this.statusText);
            Audio.play('lose');
            const score = Settings.loadScore();
            score.losses++;
            Settings.saveScore(score);
        }

        UI.updateScoreboard(this);
        UI.showRestartButton(this);
    }

    handleDraw() {
        this.gameOver = true;
        this.statusText.setText("It's a draw!");
        this.statusText.setStyle({ fill: '#e0e0e0' });
        Effects.blinkText(this, this.statusText);
        Audio.play('draw');
        const score = Settings.loadScore();
        score.draws++;
        Settings.saveScore(score);
        UI.updateScoreboard(this);
        UI.showRestartButton(this);
    }

    restart() {
        this.board = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        this.currentPlayer = 'X';
        this.gameOver = false;

        // Remove symbols
        this.children.list.forEach(child => {
            if (child instanceof Phaser.GameObjects.Text && (child.text === 'X' || child.text === 'O')) {
                child.destroy();
            }
        });

        // Remove win lines and particles
        this.children.list.forEach(child => {
            if (child.type === 'Graphics' || child.type === 'BitmapData') {
                child.destroy();
            }
        });

        this.statusText.setText("Your turn (X)");
        this.statusText.setStyle({ fill: '#' + Settings.colors.text.toString(16).padStart(6, '0') });
        this.tweens.killTweensOf(this.statusText);
        this.statusText.setAlpha(1);
        UI.createGrid(this);
        this.restartBtnBg.setVisible(false).setAlpha(1);
        this.restartBtnText.setVisible(false).setAlpha(1);
        this.moveHistory = [];
        this.symbolByCell.clear();
        if (this.ghostPreview) {
            this.ghostPreview.forEach(row => row.forEach(cell => { if (cell) cell.destroy(); }));
            this.ghostPreview = null;
        }
    }

    removeSymbol(row, col) {
        const key = `${row},${col}`;
        const symbol = this.symbolByCell.get(key);
        if (!symbol || !symbol.active) {
            this.symbolByCell.delete(key);
            return;
        }
        this.symbolByCell.delete(key);
        this.tweens.add({
            targets: symbol,
            alpha: 0,
            scaleX: { from: 1, to: 0 },
            scaleY: { from: 1, to: 0 },
            duration: 200,
            ease: 'Power2',
            onComplete: () => symbol.destroy()
        });
    }

    toggleSettingsPanel() {
        this.settingsPanelOpen = !this.settingsPanelOpen;
        if (this.settingsPanelOpen) {
            UI.updateDifficultyButtons(this);
        }
        UI.animatePanel(this, this.settingsPanelOpen);
    }

    resetScore() {
        resetScore();
        UI.updateScoreboard(this);
        this.toggleSettingsPanel();
    }

    getCellPosition(row, col) {
        const { centerX, centerY } = this.cameras.main;
        const { cellSize, gap } = Settings;
        const offsetY = this.boardOffsetY || 0;
        return {
            x: centerX - cellSize * 1.5 + col * (cellSize + gap) + cellSize / 2,
            y: centerY - cellSize * 1.5 + row * (cellSize + gap) + cellSize / 2 + offsetY
        };
    }

    checkWin() {
        const lines = [
            [[0,0],[0,1],[0,2]], [[1,0],[1,1],[1,2]], [[2,0],[2,1],[2,2]],
            [[0,0],[1,0],[2,0]], [[0,1],[1,1],[2,1]], [[0,2],[1,2],[2,2]],
            [[0,0],[1,1],[2,2]], [[0,2],[1,1],[2,0]]
        ];

        for (const line of lines) {
            const [a, b, c] = line;
            if (this.board[a[0]][a[1]] !== 0 &&
                this.board[a[0]][a[1]] === this.board[b[0]][b[1]] &&
                this.board[a[0]][a[1]] === this.board[c[0]][c[1]]) {
                this._winLine = line;
                return true;
            }
        }
        return false;
    }

    checkWinFor(player) {
        const lines = [
            [[0,0],[0,1],[0,2]], [[1,0],[1,1],[1,2]], [[2,0],[2,1],[2,2]],
            [[0,0],[1,0],[2,0]], [[0,1],[1,1],[2,1]], [[0,2],[1,2],[2,2]],
            [[0,0],[1,1],[2,2]], [[0,2],[1,1],[2,0]]
        ];
        for (const line of lines) {
            const [a, b, c] = line;
            if (this.board[a[0]][a[1]] === player &&
                this.board[a[0]][a[1]] === this.board[b[0]][b[1]] &&
                this.board[a[0]][a[1]] === this.board[c[0]][c[1]]) {
                return true;
            }
        }
        return false;
    }

    checkDrawFor() {
        return this.board.every(row => row.every(cell => cell !== 0));
    }

    getWinCells() {
        if (!this._winLine) return null;
        return this._winLine.map(([r, c]) => ({ r, c }));
    }
}

window.__PHASER_CONFIG__ = {
    type: Phaser.AUTO,
    width: 600,
    height: 700,
    backgroundColor: Settings.colors.background,
    scene: GameScene,
    parent: document.body,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};
