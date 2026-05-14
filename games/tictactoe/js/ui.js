const UI = {
    createGrid(scene) {
        const { centerX, centerY } = scene.cameras.main;
        const { cellSize, gap } = Settings;
        const offsetY = scene.boardOffsetY || 0;

        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const x = centerX - cellSize * 1.5 + col * (cellSize + gap) + cellSize / 2;
                const y = centerY - cellSize * 1.5 + row * (cellSize + gap) + cellSize / 2 + offsetY;

                const cell = scene.add.rectangle(x, y, cellSize, cellSize, 0x16213e)
                    .setStrokeStyle(2, Settings.colors.gridLine)
                    .setInteractive({ useHandCursor: true });

                cell.setData('row', row);
                cell.setData('col', col);
                cell.setData('hovered', false);

                cell.on('pointerover', () => {
                    if (!cell.getData('hovered') && scene.board[row][col] === 0 && !scene.gameOver && scene.currentPlayer === 'X') {
                        cell.setFillStyle(Settings.colors.cellHover);
                        cell.setData('hovered', true);
                        if (!scene.ghostPreview) {
                            scene.ghostPreview = [];
                        }
                        if (!scene.ghostPreview[row]) {
                            scene.ghostPreview[row] = [];
                        }
                        if (!scene.ghostPreview[row][col]) {
                            const hexColor = '#' + Settings.colors.xColor.toString(16).padStart(6, '0');
                            scene.ghostPreview[row][col] = scene.add.text(x, y, 'X', {
                                fontSize: Settings.symbolFontSize + 'px',
                                fill: hexColor,
                                fontStyle: 'bold',
                                stroke: hexColor,
                                strokeThickness: 6
                            }).setOrigin(0.5).setAlpha(0.15);
                        }
                        Audio.init();
                        Audio.play('hover');
                    }
                });

                cell.on('pointerout', () => {
                    if (cell.getData('hovered') && scene.board[row][col] === 0) {
                        cell.setFillStyle(0x16213e);
                        cell.setData('hovered', false);
                        if (scene.ghostPreview && scene.ghostPreview[row] && scene.ghostPreview[row][col]) {
                            scene.ghostPreview[row][col].destroy();
                            scene.ghostPreview[row][col] = null;
                        }
                    }
                });

                cell.on('pointerdown', () => {
                    if (cell.getData('hovered')) {
                        cell.setFillStyle(0x16213e);
                        cell.setData('hovered', false);
                    }
                    Audio.init();
                    scene.makeMove(row, col);
                });
            }
        }

        // Grid lines
        for (let i = 1; i < 3; i++) {
            scene.add.line(centerX, centerY,
                centerX - cellSize * 1.5, centerY - cellSize * 1.5 + i * (cellSize + gap),
                centerX + cellSize * 1.5, centerY - cellSize * 1.5 + i * (cellSize + gap),
                Settings.colors.gridLine, 2
            );
            scene.add.line(centerX, centerY,
                centerX - cellSize * 1.5 + i * (cellSize + gap), centerY - cellSize * 1.5,
                centerX - cellSize * 1.5 + i * (cellSize + gap), centerY + cellSize * 1.5,
                Settings.colors.gridLine, 2
            );
        }
    },

    createStatusText(scene) {
        const { centerX, centerY } = scene.cameras.main;
        const offsetY = scene.boardOffsetY || 0;
        scene.statusText = scene.add.text(centerX, centerY + Settings.cellSize * 2.2 + offsetY,
            "Your turn (X)", {
            fontSize: Settings.textFontSize + 'px',
            fill: '#' + Settings.colors.text.toString(16).padStart(6, '0')
        }).setOrigin(0.5);
    },

    createScoreboard(scene) {
        const { centerX } = scene.cameras.main;
        const score = Settings.loadScore();

        scene.scoreText = scene.add.text(centerX + 80, 50,
            `X: ${score.wins}  O: ${score.losses}  Draw: ${score.draws}  AI: ${Settings.difficulty.charAt(0).toUpperCase() + Settings.difficulty.slice(1)}`, {
            fontSize: '20px',
            fill: '#' + Settings.colors.text.toString(16).padStart(6, '0')
        }).setOrigin(0.5);
    },

    createRestartButton(scene) {
        const { centerX, centerY } = scene.cameras.main;
        const offsetY = scene.boardOffsetY || 0;
        const btnY = centerY + Settings.cellSize * 2.8 + offsetY;

        scene.restartBtnBg = scene.add.rectangle(centerX, btnY, 160, 50, 0x4a4a8a)
            .setInteractive({ useHandCursor: true })
            .setVisible(false);
        scene.restartBtnText = scene.add.text(centerX, btnY, "Restart", {
            fontSize: Settings.restartFontSize + 'px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);

        scene.restartBtnBg.on('pointerover', () => {
            scene.restartBtnBg.setFillStyle(0x5a5a9a);
            Audio.init();
            Audio.play('hover');
        });
        scene.restartBtnBg.on('pointerout', () => {
            scene.restartBtnBg.setFillStyle(0x4a4a8a);
        });
        scene.restartBtnBg.on('pointerdown', () => { Audio.init(); scene.restart(); });
        scene.restartBtnText.on('pointerdown', () => { Audio.init(); scene.restart(); });
    },

    showRestartButton(scene) {
        scene.restartBtnBg.setVisible(true);
        scene.restartBtnText.setVisible(true);
        scene.tweens.add({
            targets: scene.restartBtnBg,
            alpha: { from: 0, to: 1 },
            duration: 300,
            ease: 'Back.out'
        });
        scene.tweens.add({
            targets: scene.restartBtnText,
            alpha: { from: 0, to: 1 },
            duration: 300,
            ease: 'Back.out',
            delay: 100
        });
    },

    createSettingsButton(scene) {
        const { centerX } = scene.cameras.main;

        // Sound toggle button
        scene.soundBtnBg = scene.add.rectangle(50, 50, 60, 40, 0x4a4a8a)
            .setInteractive({ useHandCursor: true });
        scene.soundBtnText = scene.add.text(50, 50, "🔊", {
            fontSize: '18px'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        scene.soundBtnBg.on('pointerover', () => {
            scene.soundBtnBg.setFillStyle(0x5a5a9a);
            Audio.init();
            Audio.play('hover');
        });
        scene.soundBtnBg.on('pointerout', () => {
            scene.soundBtnBg.setFillStyle(0x4a4a8a);
        });
        scene.soundBtnBg.on('pointerdown', () => {
            Audio.init();
            toggleSound(scene);
        });
        scene.soundBtnText.on('pointerdown', () => {
            Audio.init();
            toggleSound(scene);
        });

        // Settings button
        scene.settingsBtnBg = scene.add.rectangle(125, 50, 100, 40, 0x4a4a8a)
            .setInteractive({ useHandCursor: true });
        scene.settingsBtnText = scene.add.text(125, 50, "Settings", {
            fontSize: '18px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        scene.settingsBtnBg.on('pointerover', () => {
            scene.settingsBtnBg.setFillStyle(0x5a5a9a);
            Audio.init();
            Audio.play('hover');
        });
        scene.settingsBtnBg.on('pointerout', () => {
            scene.settingsBtnBg.setFillStyle(0x4a4a8a);
        });
        scene.settingsBtnBg.on('pointerdown', () => { Audio.init(); scene.toggleSettingsPanel(); });
        scene.settingsBtnText.on('pointerdown', () => { Audio.init(); scene.toggleSettingsPanel(); });
    },

    createSettingsPanel(scene) {
        const { centerX, centerY } = scene.cameras.main;
        const panelW = 280;
        const panelH = 260;
        const panelX = centerX;
        const panelY = centerY - 30;

        scene.settingsPanelBg = scene.add.rectangle(panelX, panelY, panelW, panelH, 0x1a1a3e)
            .setStrokeStyle(2, Settings.colors.gridLine)
            .setInteractive({ useHandCursor: true })
            .setVisible(false);

        const title = scene.add.text(panelX, panelY - 90, "Settings", {
            fontSize: '28px',
            fill: '#' + Settings.colors.text.toString(16).padStart(6, '0')
        }).setOrigin(0.5).setVisible(false);

        const difficulties = ['easy', 'medium', 'hard'];
        scene.difficultyButtons = [];

        const buttonSpacing = 45;
        const startY = panelY - 10;

        const diffLabel = scene.add.text(panelX, startY - 25, "AI Difficulty:", {
            fontSize: '20px',
            fill: '#' + Settings.colors.text.toString(16).padStart(6, '0')
        }).setOrigin(0.5).setVisible(false);

        difficulties.forEach((diff, i) => {
            const btnY = startY + i * buttonSpacing;
            const isActive = Settings.difficulty === diff;
            const bg = scene.add.rectangle(panelX, btnY, 200, 40, isActive ? 0x5a5a9a : 0x2a2a4e)
                .setStrokeStyle(isActive ? 3 : 1, isActive ? Settings.colors.winColor : Settings.colors.gridLine)
                .setInteractive({ useHandCursor: true })
                .setVisible(false);
            const text = scene.add.text(panelX, btnY, diff.charAt(0).toUpperCase() + diff.slice(1), {
                fontSize: '18px',
                fill: isActive ? '#ffe66d' : '#' + Settings.colors.text.toString(16).padStart(6, '0')
            }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);

            bg.on('pointerover', () => {
                if (Settings.difficulty !== diff) {
                    bg.setFillStyle(0x6a6aa0);
                    Audio.init();
                    Audio.play('hover');
                }
            });
            bg.on('pointerout', () => {
                bg.setFillStyle(Settings.difficulty === diff ? 0x5a5a9a : 0x2a2a4e);
            });
            bg.on('pointerdown', () => {
                Audio.init();
                Audio.play('click');
                Settings.difficulty = diff;
                Settings.save();
                UI.updateDifficultyButtons(scene);
                UI.updateScoreboard(scene);
                scene.difficultyButtons.forEach((btn, j) => {
                    const isActive = Settings.difficulty === difficulties[j];
                    if (isActive) {
                        btn.bg.setStrokeStyle(3, Settings.colors.winColor);
                    } else {
                        btn.bg.setStrokeStyle(1, Settings.colors.gridLine);
                    }
                });
                if (scene.settingsPanelOpen) {
                    scene.toggleSettingsPanel();
                }
            });
            text.on('pointerdown', () => {
                Audio.init();
                Audio.play('click');
                Settings.difficulty = diff;
                Settings.save();
                UI.updateDifficultyButtons(scene);
                UI.updateScoreboard(scene);
                scene.difficultyButtons.forEach((btn, j) => {
                    const isActive = Settings.difficulty === difficulties[j];
                    if (isActive) {
                        btn.bg.setStrokeStyle(3, Settings.colors.winColor);
                    } else {
                        btn.bg.setStrokeStyle(1, Settings.colors.gridLine);
                    }
                });
                if (scene.settingsPanelOpen) {
                    scene.toggleSettingsPanel();
                }
            });

            scene.difficultyButtons.push({ bg, text });
        });

        // Rolling window toggle
        const rollY = startY + difficulties.length * buttonSpacing + 20;
        const rollBg = scene.add.rectangle(panelX, rollY, 200, 40, Settings.rollingWindow ? 0x5a5a9a : 0x2a2a4e)
            .setStrokeStyle(1, Settings.colors.gridLine)
            .setInteractive({ useHandCursor: true })
            .setVisible(false);
        const rollText = scene.add.text(panelX, rollY, Settings.rollingWindow ? 'Endless Battle: ON' : 'Endless Battle: OFF', {
            fontSize: '18px',
            fill: Settings.rollingWindow ? '#ffe66d' : '#' + Settings.colors.text.toString(16).padStart(6, '0')
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);

        scene.rollingWindowBtn = { bg: rollBg, text: rollText };

        rollBg.on('pointerover', () => { rollBg.setFillStyle(0x6a6aa0); Audio.init(); Audio.play('hover'); });
        rollBg.on('pointerout', () => rollBg.setFillStyle(Settings.rollingWindow ? 0x5a5a9a : 0x2a2a4e));
        rollBg.on('pointerdown', () => {
            Audio.init();
            Audio.play('click');
            Settings.rollingWindow = !Settings.rollingWindow;
            Settings.save();
            rollBg.setFillStyle(Settings.rollingWindow ? 0x5a5a9a : 0x2a2a4e);
            rollText.setText(Settings.rollingWindow ? 'Endless Battle: ON' : 'Endless Battle: OFF');
            rollText.setStyle({ fill: Settings.rollingWindow ? '#ffe66d' : '#' + Settings.colors.text.toString(16).padStart(6, '0') });
        });
        rollText.on('pointerdown', () => {
            Audio.init();
            Audio.play('click');
            Settings.rollingWindow = !Settings.rollingWindow;
            Settings.save();
            rollBg.setFillStyle(Settings.rollingWindow ? 0x5a5a9a : 0x2a2a4e);
            rollText.setText(Settings.rollingWindow ? 'Endless Battle: ON' : 'Endless Battle: OFF');
            rollText.setStyle({ fill: Settings.rollingWindow ? '#ffe66d' : '#' + Settings.colors.text.toString(16).padStart(6, '0') });
        });

        // Reset score button
        const resetY = rollY + 55;
        const resetBg = scene.add.rectangle(panelX, resetY, 200, 40, 0x8b2020)
            .setInteractive({ useHandCursor: true })
            .setVisible(false);
        const resetText = scene.add.text(panelX, resetY, "Reset Score", {
            fontSize: '18px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);

        resetBg.on('pointerover', () => { resetBg.setFillStyle(0xaa3030); Audio.init(); Audio.play('hover'); });
        resetBg.on('pointerout', () => resetBg.setFillStyle(0x8b2020));
        resetBg.on('pointerdown', () => { Audio.init(); scene.resetScore(); });
        resetText.on('pointerdown', () => { Audio.init(); scene.resetScore(); });

        scene.resetScoreBtn = { bg: resetBg, text: resetText };

        // Close button (X)
        const closeX = panelX + panelW - 20;
        const closeY = panelY - panelH / 2 + 15;
        scene.closeBtn = scene.add.text(closeX, closeY, "✕", {
            fontSize: '20px',
            fill: '#ffffff',
            backgroundColor: '#8b2020'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);
        scene.closeBtn.on('pointerdown', () => {
            if (scene.settingsPanelOpen) {
                scene.toggleSettingsPanel();
            }
        });

        // Overlay (click to close)
        scene.settingsOverlay = scene.add.rectangle(panelX, panelY, 800, 600, 0x000000, 0.6)
            .setInteractive({ useHandCursor: true })
            .setVisible(false)
            .setAlpha(0);
        scene.settingsOverlay.on('pointerdown', () => scene.toggleSettingsPanel());

        scene.settingsPanel = {
            title: title,
            diffLabel: diffLabel,
            buttons: scene.difficultyButtons,
            resetBtn: scene.resetScoreBtn,
            closeBtn: scene.closeBtn,
            rollingWindow: scene.rollingWindowBtn
        };
    },

    updateScoreboard(scene) {
        const score = Settings.loadScore();
        if (scene.scoreText) {
            scene.scoreText.setText(`X: ${score.wins}  O: ${score.losses}  Draw: ${score.draws}  AI: ${Settings.difficulty.charAt(0).toUpperCase() + Settings.difficulty.slice(1)}`);
        }
    },

    updateDifficultyButtons(scene) {
        const difficulties = ['easy', 'medium', 'hard'];
        scene.difficultyButtons.forEach((btn, i) => {
            const isActive = Settings.difficulty === difficulties[i];
            btn.bg.setFillStyle(isActive ? 0x5a5a9a : 0x2a2a4e);
            btn.text.setText(difficulties[i].charAt(0).toUpperCase() + difficulties[i].slice(1));
            btn.text.setStyle({ fill: isActive ? '#ffe66d' : '#' + Settings.colors.text.toString(16).padStart(6, '0') });
        });
    },

    toggleSettingsPanel(scene) {
        scene.settingsPanelOpen = !scene.settingsPanelOpen;
        if (scene.settingsPanelOpen) {
            UI.updateDifficultyButtons(scene);
        } else {
            UI.updateScoreboard(scene);
        }
        UI.animatePanel(scene, scene.settingsPanelOpen);
    },

    animatePanel(scene, show) {
        const panel = scene.settingsPanel;
        const overlay = scene.settingsOverlay;

        const targets = [panel.title, panel.diffLabel, ...panel.buttons.map(b => b.bg), ...panel.buttons.map(b => b.text), panel.resetBtn.bg, panel.resetBtn.text, panel.closeBtn, panel.rollingWindow.bg, panel.rollingWindow.text];

        if (show) {
            overlay.setVisible(true);
            overlay.setAlpha(0);
            overlay.setDepth(1000);
            targets.forEach(t => {
                t.setVisible(true);
                t.setDepth(1001);
            });
            scene.tweens.add({
                targets: [overlay],
                alpha: { from: 0, to: 0.6 },
                duration: 200
            });
            scene.tweens.add({
                targets,
                alpha: { from: 0, to: 1 },
                duration: 250,
                ease: 'Back.out'
            });
        } else {
            scene.tweens.add({
                targets: [overlay],
                alpha: { from: 0.6, to: 0 },
                duration: 200,
                onComplete: () => {
                    overlay.setVisible(false);
                    targets.forEach(t => t.setVisible(false));
                }
            });
        }
    }
};

function toggleSound(scene) {
    Settings.soundEnabled = !Settings.soundEnabled;
    Settings.save();
    if (scene.soundBtnText) {
        scene.soundBtnText.setText(Settings.soundEnabled ? '🔊' : '🔇');
    }
    if (scene.soundBtnBg) {
        scene.soundBtnBg.setFillStyle(Settings.soundEnabled ? 0x4a4a8a : 0x8b2020);
    }
}
