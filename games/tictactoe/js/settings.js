const Settings = {
    difficulty: 'medium',
    rollingWindow: false,
    soundEnabled: true,
    windowSize: 6,
    aiDelayMin: 400,
    aiDelayMax: 700,
    colors: {
        background: 0x0f0f23,
        gridLine: 0x4a4a8a,
        cellHover: 0x1a1a3e,
        xColor: 0xff6b6b,
        oColor: 0x4ecdc4,
        winColor: 0xffe66d,
        text: 0xe0e0e0,
        winGlow: 0xffe66d
    },
    cellSize: 120,
    gap: 10,
    symbolFontSize: 96,
    textFontSize: 32,
    restartFontSize: 28,
    animationDuration: 200
};

function loadSettings() {
    try {
        const saved = localStorage.getItem('tictactoe_settings');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (['easy', 'medium', 'hard'].includes(parsed.difficulty)) {
                Settings.difficulty = parsed.difficulty;
            }
            if (typeof parsed.rollingWindow === 'boolean') {
                Settings.rollingWindow = parsed.rollingWindow;
            }
            if (typeof parsed.soundEnabled === 'boolean') {
                Settings.soundEnabled = parsed.soundEnabled;
            }
            if (typeof parsed.windowSize === 'number') {
                Settings.windowSize = parsed.windowSize;
            }
        }
    } catch (e) { /* ignore */ }
}

function saveSettings() {
    try {
        localStorage.setItem('tictactoe_settings', JSON.stringify({
            difficulty: Settings.difficulty,
            rollingWindow: Settings.rollingWindow,
            soundEnabled: Settings.soundEnabled,
            windowSize: Settings.windowSize
        }));
    } catch (e) { /* ignore */ }
}

function loadScore() {
    try {
        const saved = localStorage.getItem('tictactoe_score');
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) { /* ignore */ }
    return { wins: 0, losses: 0, draws: 0 };
}

function saveScore(score) {
    try {
        localStorage.setItem('tictactoe_score', JSON.stringify(score));
    } catch (e) { /* ignore */ }
}

function resetScore() {
    try {
        localStorage.removeItem('tictactoe_score');
    } catch (e) { /* ignore */ }
    return { wins: 0, losses: 0, draws: 0 };
}

loadSettings();

Settings.loadScore = loadScore;
Settings.saveScore = saveScore;
Settings.resetScore = resetScore;
Settings.loadSettings = loadSettings;
Settings.save = saveSettings;
