// Основное приложение Untangling
(function() {
    let spatialGrid = null;

    function buildGameLoop(gameState, scene, renderer, debugOverlay) {
        /**
         * Конструктор loop функции с поддержкой deltaTime.
         * requestAnimationFrame передаёт timestamp (DOMHighResTimeStamp) в callback.
         * deltaTime вычисляется как разница между текущим и предыдущим кадром в секундах.
         */
        let lastTime = 0;

        function loop(currentTime) {
            const deltaTime = lastTime === 0 ? 0 : (currentTime - lastTime) / 1000; // секунды
            lastTime = currentTime;

            // Обновление debug overlay (FPS, deltaTime)
            debugOverlay.updatePerformance(deltaTime);

            // Обновление игровой логики
            let intersectCount = gameState.checkIntersections();

            // Рендеринг
            renderer.drawBackground(scene.theme.background);

            // Рисуем сетку (если включена) — чисто визуальная функция
            if (Untangling.Config.GameConfig.showGrid && spatialGrid) {
                // Обновляем содержимое ячеек (рёбра двигаются)
                spatialGrid.insertEdges(gameState.edges);

                const gridLines = spatialGrid.getGridLines();
                renderer.drawGrid(gridLines, scene, scene.theme.grid);

                // Подсвечиваем занятые ячейки
                const occupiedCells = spatialGrid.getOccupiedCells();
                renderer.drawOccupiedCells(occupiedCells, scene, scene.theme.grid);
            }

            // Рисуем рёбра
            gameState.edges.forEach(edge => {
                let planeSegment = edge.toSegment();
                let startPos = scene.PlaneToCanvas(planeSegment[0][0], planeSegment[0][1]);
                let endPos = scene.PlaneToCanvas(planeSegment[1][0], planeSegment[1][1]);

                const edgeStyle = gameState.visualState.getEdgeStyle(edge);
                renderer.drawEdge(startPos, endPos, edgeStyle);
            });

            // Рисуем вершины
            gameState.vertices.forEach(vertex => {
                let point = scene.PlaneToCanvas(vertex.x, vertex.y);
                const vertexStyle = gameState.visualState.getVertexStyle(vertex);
                renderer.drawVertex(point, vertexStyle);
            });

            gameState.gameTimer.updateState(intersectCount);
            requestAnimationFrame(loop);
        }

        return loop;
    }

    function init() {
        console.debug("Init game scene");
        const canvas = document.querySelector('canvas');

        const scene = new Untangling.Scene(canvas, Untangling.Theme.DefaultTheme);

        // Создаём spatial grid (только для визуализации)
        spatialGrid = new Untangling.SpatialGrid(Untangling.Config.GameConfig.gridCellSize);
        spatialGrid.rebuild(scene);

        const renderer = new Untangling.Renderer(canvas);
        const visualState = new Untangling.VisualState(scene.theme);
        console.debug("Game scene, renderer and visual state initiated");

        console.debug("Init game");

        const gameState = Untangling.GraphUtils.initPlanarGraph(Untangling.Config.GameConfig, visualState);
        const controls = new Untangling.Controls();
        gameState.gameTimer.outputState = (output => controls.setOutputText(output));

        // Инициализация обработки событий мыши и тач-событий через Controls
        controls.initMouseEvents(scene, gameState);
        controls.initTouchEvents(scene, gameState);

        console.debug("Game initiated");

        // Инициализация debug overlay
        const debugOverlay = new Untangling.DebugOverlay();
        debugOverlay.setVisible(Untangling.Config.GameConfig.showDebugOverlay);
        controls.setDebugOverlay(debugOverlay);

        window.onresize = function() {
            canvas.width = canvas.getBoundingClientRect().width;
            canvas.height = canvas.getBoundingClientRect().height;
            // Пересчитываем визуальную сетку при изменении размера окна
            if (spatialGrid) {
                spatialGrid.rebuild(scene);
            }
        }

        const loop = buildGameLoop(gameState, scene, renderer, debugOverlay);

        console.debug("Starting the game...");
        gameState.gameTimer.start();
        requestAnimationFrame(loop);
    }

    document.addEventListener("DOMContentLoaded", () => {
        const controls = new Untangling.Controls();

        // Инициализация редактора настроек с GameConfig и Theme
        controls.initConfigEditor(Untangling.Config.GameConfig, Untangling.Theme.DefaultTheme);
        
        // При изменении настроек — перезапускаем игру
        controls.onConfigChange(() => {
            init();
        });

        controls.onStartButtonClick(() => {
            init();
        });

        // Автоматически запускаем игру с настройками по умолчанию
        init();
    });
})();