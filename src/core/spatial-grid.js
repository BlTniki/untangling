// Spatial Grid — разбивает видимое поле на квадратные ячейки
// и распределяет рёбра по ячейкам через Amanatides & Woo grid traversal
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
            // Map: "col,row" -> Set<Edge>
            this.cells = new Map();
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
         * Очищает все ячейки от рёбер.
         */
        clear() {
            this.cells.clear();
        }

        /**
         * Возвращает ключ ячейки по индексам столбца и строки.
         */
        _cellKey(col, row) {
            return `${col},${row}`;
        }

        /**
         * Преобразует plane-координату в индекс ячейки.
         */
        _toCellCol(x) {
            return Math.floor((x - this.originX) / this.cellSize);
        }

        _toCellRow(y) {
            return Math.floor((y - this.originY) / this.cellSize);
        }

        /**
         * Добавляет ребро в указанную ячейку.
         */
        _addToCell(col, row, edge) {
            // Проверяем, что ячейка в пределах сетки
            if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
                return;
            }
            const key = this._cellKey(col, row);
            if (!this.cells.has(key)) {
                this.cells.set(key, new Set());
            }
            this.cells.get(key).add(edge);
        }

        /**
         * Обход ячеек, через которые проходит отрезок, алгоритмом Amanatides & Woo.
         * Возвращает массив { col, row } — только те ячейки, которые отрезок реально пересекает.
         *
         * @param {number} x1 — начало отрезка (plane coords)
         * @param {number} y1
         * @param {number} x2 — конец отрезка
         * @param {number} y2
         * @returns {Array<{col: number, row: number}>}
         */
        traverseCells(x1, y1, x2, y2) {
            const result = [];

            // Текущая ячейка
            let col = this._toCellCol(x1);
            let row = this._toCellRow(y1);

            // Конечная ячейка
            const endCol = this._toCellCol(x2);
            const endRow = this._toCellRow(y2);

            // Направление луча
            const dx = x2 - x1;
            const dy = y2 - y1;

            // Шаг по сетке: +1 или -1
            const stepCol = dx > 0 ? 1 : (dx < 0 ? -1 : 0);
            const stepRow = dy > 0 ? 1 : (dy < 0 ? -1 : 0);

            // tMaxX — параметрическое t, при котором луч пересекает следующую вертикальную границу
            // tMaxY — аналогично для горизонтальной
            // tDeltaX — приращение t для перехода через одну ячейку по X
            // tDeltaY — аналогично по Y

            let tMaxX, tMaxY, tDeltaX, tDeltaY;

            if (dx !== 0) {
                // Следующая граница ячейки по X
                const nextBoundaryX = stepCol > 0
                    ? this.originX + (col + 1) * this.cellSize
                    : this.originX + col * this.cellSize;
                tMaxX = (nextBoundaryX - x1) / dx;
                tDeltaX = Math.abs(this.cellSize / dx);
            } else {
                tMaxX = Infinity;
                tDeltaX = Infinity;
            }

            if (dy !== 0) {
                const nextBoundaryY = stepRow > 0
                    ? this.originY + (row + 1) * this.cellSize
                    : this.originY + row * this.cellSize;
                tMaxY = (nextBoundaryY - y1) / dy;
                tDeltaY = Math.abs(this.cellSize / dy);
            } else {
                tMaxY = Infinity;
                tDeltaY = Infinity;
            }

            // Добавляем стартовую ячейку
            result.push({ col, row });

            // Защита от бесконечного цикла
            const maxSteps = this.cols + this.rows + 2;
            let steps = 0;

            while ((col !== endCol || row !== endRow) && steps < maxSteps) {
                if (tMaxX < tMaxY) {
                    col += stepCol;
                    tMaxX += tDeltaX;
                } else {
                    row += stepRow;
                    tMaxY += tDeltaY;
                }
                result.push({ col, row });
                steps++;
            }

            return result;
        }

        /**
         * Вставляет ребро в сетку, используя точный обход ячеек (Amanatides & Woo).
         * @param {Edge} edge
         */
        insertEdge(edge) {
            const x1 = edge.v1.x;
            const y1 = edge.v1.y;
            const x2 = edge.v2.x;
            const y2 = edge.v2.y;

            const cells = this.traverseCells(x1, y1, x2, y2);
            for (const cell of cells) {
                this._addToCell(cell.col, cell.row, edge);
            }
        }

        /**
         * Вставляет все рёбра в сетку.
         * @param {Array<Edge>} edges
         */
        insertEdges(edges) {
            this.clear();
            for (const edge of edges) {
                this.insertEdge(edge);
            }
        }

        /**
         * Возвращает Set рёбер в указанной ячейке.
         * @param {number} col
         * @param {number} row
         * @returns {Set<Edge>|null}
         */
        getEdgesInCell(col, row) {
            return this.cells.get(this._cellKey(col, row)) || null;
        }

        /**
         * Возвращает массив занятых ячеек с их координатами в plane-пространстве.
         * Используется для визуальной отладки.
         * @returns {Array<{col: number, row: number, x: number, y: number, size: number, edgeCount: number}>}
         */
        getOccupiedCells() {
            const result = [];
            for (const [key, edges] of this.cells) {
                const [col, row] = key.split(',').map(Number);
                result.push({
                    col,
                    row,
                    x: this.originX + col * this.cellSize,
                    y: this.originY + row * this.cellSize,
                    size: this.cellSize,
                    edgeCount: edges.size
                });
            }
            return result;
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
