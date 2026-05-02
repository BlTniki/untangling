// Основное приложение Untangling
(function() {
    function buildGameLoop(gameState, scene) {
        /**
         * Просто удобный конструктор loop функции,
         * чтобы меньше колдовать с передачей параметров в requestAnimationFrame ()
         */
        function loop() {
            let intersectCount = gameState.checkIntersections();

            scene.drawBackground();

            scene.drawEdges(gameState.edges);
            scene.drawVertices(gameState.vertices);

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
        console.debug("Game scene initiated");

        console.debug("Init game");

        const gameState = Untangling.GraphUtils.initPlanarGraph(Untangling.Config.GameConfig);
        const controls = new Untangling.Controls();
        gameState.gameTimer.outputState = (output => controls.setOutputText(output));

        // Инициализация обработки событий мыши и тач-событий через Controls
        controls.initMouseEvents(scene, gameState);
        controls.initTouchEvents(scene, gameState);

        console.debug("Game initiated");

        const loop = buildGameLoop(gameState, scene);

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