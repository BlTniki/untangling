// Рендерер игры - отвечает за отрисовку на Canvas
var Untangling = Untangling || {};

Untangling.Renderer = (function() {
    class Renderer {
        constructor(canvas) {
            this.canvas = canvas;
            this.context = canvas.getContext('2d');
        }

        /**
         * Очищает canvas и рисует фон
         */
        drawBackground(backgroundStyle) {
            this.context.fillStyle = backgroundStyle.color;
            this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        /**
         * Рисует вершину в заданной позиции с заданным стилем
         */
        drawVertex(screenPos, vertexStyle) {
            this.context.beginPath();
            this.context.arc(screenPos.x, screenPos.y, vertexStyle.radius, 0, Math.PI * 2);
            this.context.fillStyle = vertexStyle.fill;
            this.context.fill();
            this.context.lineWidth = vertexStyle.strokeWidth;
            this.context.strokeStyle = vertexStyle.stroke;
            this.context.stroke();
            this.context.closePath();
        }

        /**
         * Рисует ребро между двумя точками с заданным стилем
         */
        drawEdge(startPos, endPos, edgeStyle) {
            this.context.beginPath();
            this.context.moveTo(startPos.x, startPos.y);
            this.context.lineTo(endPos.x, endPos.y);
            this.context.strokeStyle = edgeStyle.color;
            this.context.lineWidth = edgeStyle.width;
            this.context.stroke();
            this.context.closePath();
        }

        /**
         * Сохраняет текущее состояние контекста
         */
        save() {
            this.context.save();
        }

        /**
         * Восстанавливает сохранённое состояние контекста
         */
        restore() {
            this.context.restore();
        }
    }

    return Renderer;
})();