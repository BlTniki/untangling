// Сцена игры
var Untangling = Untangling || {};

Untangling.Scene = (function() {
    class Scene {
        constructor (canvas, theme) {
            this.canvas = canvas;

            canvas.width = canvas.getBoundingClientRect().width;
            canvas.height = canvas.getBoundingClientRect().height;
            this.context = canvas.getContext('2d');

            this.theme = theme;
        }

        /**
         * Вычисляет aspect ratio на основе текущих размеров canvas
         * Всегда возвращает актуальное значение
         */
        get aspectRatio() {
            return this.canvas.width / this.canvas.height;
        }

        /**
         * Получает актуальные границы canvas
         * Всегда возвращает текущее положение и размеры
         */
        get canvasBoundary() {
            return this.canvas.getBoundingClientRect();
        }

        /**
         * Отображение векторов игрового поля [-1, 1] на холст
         * С учетом aspect ratio: квадратное пространство [-1, 1] отображается на центр канваса,
         * а по более длинной стороне координаты могут выходить за пределы [-1, 1]
         */
        PlaneToCanvas(x, y) {
            if (this.aspectRatio >= 1) {
                // Канвас шире, чем выше (горизонтальный)
                // Y остается в [-1, 1], X может выходить за пределы
                return {
                    x: (x / this.aspectRatio + 1) / 2 * this.canvas.width,
                    y: (y + 1) / 2 * this.canvas.height
                }
            } else {
                // Канвас выше, чем шире (вертикальный)
                // X остается в [-1, 1], Y может выходить за пределы
                return {
                    x: (x + 1) / 2 * this.canvas.width,
                    y: (y * this.aspectRatio + 1) / 2 * this.canvas.height
                }
            }
        }

        /**
         * Отображение векторов холста на игровое поле [-1, 1]
         * С учетом aspect ratio: точки могут выходить за пределы [-1, 1]
         */
        CanvasToPlane(x, y) {
            if (this.aspectRatio >= 1) {
                // Канвас шире, чем выше (горизонтальный)
                return {
                    x: (x / this.canvas.width * 2 - 1) * this.aspectRatio,
                    y: y / this.canvas.height * 2 - 1
                };
            } else {
                // Канвас выше, чем шире (вертикальный)
                return {
                    x: x / this.canvas.width * 2 - 1,
                    y: (y / this.canvas.height * 2 - 1) / this.aspectRatio
                };
            }
        }

        /**
         * Отображение векторов Рельного окна на холст
         */
        WindowToCanvas(x, y) {
            return {
                x: x - this.canvasBoundary.x,
                y: y - this.canvasBoundary.y
            }
        }

        /**
         * Возвращает радиус области, попавшие в которую вершины будут считаться попавшими
         */
        HitRadiusOnPlane() {
            return this.CanvasToPlane(
                this.canvas.width / 2 + this.theme.vertex.radius,
                this.canvas.height / 2
            ).x * 1.2
        }

        drawBackground() {
            this.context.fillStyle = this.theme.background.color;
            this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        drawVertices(vertices) {
            vertices.forEach(vertex => {
                let point = this.PlaneToCanvas(vertex.x, vertex.y);

                this.context.beginPath();

                this.context.arc(point.x, point.y, this.theme.vertex.radius, 0, Math.PI*2);
                if (vertex.isHighlighted) {
                    this.context.fillStyle = this.theme.vertexHighlighted.fill;
                } else {
                    this.context.fillStyle = this.theme.vertex.fill;
                }
                this.context.fill();
                this.context.lineWidth = this.theme.vertex.strokeWidth;
                this.context.strokeStyle = vertex.isHighlighted ? this.theme.vertexHighlighted.stroke : this.theme.vertex.stroke;
                this.context.stroke();

                this.context.closePath();
            });
        }

        drawEdges(edges) {
            edges.forEach(edge => {
                let planeSegment = edge.toSegment();
                let windowSegmentStart = this.PlaneToCanvas(planeSegment[0][0], planeSegment[0][1]);
                let windowSegmentEnd = this.PlaneToCanvas(planeSegment[1][0], planeSegment[1][1]);

                this.context.beginPath();
                this.context.moveTo(windowSegmentStart.x, windowSegmentStart.y);
                this.context.lineTo(windowSegmentEnd.x, windowSegmentEnd.y);
                const prevStrokeStyle = this.context.strokeStyle;
                const prevStrokeWidth = this.context.lineWidth;
                if (edge.isIntersect) {
                    this.context.strokeStyle = this.theme.edge.color;
                } else {
                    this.context.strokeStyle = this.theme.edgeResolved.color;
                }
                this.context.lineWidth = this.theme.edge.width;
                this.context.stroke();
                this.context.strokeStyle = prevStrokeStyle;
                this.context.lineWidth = prevStrokeWidth;
                this.context.closePath();
            });
        }
    }

    return Scene;
})();