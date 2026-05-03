// Конфигурация игры (только игровая логика)
var Untangling = Untangling || {};

Untangling.Config = (function() {
    const EPS = 1E-9;

    const GameConfig = {
        graphGeneratorName: "delaunator", // manual, delaunator
        verticesCount: 20,
        showDebugOverlay: false
    };

    return {
        EPS: EPS,
        GameConfig: GameConfig
    };
})();