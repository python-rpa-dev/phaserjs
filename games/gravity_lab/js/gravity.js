const GravitySim = {
    simulate(level, placedNodes) {
        let x = level.ballStart.x;
        let y = level.ballStart.y;
        let dx = level.ballDir.x;
        let dy = level.ballDir.y;
        const grid = this.buildGrid(level, placedNodes);
        const path = [{ x, y }];

        for (let step = 0; step < level.gridSize * level.gridSize * 3; step++) {
            const nx = x + dx;
            const ny = y + dy;

            if (nx < 0 || nx >= level.gridSize || ny < 0 || ny >= level.gridSize) {
                return { result: 'offboard', path };
            }

            if (grid[ny][nx] === 'obstacle') {
                return { result: 'blocked', path };
            }

            if (nx === level.target.x && ny === level.target.y) {
                return { result: 'success', path };
            }

            let attracted = false;
            const attractors = [];
            const repellers = [];

            for (const node of placedNodes) {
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
            path.push({ x, y });
        }

        return { result: 'loop', path };
    },

    buildGrid(level, placedNodes) {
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
        for (const node of placedNodes) {
            if (node.y < level.gridSize && node.x < level.gridSize) {
                grid[node.y][node.x] = 'node';
            }
        }
        return grid;
    }
};
