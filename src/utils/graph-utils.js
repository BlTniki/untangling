// Алгоритмы Делоне
var Untangling = Untangling || {};

Untangling.GraphUtils = (function() {
    function generateDelaunatorPlanarGraph(vertexCount) {
        // Generate random vertices
        const vertices = [];
        const points = [];

        for (let i = 0; i < vertexCount; i++) {
            // Игровое поле -1, 1
            let x = (Math.random() * 2) - 1;
            let y = (Math.random() * 2) - 1;
            const vertex = new Untangling.Vertex(x, y);
            vertices.push(vertex);
            points.push([x, y]);
        }

        // Perform Delaunay triangulation
        const Delaunator = Untangling.Helpers.getGlobalDelaunator();
        const delaunay = Delaunator.from(points);
        const edgesSet = new Set();
        const edges = [];

        // Helper to create unique edge key
        function edgeKey(i, j) {
            return i < j ? `${i}-${j}` : `${j}-${i}`;
        }

        // Extract edges from triangles
        for (let i = 0; i < delaunay.triangles.length; i += 3) {
            const tri = [
                delaunay.triangles[i],
                delaunay.triangles[i + 1],
                delaunay.triangles[i + 2]
            ];

            for (let j = 0; j < 3; j++) {
                const a = tri[j];
                const b = tri[(j + 1) % 3];
                const key = edgeKey(a, b);
                if (!edgesSet.has(key)) {
                    edgesSet.add(key);
                    const edge = new Untangling.Edge(vertices[a], vertices[b]);
                    edges.push(edge);

                    // Add neighbors
                    if (!vertices[a].neighbors.includes(vertices[b])) {
                        vertices[a].neighbors.push(vertices[b]);
                    }
                    if (!vertices[b].neighbors.includes(vertices[a])) {
                        vertices[b].neighbors.push(vertices[a]);
                    }
                }
            }
        }

        return {
            "vertices": vertices,
            "edges": edges
        };
    }

    /**
     * Мешает вершины случайным образом по игровому полю
     * @param {Vertex[]} vertices - массив вершин графа
     */
    function scatterVerticesRandomly(vertices) {
        for (let v of vertices) {
            v.x = Math.random() * 2 - 1;
            v.y = Math.random() * 2 - 1;
        }
    }

    function initDelaunatorPlanarGraph(gameConfig, visualState) {
        let output = generateDelaunatorPlanarGraph(
            gameConfig.verticesCount
        );
        let gameState =  new Untangling.GameState(output.vertices, output.edges, visualState);
        scatterVerticesRandomly(gameState.vertices);
        gameState.markDirty(); // Пересчитать пересечения после перемешивания вершин

        return gameState;
    }

    function initManualGraph(gameConfig, visualState) {
        var v1 = new Untangling.Vertex(-0.5, -0.5);
        var v2 = new Untangling.Vertex(-0.5, 0.5);
        var v3 = new Untangling.Vertex(0.5, -0.5);
        var v4 = new Untangling.Vertex(0.5, 0.5);
        v1.neighbors = [v2, v3, v4];
        v2.neighbors = [v1, v3, v4];
        v3.neighbors = [v1, v2, v4];
        v4.neighbors = [v1, v2, v3];
        var vertices = [v1, v2, v3, v4];

        var edges = [
            new Untangling.Edge(v1, v2),
            new Untangling.Edge(v1, v3),
            new Untangling.Edge(v1, v4),
            new Untangling.Edge(v2, v3),
            new Untangling.Edge(v2, v4),
            new Untangling.Edge(v3, v4)
        ];

        return new Untangling.GameState(vertices, edges, visualState)
    }

    function initPlanarGraph(gameConfig, visualState) {
        if (gameConfig.graphGeneratorName === "manual") {
            return initManualGraph(gameConfig, visualState);
        }
        if (gameConfig.graphGeneratorName === "delaunator") {
            return initDelaunatorPlanarGraph(gameConfig, visualState);
        }
        return initManualGraph(gameConfig, visualState);
    }

    return {
        generateDelaunatorPlanarGraph: generateDelaunatorPlanarGraph,
        scatterVerticesRandomly: scatterVerticesRandomly,
        initDelaunatorPlanarGraph: initDelaunatorPlanarGraph,
        initManualGraph: initManualGraph,
        initPlanarGraph: initPlanarGraph
    };
})();