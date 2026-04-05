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

        const scene = new Untangling.Scene(canvas, Untangling.Config.GameConfig);
        console.debug("Game scene initiated");

        console.debug("Init game");

        const gameState = Untangling.Delaunay.initPlanarGraph(Untangling.Config.GameConfig);
        const controls = new Untangling.Controls();
        gameState.gameTimer.outputState = (output => controls.setOutputText(output));

        const logInput = (eventType, e, mouseC, mouseP) => {
            console.debug(
                `Input "${eventType}": at window {x:${e.clientX}, y:${e.clientY}}, at canvas {x:${mouseC.x}, y:${mouseC.y}}, at plane {x:${mouseP.x}, y:${mouseP.y}}`
            );
        };

        canvas.addEventListener('mousedown', (e) => {
            const mouseC = scene.WindowToCanvas(e.clientX, e.clientY);
            const mouseP = scene.CanvasToPlane(mouseC.x, mouseC.y);
            const hitbox = scene.HitRadiusOnPlane();

            logInput('mousedown', e, mouseC, mouseP);
            gameState.selectVertices(mouseP, hitbox);
        });

        canvas.addEventListener('mousemove', (e) => {
            const mouseC = scene.WindowToCanvas(e.clientX, e.clientY);
            const mouseP = scene.CanvasToPlane(mouseC.x, mouseC.y);

            logInput('mousemove', e, mouseC, mouseP);
            gameState.moveSelectedVertices(mouseP)
        });

        canvas.addEventListener('mouseup', () => {
            gameState.freeVertices();
        });

        canvas.addEventListener('mouseleave', () => {
            gameState.freeVertices();
        });

        console.debug("Game initiated");

        const loop = buildGameLoop(gameState, scene);

        console.debug("Starting the game...");
        gameState.gameTimer.start(); 
        loop();
    }

    document.addEventListener("DOMContentLoaded", () => {
        const controls = new Untangling.Controls();

        controls.onStartButtonClick(() => {
            Untangling.Config.GameConfig.verticesCount = controls.getVerticesCount();
            init();
        });
    });
})();