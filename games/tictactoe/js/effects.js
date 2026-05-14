const Effects = {
    placeSymbol(scene, x, y, symbol, replay = false) {
        const color = symbol === 'X' ? Settings.colors.xColor : Settings.colors.oColor;
        const hexColor = '#' + color.toString(16).padStart(6, '0');

        const text = scene.add.text(x, y, symbol, {
            fontSize: Settings.symbolFontSize + 'px',
            fill: hexColor,
            fontStyle: 'bold',
            stroke: hexColor,
            strokeThickness: 6
        }).setOrigin(0.5).setAlpha(0);

        scene.tweens.add({
            targets: text,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: Settings.animationDuration,
            ease: 'Back.out'
        });

        if (replay) {
            const offsetX = Phaser.Math.Between(-80, 80);
            const offsetY = Phaser.Math.Between(-120, -40);
            const startRot = Phaser.Math.Between(-3, 3) * Math.PI;

            text.setPosition(x + offsetX, y + offsetY);
            text.setRotation(startRot);
            text.setScale(0).setAlpha(0);

            scene.tweens.add({
                targets: text,
                x: x,
                y: y,
                rotation: 0,
                scaleX: 1,
                scaleY: 1,
                alpha: 1,
                duration: Settings.animationDuration,
                ease: 'Back.out'
            });
        }

        return text;
    },

    drawWinLine(scene, cells) {
        const { cellSize, gap } = Settings;
        const { centerX, centerY } = scene.cameras.main;

        const startCell = cells[0];
        const endCell = cells[2];

        const startX = centerX - cellSize * 1.5 + startCell.c * (cellSize + gap) + cellSize / 2;
        const startY = centerY - cellSize * 1.5 + startCell.r * (cellSize + gap) + cellSize / 2;
        const endX = centerX - cellSize * 1.5 + endCell.c * (cellSize + gap) + cellSize / 2;
        const endY = centerY - cellSize * 1.5 + endCell.r * (cellSize + gap) + cellSize / 2;

        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        const angle = Phaser.Math.Angle.Between(startX, startY, endX, endY);
        const length = Phaser.Math.Distance.Between(startX, startY, endX, endY);

        const glow = scene.add.rectangle(midX, midY, length + 20, 20, Settings.colors.winGlow)
            .setAlpha(0)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setRotation(angle);

        scene.tweens.add({
            targets: glow,
            alpha: 0.5,
            scaleX: { from: 0, to: 1 },
            duration: 400,
            ease: 'Back.out'
        });

        const line = scene.add.line(centerX, centerY, startX, startY, endX, endY, Settings.colors.winColor, 6)
            .setAlpha(0);

        scene.tweens.add({
            targets: line,
            alpha: 1,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                scene.tweens.add({
                    targets: [line, glow],
                    alpha: { from: 1, to: 0.3 },
                    duration: 800,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.inOut'
                });
            }
        });
    },

    celebrateWin(scene) {
        const { centerX, centerY } = scene.cameras.main;
        const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0xa855f7, 0xf97316];

        for (let i = 0; i < 40; i++) {
            const particle = scene.add.rectangle(centerX, centerY, 6, 6, colors[Math.floor(Math.random() * colors.length)]);
            particle.setAlpha(1);

            scene.tweens.add({
                targets: particle,
                x: centerX + Math.floor(Math.random() * 600) - 300,
                y: centerY + Math.floor(Math.random() * 400) - 300,
                alpha: 0,
                scaleX: 0.5 + Math.random() * 1.5,
                scaleY: 0.5 + Math.random() * 1.5,
                duration: 800 + Math.random() * 700,
                delay: Math.random() * 300,
                ease: 'Power2'
            });
        }
    },

    screenShake(scene) {
        scene.cameras.main.shake(300, 0.01);
    },

    blinkText(scene, text) {
        scene.tweens.add({
            targets: text,
            alpha: { from: 1, to: 0.2 },
            duration: 400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut'
        });
    }
};
