// Сцена игры - отвечает за координатную систему и преобразования
var Untangling = Untangling || {};

Untangling.Scene = (function() {
    class Scene {
        constructor (canvas, theme) {
            this.canvas = canvas;

            canvas.width = canvas.getBoundingClientRect().width;
            canvas.height = canvas.getBoundingClientRect().height;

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
    }

    return Scene;
})();