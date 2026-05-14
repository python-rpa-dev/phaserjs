const TechTree = {
    showPopup(scene) {
        const tier = Settings.techTree.tiers.find(t => t.id === scene.unlockedTierId);
        if (!tier) return;

        const overlay = scene.add.rectangle(
            scene.cameras.main.width / 2,
            scene.cameras.main.height / 2,
            scene.cameras.main.width,
            scene.cameras.main.height,
            0x000000
        ).setAlpha(0.7).setDepth(100);

        const bg = scene.add.graphics().setDepth(101);
        const w = 400;
        const h = 300;
        const x = (scene.cameras.main.width - w) / 2;
        const y = (scene.cameras.main.height - h) / 2;
        bg.fillStyle(0x1a1a3e, 1);
        bg.fillRoundedRect(x, y, w, h, 16);
        bg.lineStyle(2, 0x4a4a8a, 1);
        bg.strokeRoundedRect(x, y, w, h, 16);

        const title = scene.add.text(w / 2, y + 50, tier.name, {
            fontSize: '36px',
            fontFamily: 'monospace',
            color: '#ffe66d'
        }).setOrigin(0.5).setDepth(102);

        const desc = scene.add.text(w / 2, y + 100, 'New nodes unlocked!', {
            fontSize: '20px',
            fontFamily: 'monospace',
            color: '#4ecdc4'
        }).setOrigin(0.5).setDepth(102);

        const nodeNames = tier.nodes.map(n => n.charAt(0).toUpperCase() + n.slice(1)).join(' & ');
        const nodes = scene.add.text(w / 2, y + 140, nodeNames, {
            fontSize: '24px',
            fontFamily: 'monospace',
            color: '#e0e0e0'
        }).setOrigin(0.5).setDepth(102);

        const closeBtn = scene.add.text(w / 2, y + 220, 'Continue', {
            fontSize: '22px',
            fontFamily: 'monospace',
            color: '#ffffff',
            backgroundColor: '#4a4a8a',
            padding: { x: 24, y: 10 }
        }).setOrigin(0.5).setDepth(102);
        closeBtn.setInteractive({ useHandCursor: true });

        let hovered = false;
        closeBtn.on('pointerover', () => {
            closeBtn.setStyle({ color: '#ffe66d' });
            Audio.play('hover');
        });
        closeBtn.on('pointerout', () => {
            closeBtn.setStyle({ color: '#ffffff' });
        });
        closeBtn.on('pointerdown', () => {
            Audio.play('click');
            overlay.destroy();
            bg.destroy();
            title.destroy();
            desc.destroy();
            nodes.destroy();
            closeBtn.destroy();
            scene.input.enabled = true;
        });

        scene.input.enabled = false;
        Audio.play('tierUnlock');
    },

    checkUnlocks(scene) {
        for (const tier of Settings.techTree.tiers) {
            if (Settings.unlockedTiers.includes(tier.id)) continue;
            if (Settings.researchPoints >= tier.cost) {
                unlockTier(tier.id);
                scene.unlockedTierId = tier.id;
                scene.input.enabled = false;
                scene.time.delayedCall(500, () => {
                    this.showPopup(scene);
                });
                return true;
            }
        }
        return false;
    },

    showUpgradePanel(scene) {
        const availableTiers = Settings.techTree.tiers.filter(t => !Settings.unlockedTiers.includes(t.id));
        if (availableTiers.length === 0) return;

        const overlay = scene.add.rectangle(
            scene.cameras.main.width / 2,
            scene.cameras.main.height / 2,
            scene.cameras.main.width,
            scene.cameras.main.height,
            0x000000
        ).setAlpha(0.5).setDepth(100);

        const bg = scene.add.graphics().setDepth(101);
        const w = 350;
        const h = availableTiers.length * 70 + 80;
        const x = (scene.cameras.main.width - w) / 2;
        const y = (scene.cameras.main.height - h) / 2;
        bg.fillStyle(0x1a1a3e, 1);
        bg.fillRoundedRect(x, y, w, h, 16);
        bg.lineStyle(2, 0x4a4a8a, 1);
        bg.strokeRoundedRect(x, y, w, h, 16);

        const title = scene.add.text(w / 2, y + 35, 'Tech Tree', {
            fontSize: '28px',
            fontFamily: 'monospace',
            color: '#ffe66d'
        }).setOrigin(0.5).setDepth(102);

        let closeBtn = null;
        let startY = y + 60;

        availableTiers.forEach((tier, i) => {
            const canAfford = Settings.researchPoints >= tier.cost;
            const ty = startY + i * 70;

            const nodeBtn = scene.add.graphics().setDepth(102);
            const btnW = w - 20;
            const btnH = 50;
            const btnX = x + 10;
            nodeBtn.fillStyle(canAfford ? 0x2a2a5e : 0x1a1a2e, 1);
            nodeBtn.fillRoundedRect(btnX, ty, btnW, btnH, 8);
            nodeBtn.lineStyle(1, canAfford ? 0x4a4a8a : 0x2a2a2a, 1);
            nodeBtn.strokeRoundedRect(btnX, ty, btnW, btnH, 8);

            const name = scene.add.text(btnX + 15, ty + 15, tier.name, {
                fontSize: '18px',
                fontFamily: 'monospace',
                color: canAfford ? '#e0e0e0' : '#555555'
            }).setOrigin(0, 0).setDepth(103);

            const cost = scene.add.text(btnX + btnW - 15, ty + 15, tier.cost + ' RP', {
                fontSize: '18px',
                fontFamily: 'monospace',
                color: canAfford ? '#4ecdc4' : '#555555'
            }).setOrigin(1, 0).setDepth(103);

            const nodeNames = tier.nodes.map(n => n.charAt(0).toUpperCase() + n.slice(1)).join(', ');
            const desc = scene.add.text(btnX + 15, ty + 35, nodeNames, {
                fontSize: '12px',
                fontFamily: 'monospace',
                color: canAfford ? '#888888' : '#444444'
            }).setOrigin(0, 0).setDepth(103);

            if (canAfford) {
                nodeBtn.setInteractive({ useHandCursor: true });
                nodeBtn.on('pointerover', () => {
                    nodeBtn.clearFillStyles();
                    nodeBtn.fillStyle(0x3a3a7e, 1);
                    nodeBtn.fillRoundedRect(btnX, ty, btnW, btnH, 8);
                    Audio.play('hover');
                });
                nodeBtn.on('pointerout', () => {
                    nodeBtn.clearFillStyles();
                    nodeBtn.fillStyle(0x2a2a5e, 1);
                    nodeBtn.fillRoundedRect(btnX, ty, btnW, btnH, 8);
                });
                nodeBtn.on('pointerdown', () => {
                    Audio.play('click');
                    if (unlockTier(tier.id)) {
                        scene.unlockedTierId = tier.id;
                        scene.input.enabled = false;
                        overlay.destroy();
                        bg.destroy();
                        title.destroy();
                        nodeBtn.destroy();
                        name.destroy();
                        cost.destroy();
                        desc.destroy();
                        if (closeBtn) closeBtn.destroy();
                        scene.time.delayedCall(500, () => {
                            TechTree.showPopup(scene);
                        });
                    }
                });
            }
        });

        closeBtn = scene.add.text(w / 2, y + h - 25, 'Close', {
            fontSize: '18px',
            fontFamily: 'monospace',
            color: '#e0e0e0',
            backgroundColor: '#3a3a5a',
            padding: { x: 20, y: 8 }
        }).setOrigin(0.5).setDepth(102);
        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerover', () => {
            closeBtn.setStyle({ color: '#ffe66d' });
            Audio.play('hover');
        });
        closeBtn.on('pointerout', () => {
            closeBtn.setStyle({ color: '#e0e0e0' });
        });
        closeBtn.on('pointerdown', () => {
            Audio.play('click');
            overlay.destroy();
            bg.destroy();
            title.destroy();
            closeBtn.destroy();
            scene.input.enabled = true;
        });

        scene.input.enabled = false;
    }
};
