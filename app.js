// Основное приложение Untangling
(function() {
    function buildGameLoop(gameState, scene, renderer) {
        /**
         * Просто удобный конструктор loop функции,
         * чтобы меньше колдовать с передачей параметров в requestAnimationFrame ()
         */
        function loop() {
            let intersectCount = gameState.checkIntersections();

            renderer.drawBackground(scene.theme.background);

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

        window.onresize = function() {
            canvas.width = canvas.getBoundingClientRect().width;
            canvas.height = canvas.getBoundingClientRect().height;
        }

        const scene = new Untangling.Scene(canvas, Untangling.Theme.DefaultTheme);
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

        const loop = buildGameLoop(gameState, scene, renderer);

        console.debug("Starting the game...");
        gameState.gameTimer.start();
        loop();
    }

    document.addEventListener("DOMContentLoaded", () => {
        const controls = new Untangling.Controls();

        // TODO: Update ConfigEditor to work with Theme
        // controls.initConfigEditor(Untangling.Config);
        
        // TODO: Handle configuration changes
        // controls.onConfigChange(() => {
        //     // Restart the game with new configuration
        //     init();
        // });

        controls.onStartButtonClick(() => {
            init();
        });

        // Автоматически запускаем игру с настройками по умолчанию
        init();
    });
})();