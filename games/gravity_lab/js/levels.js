const Levels = {
    data: [
        {
            id: 1,
            gridSize: 6,
            ballStart: { x: 0, y: 2 },
            ballDir: { x: 1, y: 0 },
            target: { x: 5, y: 2 },
            obstacles: [],
            maxMoves: 1,
            grantedNodes: { attractor: 1, repeller: 0 },
            hint: 'Place an attractor at (3, 2) to pull the ball to the target.',
            tutorial: 'Place gravity nodes on the grid. Click a node type below, then click a cell. Press Run to simulate.',
            solution: [
                { type: 'attractor', x: 3, y: 2 }
            ]
        },
        {
            id: 2,
            gridSize: 6,
            ballStart: { x: 0, y: 0 },
            ballDir: { x: 1, y: 0 },
            target: { x: 5, y: 3 },
            obstacles: [],
            maxMoves: 2,
            grantedNodes: { attractor: 2, repeller: 0 },
            hint: 'Use two attractors to bend the ball\'s path downward.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 2, y: 1 },
                { type: 'attractor', x: 4, y: 2 }
            ]
        },
        {
            id: 3,
            gridSize: 7,
            ballStart: { x: 0, y: 0 },
            ballDir: { x: 1, y: 0 },
            target: { x: 6, y: 5 },
            obstacles: [],
            maxMoves: 3,
            grantedNodes: { attractor: 3, repeller: 0 },
            hint: 'Chain three attractors to guide the ball diagonally.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 2, y: 1 },
                { type: 'attractor', x: 4, y: 2 },
                { type: 'attractor', x: 5, y: 4 }
            ]
        },
        {
            id: 4,
            gridSize: 7,
            ballStart: { x: 0, y: 3 },
            ballDir: { x: 1, y: 0 },
            target: { x: 6, y: 3 },
            obstacles: [{ x: 3, y: 2 }, { x: 3, y: 4 }],
            maxMoves: 2,
            grantedNodes: { attractor: 2, repeller: 1 },
            hint: 'The ball passes through (3,3). Use a repeller to push it around the obstacle.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 2, y: 3 },
                { type: 'repeller', x: 4, y: 3 }
            ]
        },
        {
            id: 5,
            gridSize: 8,
            ballStart: { x: 0, y: 0 },
            ballDir: { x: 1, y: 0 },
            target: { x: 7, y: 6 },
            obstacles: [{ x: 3, y: 3 }, { x: 4, y: 4 }],
            maxMoves: 4,
            grantedNodes: { attractor: 2, repeller: 2 },
            hint: 'Repellers can push the ball away from obstacles.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 2, y: 1 },
                { type: 'repeller', x: 4, y: 2 },
                { type: 'attractor', x: 5, y: 4 },
                { type: 'repeller', x: 6, y: 5 }
            ]
        },
        {
            id: 6,
            gridSize: 8,
            ballStart: { x: 0, y: 7 },
            ballDir: { x: 1, y: -1 },
            target: { x: 7, y: 0 },
            obstacles: [{ x: 2, y: 5 }, { x: 4, y: 3 }, { x: 5, y: 2 }],
            maxMoves: 4,
            grantedNodes: { attractor: 2, repeller: 2 },
            hint: 'Navigate through the diagonal obstacle wall.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 1, y: 5 },
                { type: 'repeller', x: 3, y: 4 },
                { type: 'attractor', x: 5, y: 3 },
                { type: 'repeller', x: 6, y: 2 }
            ]
        },
        {
            id: 7,
            gridSize: 8,
            ballStart: { x: 0, y: 4 },
            ballDir: { x: 1, y: 0 },
            target: { x: 7, y: 4 },
            obstacles: [{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 5 }, { x: 2, y: 6 }, { x: 2, y: 7 }],
            maxMoves: 3,
            grantedNodes: { attractor: 2, repeller: 1 },
            hint: 'The wall has a gap at (2,4). Use it wisely.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 1, y: 3 },
                { type: 'attractor', x: 3, y: 4 },
                { type: 'repeller', x: 5, y: 4 }
            ]
        },
        {
            id: 8,
            gridSize: 8,
            ballStart: { x: 0, y: 0 },
            ballDir: { x: 1, y: 0 },
            target: { x: 7, y: 7 },
            obstacles: [{ x: 1, y: 1 }, { x: 3, y: 3 }, { x: 5, y: 5 }],
            maxMoves: 5,
            grantedNodes: { attractor: 3, repeller: 2 },
            hint: 'Three attractors and two repellers give you flexibility.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 2, y: 0 },
                { type: 'repeller', x: 2, y: 2 },
                { type: 'attractor', x: 4, y: 2 },
                { type: 'repeller', x: 4, y: 4 },
                { type: 'attractor', x: 6, y: 5 }
            ]
        },
        {
            id: 9,
            gridSize: 8,
            ballStart: { x: 0, y: 7 },
            ballDir: { x: 1, y: -1 },
            target: { x: 7, y: 0 },
            obstacles: [{ x: 1, y: 6 }, { x: 2, y: 5 }, { x: 5, y: 2 }, { x: 6, y: 1 }],
            maxMoves: 5,
            grantedNodes: { attractor: 3, repeller: 2 },
            hint: 'Two diagonal walls block the direct path.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 3, y: 4 },
                { type: 'repeller', x: 3, y: 3 },
                { type: 'attractor', x: 4, y: 3 },
                { type: 'repeller', x: 5, y: 4 },
                { type: 'attractor', x: 6, y: 3 }
            ]
        },
        {
            id: 10,
            gridSize: 8,
            ballStart: { x: 0, y: 3 },
            ballDir: { x: 1, y: 0 },
            target: { x: 7, y: 4 },
            obstacles: [{ x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 4 }, { x: 2, y: 5 }, { x: 5, y: 2 }, { x: 5, y: 3 }, { x: 5, y: 5 }, { x: 5, y: 6 }],
            maxMoves: 6,
            grantedNodes: { attractor: 3, repeller: 3 },
            hint: 'Both walls have gaps. Thread the ball through them.',
            tutorial: null,
            solution: [
                { type: 'attractor', x: 1, y: 3 },
                { type: 'attractor', x: 3, y: 3 },
                { type: 'repeller', x: 4, y: 2 },
                { type: 'attractor', x: 6, y: 3 },
                { type: 'repeller', x: 3, y: 5 },
                { type: 'attractor', x: 6, y: 5 }
            ]
        }
    ],

    get(id) {
        return this.data.find(l => l.id === id);
    },

    getAll() {
        return this.data;
    }
};
