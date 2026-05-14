const Solver = {
    solve(level) {
        const grid = this.initGrid(level);
        const nodes = [];
        const maxDepth = this.getMaxDepth(level);
        const result = this.search(level, grid, nodes, 0, maxDepth);
        return result;
    },

    initGrid(level) {
        const grid = [];
        for (let y = 0; y < level.gridSize; y++) {
            grid[y] = [];
            for (let x = 0; x < level.gridSize; x++) {
                grid[y][x] = null;
            }
        }
        for (const obs of level.obstacles) {
            if (obs.y < level.gridSize && obs.x < level.gridSize) {
                grid[obs.y][obs.x] = 'obstacle';
            }
        }
        return grid;
    },

    getMaxDepth(level) {
        const totalNodes = Object.values(level.grantedNodes).reduce((a, b) => a + b, 0);
        return Math.min(totalNodes, 8);
    },

    search(level, grid, nodes, depth, maxDepth) {
        if (depth === maxDepth) {
            return this.simulate(level, grid, nodes);
        }

        const available = this.getAvailablePlacements(level, grid, nodes);

        for (const placement of available) {
            const newGrid = grid.map(row => [...row]);
            const newNode = { type: placement.type, x: placement.x, y: placement.y };
            nodes.push(newNode);

            const result = this.search(level, newGrid, nodes, depth + 1, maxDepth);
            if (result) return result;

            nodes.pop();
        }

        return null;
    },

    getAvailablePlacements(level, grid, placedNodes) {
        const placements = [];
        const granted = level.grantedNodes;
        const placed = {};

        for (const n of placedNodes) {
            placed[n.type] = (placed[n.type] || 0) + 1;
        }

        for (let y = 0; y < level.gridSize; y++) {
            for (let x = 0; x < level.gridSize; x++) {
                if (grid[y][x] !== null) continue;
                if (x === level.ballStart.x && y === level.ballStart.y) continue;
                if (x === level.target.x && y === level.target.y) continue;

                for (const nodeType of Object.keys(granted)) {
                    const count = placed[nodeType] || 0;
                    if (count < granted[nodeType]) {
                        placements.push({ type: nodeType, x, y });
                    }
                }
            }
        }
        return placements;
    },

    simulate(level, grid, nodes) {
        let x = level.ballStart.x;
        let y = level.ballStart.y;
        let dx = level.ballDir.x;
        let dy = level.ballDir.y;

        for (let step = 0; step < level.gridSize * level.gridSize * 2; step++) {
            const nx = x + dx;
            const ny = y + dy;

            if (nx < 0 || nx >= level.gridSize || ny < 0 || ny >= level.gridSize) {
                return null;
            }

            if (grid[ny][nx] === 'obstacle') {
                return null;
            }

            if (nx === level.target.x && ny === level.target.y) {
                return { success: true, nodes: [...nodes] };
            }

            let attracted = false;
            const attractors = [];
            const repellers = [];

            for (const node of nodes) {
                if (node.x === nx && node.y === ny) continue;
                const distX = Math.abs(node.x - nx);
                const distY = Math.abs(node.y - ny);
                if (distX <= 1 && distY <= 1 && (distX + distY > 0)) {
                    if (node.type === 'attractor') {
                        attractors.push(node);
                    } else if (node.type === 'repeller') {
                        repellers.push(node);
                    }
                }
            }

            if (attractors.length > 0) {
                let bestDx = dx;
                let bestDy = dy;
                let bestScore = -Infinity;

                for (const a of attractors) {
                    const aDx = a.x - nx;
                    const aDy = a.y - ny;
                    const score = aDx * dx + aDy * dy;
                    if (score > bestScore) {
                        bestScore = score;
                        bestDx = aDx;
                        bestDy = aDy;
                    }
                }

                if (bestDx !== 0 || bestDy !== 0) {
                    dx = bestDx;
                    dy = bestDy;
                    attracted = true;
                }
            }

            if (repellers.length > 0 && !attracted) {
                let bestDx = dx;
                let bestDy = dy;
                let bestScore = Infinity;

                for (const r of repellers) {
                    const rDx = r.x - nx;
                    const rDy = r.y - ny;
                    const score = rDx * dx + rDy * dy;
                    if (score < bestScore) {
                        bestScore = score;
                        bestDx = rDx;
                        bestDy = rDy;
                    }
                }

                if (bestDx !== 0 || bestDy !== 0) {
                    dx = bestDx;
                    dy = bestDy;
                }
            }

            x = nx;
            y = ny;
        }

        return null;
    }
};
