const Settings = {
    soundEnabled: true,
    currentLevel: 1,
    researchPoints: 0,
    totalPoints: 0,
    unlockedTiers: [1],
    unlockedNodes: ['attractor', 'repeller'],
    maxMoves: 0,
    movesUsed: 0,
    hintsUsed: 0,
    colors: {
        background: 0x0f0f23,
        gridLine: 0x8888bb,
        gridFill: 0x2a2a6a,
        ball: 0x4ecdc4,
        ballGlow: 0x4ecdc480,
        target: 0xffe66d,
        targetPulse: 0xffe66d40,
        attractor: 0xff6b6b,
        repeller: 0x6b6bff,
        mirror: 0x6bff6b,
        wall: 0x888888,
        splitter: 0xff6bff,
        delay: 0xffa500,
        portal: 0x00ffff,
        infinite: 0xffd700,
        text: 0xe0e0e0,
        textDim: 0x888888,
        highlight: 0x4a4a8a,
        hover: 0x2a2a5e,
        success: 0x4ecdc4,
        fail: 0xff6b6b
    },
    gridSize: 8,
    cellSize: 64,
    boardPadding: 20,
    ballRadius: 12,
    simulationSteps: 300,
    simulationSpeed: 1,
    techTree: {
        tiers: [
            { id: 1, cost: 0, nodes: ['attractor', 'repeller'], name: 'Foundation' },
            { id: 2, cost: 10, nodes: ['mirror', 'wall'], name: 'Reflection' },
            { id: 3, cost: 30, nodes: ['splitter', 'delay'], name: 'Complexity' },
            { id: 4, cost: 60, nodes: ['portal', 'infinite'], name: 'Transcendence' }
        ]
    },
    levelRewards: {
        perfect: 10,
        good: 7,
        normal: 5,
        poor: 3
    }
};

function loadSettings() {
    try {
        const saved = localStorage.getItem('gravitylab_settings');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (typeof parsed.soundEnabled === 'boolean') Settings.soundEnabled = parsed.soundEnabled;
            if (typeof parsed.currentLevel === 'number' && parsed.currentLevel >= 1) Settings.currentLevel = parsed.currentLevel;
            if (typeof parsed.researchPoints === 'number' && parsed.researchPoints >= 0) Settings.researchPoints = parsed.researchPoints;
            if (typeof parsed.totalPoints === 'number' && parsed.totalPoints >= 0) Settings.totalPoints = parsed.totalPoints;
            if (Array.isArray(parsed.unlockedTiers)) Settings.unlockedTiers = parsed.unlockedTiers.filter(t => typeof t === 'number');
            if (Array.isArray(parsed.unlockedNodes)) Settings.unlockedNodes = parsed.unlockedNodes;
        }
    } catch (e) { /* ignore */ }
    if (!Settings.unlockedTiers.length) Settings.unlockedTiers = [1];
    if (!Settings.unlockedNodes.length) Settings.unlockedNodes = ['attractor', 'repeller'];
}

function saveSettings() {
    try {
        localStorage.setItem('gravitylab_settings', JSON.stringify({
            soundEnabled: Settings.soundEnabled,
            currentLevel: Settings.currentLevel,
            researchPoints: Settings.researchPoints,
            totalPoints: Settings.totalPoints,
            unlockedTiers: Settings.unlockedTiers,
            unlockedNodes: Settings.unlockedNodes
        }));
    } catch (e) { /* ignore */ }
}

function getAvailableNodes() {
    const nodes = [];
    for (const tier of Settings.techTree.tiers) {
        if (Settings.unlockedTiers.includes(tier.id)) {
            nodes.push(...tier.nodes);
        }
    }
    return nodes;
}

function canUnlockTier(tierId) {
    const tier = Settings.techTree.tiers.find(t => t.id === tierId);
    if (!tier) return false;
    if (Settings.unlockedTiers.includes(tierId)) return false;
    return Settings.researchPoints >= tier.cost;
}

function unlockTier(tierId) {
    const tier = Settings.techTree.tiers.find(t => t.id === tierId);
    if (!tier || !canUnlockTier(tierId)) return false;
    Settings.researchPoints -= tier.cost;
    Settings.unlockedTiers.push(tierId);
    Settings.unlockedNodes.push(...tier.nodes);
    saveSettings();
    return true;
}

function calcLevelReward(movesUsed, maxMoves) {
    const ratio = movesUsed / maxMoves;
    if (ratio <= 0.5) return Settings.levelRewards.perfect;
    if (ratio <= 0.75) return Settings.levelRewards.good;
    if (ratio <= 1.0) return Settings.levelRewards.normal;
    return Settings.levelRewards.poor;
}

loadSettings();
