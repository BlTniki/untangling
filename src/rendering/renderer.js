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
         * Рисует сетку spatial grid.
         * @param {Array} lines — массив линий в plane-координатах { x1, y1, x2, y2 }
         * @param {Untangling.Scene} scene — сцена для преобразования координат
         * @param {Object} gridStyle — стиль сетки { color, lineWidth, dashPattern }
         */
        drawGrid(lines, scene, gridStyle) {
            this.context.save();
            this.context.strokeStyle = gridStyle.color;
            this.context.lineWidth = gridStyle.lineWidth;
            this.context.setLineDash(gridStyle.dashPattern);

            lines.forEach(line => {
                const start = scene.PlaneToCanvas(line.x1, line.y1);
                const end = scene.PlaneToCanvas(line.x2, line.y2);

                this.context.beginPath();
                this.context.moveTo(start.x, start.y);
                this.context.lineTo(end.x, end.y);
                this.context.stroke();
            });

            this.context.restore();
        }

        /**
         * Рисует занятые ячейки сетки полупрозрачной заливкой.
         * @param {Array} occupiedCells — массив { x, y, size, edgeCount } в plane-координатах
         * @param {Untangling.Scene} scene — сцена для преобразования координат
         * @param {Object} gridStyle — стиль сетки { color }
         */
        drawOccupiedCells(occupiedCells, scene, gridStyle) {
            this.context.save();
            this.context.fillStyle = gridStyle.color;
            this.context.globalAlpha = 0.15;

            occupiedCells.forEach(cell => {
                const topLeft = scene.PlaneToCanvas(cell.x, cell.y);
                const bottomRight = scene.PlaneToCanvas(cell.x + cell.size, cell.y + cell.size);
                const w = bottomRight.x - topLeft.x;
                const h = bottomRight.y - topLeft.y;
                this.context.fillRect(topLeft.x, topLeft.y, w, h);
            });

            this.context.restore();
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