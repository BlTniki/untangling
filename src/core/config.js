// Конфигурация игры
var Untangling = Untangling || {};

Untangling.Config = (function() {
    const EPS = 1E-9;

    const GameConfig = {
        graphGeneratorName: "manual", // manual, delaunator,
        verticesCount: 20,
        vertexRadius: 10,
        basicVertexColor: 'rgb(0, 80, 177)',
        highlightedVertexColor: 'rgb(177, 0, 0)',
        edgeWidth: 2,
        basicEdgeColor: 'rgb(0,0,0)',
        highlightedEdgeColor: 'rgb(223, 216, 0)',
        backgroundColor: 'rgb(255, 255, 255)'
    };

    return {
        EPS: EPS,
        GameConfig: GameConfig
    };
})();