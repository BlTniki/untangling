// Управление интерфейсом
var Untangling = Untangling || {};

Untangling.Controls = (function() {
    class Controls {
        constructor() {
            this.verticesInput = document.getElementById("verticesInput");
            this.startButton = document.getElementById("startButton");
            this.textOutput = document.getElementById("textOutput");
            this.canvas = document.querySelector('canvas');
            this.scene = null;
            this.gameState = null;
        }

        onStartButtonClick(callback) {
            this.startButton.addEventListener("click", callback);
        }

        getVerticesCount() {
            return Number(this.verticesInput.value);
        }

        setOutputText(text) {
            this.textOutput.textContent = text;
        }

        // Инициализация обработки событий мыши
        initMouseEvents(scene, gameState) {
            this.scene = scene;
            this.gameState = gameState;

            const logInput = (eventType, e, mouseC, mouseP) => {
                console.debug(
                    `Input "${eventType}": at window {x:${e.clientX}, y:${e.clientY}}, at canvas {x:${mouseC.x}, y:${mouseC.y}}, at plane {x:${mouseP.x}, y:${mouseP.y}}`
                );
            };

            this.canvas.addEventListener('mousedown', (e) => {
                const mouseC = this.scene.WindowToCanvas(e.clientX, e.clientY);
                const mouseP = this.scene.CanvasToPlane(mouseC.x, mouseC.y);
                const hitbox = this.scene.HitRadiusOnPlane();

                logInput('mousedown', e, mouseC, mouseP);
                this.gameState.selectVertices(mouseP, hitbox);
            });

            this.canvas.addEventListener('mousemove', (e) => {
                const mouseC = this.scene.WindowToCanvas(e.clientX, e.clientY);
                const mouseP = this.scene.CanvasToPlane(mouseC.x, mouseC.y);

                logInput('mousemove', e, mouseC, mouseP);
                this.gameState.moveSelectedVertices(mouseP);
            });

            this.canvas.addEventListener('mouseup', () => {
                this.gameState.freeVertices();
            });

            this.canvas.addEventListener('mouseleave', () => {
                this.gameState.freeVertices();
            });
        }
    }
    
    return Controls;
})();