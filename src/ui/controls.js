// Управление интерфейсом
var Untangling = Untangling || {};

Untangling.Controls = (function() {
    class Controls {
        constructor() {
            this.startButton = document.getElementById("startButton");
            this.textOutput = document.getElementById("textOutput");
            this.canvas = document.querySelector('canvas');
            this.scene = null;
            this.gameState = null;
            this.configEditor = null;
            this.debugOverlay = null;
        }

        onStartButtonClick(callback) {
            this.startButton.addEventListener("click", callback);
        }

        setOutputText(text) {
            this.textOutput.textContent = text;
        }

        setDebugOverlay(debugOverlay) {
            this.debugOverlay = debugOverlay;
        }

        // Initialize configuration editor
        initConfigEditor(gameConfig, theme) {
            this.configEditor = new Untangling.ConfigEditor(gameConfig, theme);
        }

        // Set callback for config changes
        onConfigChange(callback) {
            if (this.configEditor) {
                this.configEditor.setConfigChangeCallback(callback);
            }
        }

        // Инициализация обработки событий мыши
        initMouseEvents(scene, gameState) {
            this.scene = scene;
            this.gameState = gameState;

            this.canvas.addEventListener('mousedown', (e) => {
                const mouseC = this.scene.WindowToCanvas(e.clientX, e.clientY);
                const mouseP = this.scene.CanvasToPlane(mouseC.x, mouseC.y);
                const hitbox = this.scene.HitRadiusOnPlane();

                if (this.debugOverlay) this.debugOverlay.updateInput('mousedown', mouseC, mouseP);
                this.gameState.selectVertices(mouseP, hitbox);
            });

            this.canvas.addEventListener('mousemove', (e) => {
                const mouseC = this.scene.WindowToCanvas(e.clientX, e.clientY);
                const mouseP = this.scene.CanvasToPlane(mouseC.x, mouseC.y);

                if (this.debugOverlay) this.debugOverlay.updateInput('mousemove', mouseC, mouseP);
                this.gameState.moveSelectedVertices(mouseP);
            });

            this.canvas.addEventListener('mouseup', () => {
                this.gameState.freeVertices();
            });

            this.canvas.addEventListener('mouseleave', () => {
                this.gameState.freeVertices();
            });
        }

        // Инициализация обработки тач-событий для смартфонов
        initTouchEvents(scene, gameState) {
            this.scene = scene;
            this.gameState = gameState;

            // Обработчик для получения координат из тач-события
            const getTouchCoordinates = (e) => {
                // Берем первую точку касания
                const touch = e.touches[0] || e.changedTouches[0];
                const clientX = touch.clientX;
                const clientY = touch.clientY;
                
                const mouseC = this.scene.WindowToCanvas(clientX, clientY);
                const mouseP = this.scene.CanvasToPlane(mouseC.x, mouseC.y);
                
                return { clientX, clientY, mouseC, mouseP };
            };

            // Обработчики для тач-событий
            this.canvas.addEventListener('touchstart', (e) => {
                e.preventDefault(); // Предотвращаем стандартное поведение браузера
                const { mouseC, mouseP } = getTouchCoordinates(e);
                const hitbox = this.scene.HitRadiusOnPlane();

                if (this.debugOverlay) this.debugOverlay.updateInput('touchstart', mouseC, mouseP);
                this.gameState.selectVertices(mouseP, hitbox);
            });

            this.canvas.addEventListener('touchmove', (e) => {
                e.preventDefault(); // Предотвращаем стандартное поведение браузера
                const { mouseC, mouseP } = getTouchCoordinates(e);

                if (this.debugOverlay) this.debugOverlay.updateInput('touchmove', mouseC, mouseP);
                this.gameState.moveSelectedVertices(mouseP);
            });

            this.canvas.addEventListener('touchend', () => {
                this.gameState.freeVertices();
            });

            this.canvas.addEventListener('touchcancel', () => {
                this.gameState.freeVertices();
            });
        }
    }
    
    return Controls;
})();