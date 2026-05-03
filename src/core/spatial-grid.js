// Spatial Grid — разбивает видимое поле на квадратные ячейки
var Untangling = Untangling || {};

Untangling.SpatialGrid = (function() {
    class SpatialGrid {
        /**
         * @param {number} cellSize — размер ячейки в координатах плоскости (plane coords)
         */
        constructor(cellSize) {
            this.cellSize = cellSize;
            this.cols = 0;
            this.rows = 0;
            this.originX = 0; // левый верхний угол сетки в plane coords
            this.originY = 0;
        }

        /**
         * Пересчитывает сетку на основе текущих размеров видимой области.
         * @param {Untangling.Scene} scene — сцена с методами преобразования координат
         */
        rebuild(scene) {
            // Получаем границы видимой области в plane-координатах
            const topLeft = scene.CanvasToPlane(0, 0);
            const bottomRight = scene.CanvasToPlane(scene.canvas.width, scene.canvas.height);

            const minX = topLeft.x;
            const minY = topLeft.y;
            const maxX = bottomRight.x;
            const maxY = bottomRight.y;

            // Выравниваем начало сетки по cellSize, чтобы ячейки были «ровными»
            this.originX = Math.floor(minX / this.cellSize) * this.cellSize;
            this.originY = Math.floor(minY / this.cellSize) * this.cellSize;

            // Вычисляем количество столбцов и строк, покрывающих всю видимую область
            this.cols = Math.ceil((maxX - this.originX) / this.cellSize);
            this.rows = Math.ceil((maxY - this.originY) / this.cellSize);
        }

        /**
         * Возвращает массив линий сетки в plane-координатах.
         * Каждая линия — объект { x1, y1, x2, y2 }.
         */
        getGridLines() {
            const lines = [];

            const endX = this.originX + this.cols * this.cellSize;
            const endY = this.originY + this.rows * this.cellSize;

            // Вертикальные линии
            for (let col = 0; col <= this.cols; col++) {
                const x = this.originX + col * this.cellSize;
                lines.push({ x1: x, y1: this.originY, x2: x, y2: endY });
            }

            // Горизонтальные линии
            for (let row = 0; row <= this.rows; row++) {
                const y = this.originY + row * this.cellSize;
                lines.push({ x1: this.originX, y1: y, x2: endX, y2: y });
            }

            return lines;
        }
    }

    return SpatialGrid;
})();
