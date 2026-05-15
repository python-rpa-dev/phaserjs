// Push local repository to GitHub
// Usage: node .opencode/agents/push-to-github.js [remote-url]

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const repoRoot = path.join(__dirname, '..', '..');

// Check if we're in a git repo
try {
    execSync('git rev-parse --is-inside-work-tree', { cwd: repoRoot, stdio: 'pipe' });
} catch {
    console.error('[push-to-github] Not a git repository');
    process.exit(2);
}

const remoteUrl = process.argv[2] || null;

// Check if remote already exists
let remoteName = null;
try {
    const remotes = execSync('git remote', { cwd: repoRoot }).toString().trim().split('\n');
    remoteName = remotes.find(r => r.trim() === 'origin');
} catch {}

if (remoteUrl && remoteName !== 'origin') {
    console.log(`[push-to-github] Setting remote URL to ${remoteUrl}`);
    try {
        execSync(`git remote add origin ${remoteUrl}`, { cwd: repoRoot });
        console.log('[push-to-github] Remote added');
    } catch {
        execSync(`git remote set-url origin ${remoteUrl}`, { cwd: repoRoot });
        console.log('[push-to-github] Remote URL updated');
    }
}

if (!remoteUrl && !remoteName) {
    console.log('[push-to-github] No remote configured. Use:');
    console.log(`  node ${path.relative(process.cwd(), __filename)} https://github.com/<user>/<repo>.git`);
    process.exit(2);
}

// Check for uncommitted changes
let status;
try {
    status = execSync('git status --porcelain', { cwd: repoRoot }).toString().trim();
} catch {
    status = '';
}

if (status) {
    console.log('[push-to-github] WARNING: Uncommitted changes detected:');
    console.log(status);
    console.log('[push-to-github] These changes will NOT be pushed.');
    const shouldContinue = process.argv[3] === '--force';
    if (!shouldContinue) {
        console.log('[push-to-github] Use --force to ignore and proceed.');
        process.exit(1);
    }
}

// Get current branch
let branch;
try {
    branch = execSync('git branch --show-current', { cwd: repoRoot }).toString().trim();
} catch {
    console.error('[push-to-github] Could not determine current branch');
    process.exit(2);
}

if (!branch) {
    console.error('[push-to-github] No current branch (detached HEAD state)');
    process.exit(2);
}

// Push
console.log(`[push-to-github] Pushing branch "${branch}" to origin...`);
try {
    execSync(`git push -u origin ${branch}`, {
        cwd: repoRoot,
        stdio: 'inherit',
    });
    console.log(`\n[push-to-github] Successfully pushed to origin/${branch}`);
} catch (err) {
    console.error(`\n[push-to-github] Push failed: ${err.message}`);
    process.exit(1);
}
