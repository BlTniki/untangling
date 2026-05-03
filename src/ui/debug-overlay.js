// Debug Overlay — отображение FPS, deltaTime и координат ввода
var Untangling = Untangling || {};

Untangling.DebugOverlay = (function() {
    class DebugOverlay {
        constructor() {
            this.overlay = document.getElementById('debugOverlay');
            this.fpsDisplay = document.getElementById('fpsDisplay');
            this.deltaTimeDisplay = document.getElementById('deltaTimeDisplay');
            this.inputDisplay = document.getElementById('inputDisplay');

            this.frameCount = 0;
            this.fpsAccumulator = 0;
        }

        /**
         * Показывает или скрывает overlay
         * @param {boolean} visible
         */
        setVisible(visible) {
            this.overlay.style.display = visible ? 'flex' : 'none';
        }

        /**
         * Обновляет FPS и deltaTime. Вызывается каждый кадр из game loop.
         * Отображение обновляется каждые 10 кадров для стабильности.
         * @param {number} deltaTime — время кадра в секундах
         */
        updatePerformance(deltaTime) {
            this.frameCount++;
            this.fpsAccumulator += deltaTime;

            if (this.frameCount >= 10) {
                const avgDelta = this.fpsAccumulator / this.frameCount;
                const fps = avgDelta > 0 ? (1 / avgDelta) : 0;
                this.fpsDisplay.textContent = 'FPS: ' + Math.round(fps);
                this.deltaTimeDisplay.textContent = 'ΔT: ' + (avgDelta * 1000).toFixed(1) + ' ms';
                this.frameCount = 0;
                this.fpsAccumulator = 0;
            }
        }

        /**
         * Обновляет отображение координат ввода (мышь/тач).
         * @param {string} eventType — тип события (mousedown, mousemove, touchstart и т.д.)
         * @param {{x: number, y: number}} canvasPos — координаты на canvas
         * @param {{x: number, y: number}} planePos — координаты на плоскости
         */
        updateInput(eventType, canvasPos, planePos) {
            this.inputDisplay.textContent =
                eventType +
                ' C:(' + Math.round(canvasPos.x) + ',' + Math.round(canvasPos.y) + ')' +
                ' P:(' + planePos.x.toFixed(2) + ',' + planePos.y.toFixed(2) + ')';
        }
    }

    return DebugOverlay;
})();
