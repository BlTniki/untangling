// Визуальные состояния сущностей - отдельно от данных
var Untangling = Untangling || {};

Untangling.VisualState = (function() {
    class VisualState {
        constructor(theme) {
            this.theme = theme;
            this.vertexStates = new Map(); // vertex -> состояние
            this.edgeStates = new Map();   // edge -> состояние
        }

        /**
         * Получает стиль для вершины на основе её состояния
         */
        getVertexStyle(vertex) {
            const state = this.vertexStates.get(vertex);
            if (state === 'highlighted') return this.theme.vertexHighlighted;
            return this.theme.vertex;
        }

        /**
         * Получает стиль для ребра на основе его состояния
         */
        getEdgeStyle(edge) {
            const state = this.edgeStates.get(edge);
            if (state === 'resolved') return this.theme.edgeResolved;
            if (state === 'intersecting') return this.theme.edge; // Пересекающиеся рёбра показываем обычным стилем
            // Если состояние не установлено или любое другое - возвращаем обычный стиль
            return this.theme.edge;
        }

        /**
         * Устанавливает состояние для вершины
         */
        setVertexState(vertex, state) {
            this.vertexStates.set(vertex, state);
        }

        /**
         * Устанавливает состояние для ребра
         */
        setEdgeState(edge, state) {
            this.edgeStates.set(edge, state);
        }

        /**
         * Очищает все состояния
         */
        clear() {
            this.vertexStates.clear();
            this.edgeStates.clear();
        }

        /**
         * Очищает состояния вершин
         */
        clearVertices() {
            this.vertexStates.clear();
        }

        /**
         * Очищает состояния рёбер
         */
        clearEdges() {
            this.edgeStates.clear();
        }
    }

    return VisualState;
})();