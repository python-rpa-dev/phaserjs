const AI = {
    move(scene) {
        if (scene.gameOver) return;

        let move;
        const roll = Math.random();

        if (Settings.difficulty === 'easy') {
            move = this.getRandomMove(scene);
        } else if (Settings.difficulty === 'medium') {
            move = roll < 0.5 ? this.getOptimalMove(scene) : this.getRandomMove(scene);
        } else {
            move = this.getOptimalMove(scene);
        }

        if (move) {
            const delay = Math.floor(Math.random() * (Settings.aiDelayMax - Settings.aiDelayMin + 1)) + Settings.aiDelayMin;
            const moveRef = { r: move.r, c: move.c };
            scene.time.delayedCall(delay, () => {
                if (scene.gameOver || scene.board[moveRef.r][moveRef.c] !== 0) return;

                if (Settings.difficulty === 'hard') {
                    const ghostPos = scene.getCellPosition(moveRef.r, moveRef.c);
                    const hexColor = '#' + Settings.colors.oColor.toString(16).padStart(6, '0');
                    const ghost = scene.add.text(ghostPos.x, ghostPos.y, 'O', {
                        fontSize: Settings.symbolFontSize + 'px',
                        fill: hexColor,
                        fontStyle: 'bold',
                        stroke: hexColor,
                        strokeThickness: 6
                    }).setOrigin(0.5).setAlpha(0.2);

                    scene.tweens.add({
                        targets: ghost,
                        alpha: { from: 0.2, to: 0.4 },
                        duration: 300,
                        yoyo: true,
                        repeat: 1,
                        ease: 'Sine.inOut',
                        onComplete: () => {
                            ghost.destroy();
                            this.executeMove(scene, moveRef);
                        }
                    });
                } else {
                    this.executeMove(scene, moveRef);
                }
            });
        }
    },

    executeMove(scene, moveRef) {
        if (scene.gameOver || scene.board[moveRef.r][moveRef.c] !== 0) return;
        scene.moveHistory.push({ r: moveRef.r, c: moveRef.c, player: 'O' });
        scene.board[moveRef.r][moveRef.c] = -1;
        const pos = scene.getCellPosition(moveRef.r, moveRef.c);
        const symbol = Effects.placeSymbol(scene, pos.x, pos.y, 'O', true);
        scene.symbolByCell.set(`${moveRef.r},${moveRef.c}`, symbol);

        if (Settings.rollingWindow && scene.moveHistory.length > Settings.windowSize) {
            const oldest = scene.moveHistory.shift();
            scene.board[oldest.r][oldest.c] = 0;
            scene.removeSymbol(oldest.r, oldest.c);
        }

        if (scene.checkWin()) {
            scene.handleWin(-1);
        } else if (scene.board.every(row => row.every(cell => cell !== 0))) {
            scene.handleDraw();
        } else {
            scene.currentPlayer = 'X';
            scene.statusText.setText("Your turn (X)");
        }
    },

    getRandomMove(scene) {
        const empty = [];
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                if (scene.board[r][c] === 0) empty.push({ r, c });
            }
        }
        return empty.length > 0 ? empty[Math.floor(Math.random() * empty.length)] : null;
    },

    getOptimalMove(scene) {
        let bestScore = -Infinity;
        let bestMove = null;

        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                if (scene.board[r][c] !== 0) continue;
                scene.board[r][c] = -1;
                const score = this.minimax(scene, 0, false, -Infinity, Infinity);
                scene.board[r][c] = 0;
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = { r, c };
                }
            }
        }
        return bestMove;
    },

    minimax(scene, depth, isMaximizing, alpha, beta) {
        if (scene.checkWinFor(-1)) return 10 - depth;
        if (scene.checkWinFor(1)) return depth - 10;
        if (scene.checkDrawFor()) return 0;

        if (isMaximizing) {
            let maxEval = -Infinity;
            for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 3; c++) {
                    if (scene.board[r][c] !== 0) continue;
                    scene.board[r][c] = -1;
                    const eval_ = this.minimax(scene, depth + 1, false, alpha, beta);
                    scene.board[r][c] = 0;
                    maxEval = Math.max(maxEval, eval_);
                    alpha = Math.max(alpha, eval_);
                    if (beta <= alpha) break;
                }
                if (beta <= alpha) break;
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 3; c++) {
                    if (scene.board[r][c] !== 0) continue;
                    scene.board[r][c] = 1;
                    const eval_ = this.minimax(scene, depth + 1, true, alpha, beta);
                    scene.board[r][c] = 0;
                    minEval = Math.min(minEval, eval_);
                    beta = Math.min(beta, eval_);
                    if (beta <= alpha) break;
                }
                if (beta <= alpha) break;
            }
            return minEval;
        }
    }
};
