# push-to-github

Push the local repository to GitHub.

## Usage

```
node .opencode/agents/push-to-github.js [remote-url] [--force]
```

Examples:
```
# Push with configured remote
node .opencode/agents/push-to-github.js

# Set remote and push
node .opencode/agents/push-to-github.js https://github.com/user/phaserjs.git

# Force push ignoring uncommitted changes
node .opencode/agents/push-to-github.js https://github.com/user/phaserjs.git --force
```

## Behavior

- Checks for uncommitted changes (warns but doesn't block)
- Sets up the remote if a URL is provided
- Pushes the current branch to `origin`
- Uses `git push -u` to track the remote branch
- Passes authentication through `gh` CLI or credential manager

## Authentication

Uses your system's git authentication (GitHub CLI, credential manager, or SSH). Do not embed tokens in scripts.
