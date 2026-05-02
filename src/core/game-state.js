// Состояние игры
var Untangling = Untangling || {};

Untangling.GameState = (function() {
    // Полифил Set.prototype.difference
    function setDifference(setA, setB) {
        const difference = new Set(setA);
        for (const elem of setB) {
            difference.delete(elem);
        }
        return difference;
    }

    class GameState {
        constructor(vertices, edges, visualState) {
            this.vertices = vertices;
            this.selectedVertices = [];

            this.gameTimer = new Untangling.Timer();

            this.edges = edges;

            this.edgesMap = {};
            edges.forEach(edge => {
                this.edgesMap[edge.ID] = edge;
            });

            // Маппинг vertex → рёбра для быстрого поиска затронутых рёбер
            this.vertexEdgesMap = new Map();
            edges.forEach(edge => {
                if (!this.vertexEdgesMap.has(edge.v1)) this.vertexEdgesMap.set(edge.v1, []);
                if (!this.vertexEdgesMap.has(edge.v2)) this.vertexEdgesMap.set(edge.v2, []);
                this.vertexEdgesMap.get(edge.v1).push(edge);
                this.vertexEdgesMap.get(edge.v2).push(edge);
            });

            this.intersectEdgeIDs = new Set();
            // Множество пар пересекающихся рёбер: "edgeID1|edgeID2" (отсортированные)
            this._intersectPairs = new Set();
            this.visualState = visualState;
            
            // Dirty-флаг: нужно ли пересчитывать пересечения
            this._dirty = true;
            // Множество вершин, которые были перемещены с последней проверки
            this._movedVertices = new Set();
            
            // Инициализируем все рёбра как resolved (не пересекающиеся)
            this.edges.forEach(edge => {
                this.visualState.setEdgeState(edge, 'resolved');
            });
            
            this.checkIntersections();

            this.prevMouseP = null;
        }

        /**
         * Помечает состояние как требующее полного пересчёта пересечений.
         * Вызывать после внешних изменений координат вершин (например, scatterVerticesRandomly).
         */
        markDirty() {
            this._dirty = true;
            this._movedVertices.clear(); // пустой набор = полный пересчёт
            this._intersectPairs.clear();
        }

        /**
         * Формирует ключ пары рёбер (отсортированный для уникальности)
         */
        _pairKey(edgeID1, edgeID2) {
            return edgeID1 < edgeID2 ? `${edgeID1}|${edgeID2}` : `${edgeID2}|${edgeID1}`;
        }

        /**
         * Полная проверка всех пар рёбер.
         * Используется при инициализации.
         */
        _fullIntersectionCheck() {
            const newIntersectEdgeIDs = new Set();
            const newIntersectPairs = new Set();

            for (let i = 0; i < this.edges.length; i++) {
                for (let j = i + 1; j < this.edges.length; j++) {
                    const e1 = this.edges[i];
                    const e2 = this.edges[j];

                    // Рёбра с общей вершиной не могут пересекаться
                    if (Untangling.Intersection.sharesVertex(e1, e2)) continue;

                    if (Untangling.Intersection.edgesIntersect(e1, e2)) {
                        newIntersectEdgeIDs.add(e1.ID);
                        newIntersectEdgeIDs.add(e2.ID);
                        newIntersectPairs.add(this._pairKey(e1.ID, e2.ID));
                    }
                }
            }

            return { newIntersectEdgeIDs, newIntersectPairs };
        }

        /**
         * Инкрементальная проверка: только рёбра, связанные с перемещёнными вершинами.
         */
        _incrementalIntersectionCheck() {
            // Собираем затронутые рёбра
            const affectedEdges = new Set();
            for (const vertex of this._movedVertices) {
                const edges = this.vertexEdgesMap.get(vertex);
                if (edges) {
                    for (const edge of edges) {
                        affectedEdges.add(edge);
                    }
                }
            }

            // Удаляем все старые пары, в которых участвует хотя бы одно затронутое ребро
            const affectedEdgeIDs = new Set();
            for (const edge of affectedEdges) {
                affectedEdgeIDs.add(edge.ID);
            }

            // Копируем текущие пары и удаляем затронутые
            const newIntersectPairs = new Set(this._intersectPairs);
            for (const pairKey of this._intersectPairs) {
                const [id1, id2] = pairKey.split('|');
                if (affectedEdgeIDs.has(id1) || affectedEdgeIDs.has(id2)) {
                    newIntersectPairs.delete(pairKey);
                }
            }

            // Проверяем каждое затронутое ребро против всех остальных рёбер
            for (const affectedEdge of affectedEdges) {
                for (let j = 0; j < this.edges.length; j++) {
                    const otherEdge = this.edges[j];
                    if (affectedEdge === otherEdge) continue;

                    // Рёбра с общей вершиной не могут пересекаться
                    if (Untangling.Intersection.sharesVertex(affectedEdge, otherEdge)) continue;

                    if (Untangling.Intersection.edgesIntersect(affectedEdge, otherEdge)) {
                        newIntersectPairs.add(this._pairKey(affectedEdge.ID, otherEdge.ID));
                    }
                }
            }

            // Восстанавливаем множество пересекающихся рёбер из пар
            const newIntersectEdgeIDs = new Set();
            for (const pairKey of newIntersectPairs) {
                const [id1, id2] = pairKey.split('|');
                newIntersectEdgeIDs.add(id1);
                newIntersectEdgeIDs.add(id2);
            }

            return { newIntersectEdgeIDs, newIntersectPairs };
        }

        /**
         * Находит все пересечения, обновляет список пересечений и возвращает кол-во пересечений.
         * Использует dirty-флаг и инкрементальную проверку для оптимизации.
         */
        checkIntersections() {
            // Если ничего не двигалось — возвращаем кэшированный результат
            if (!this._dirty) {
                return this.intersectEdgeIDs.size;
            }

            let result;
            if (this._movedVertices.size === 0) {
                // Первый запуск или полный пересчёт
                result = this._fullIntersectionCheck();
            } else {
                // Инкрементальная проверка — только затронутые рёбра
                result = this._incrementalIntersectionCheck();
            }

            const { newIntersectEdgeIDs, newIntersectPairs } = result;

            const toIntersect = setDifference(newIntersectEdgeIDs, this.intersectEdgeIDs);
            const toClear = setDifference(this.intersectEdgeIDs, newIntersectEdgeIDs);
            
            // Обновляем состояния рёбер через VisualState
            toIntersect.forEach(edgeID => this.visualState.setEdgeState(this.edgesMap[edgeID], 'intersecting'));
            toClear.forEach(edgeID => this.visualState.setEdgeState(this.edgesMap[edgeID], 'resolved'));
            
            this.intersectEdgeIDs = newIntersectEdgeIDs;
            this._intersectPairs = newIntersectPairs;

            // Сбрасываем dirty-флаг и очищаем список перемещённых вершин
            this._dirty = false;
            this._movedVertices.clear();

            return this.intersectEdgeIDs.size;
        }

        freeVertices() {
            // Очищаем состояния только выделенных вершин и их соседей
            this.selectedVertices.forEach(vertex => {
                this.visualState.setVertexState(vertex, 'normal');
                vertex.neighbors.forEach(neighborVertex => {
                    this.visualState.setVertexState(neighborVertex, 'normal');
                });
            });
            this.selectedVertices = [];
        }

        selectVertices(mouseP, hitbox) {
            const touchedVertex = this.vertices.filter(v => Untangling.Intersection.isVertexHit(mouseP.x, mouseP.y, hitbox, v))[0];
            if (touchedVertex) {
                this.selectedVertices.push(touchedVertex);
            }

            // highlight selected vertices and their neighbors
            this.selectedVertices.forEach(vertex => {
                this.visualState.setVertexState(vertex, 'highlighted');
                vertex.neighbors.forEach(neighborVertex => {
                    this.visualState.setVertexState(neighborVertex, 'highlighted');
                });
            });

            this.prevMouseP = mouseP;
        }

        moveSelectedVertices(mouseP) {
            if (!this.prevMouseP) {
                return;
            }
            const deltaMouseP = {
                x: mouseP.x - this.prevMouseP.x,
                y: mouseP.y - this.prevMouseP.y,
            }
            this.selectedVertices.forEach(vertex => {
                if (vertex) {
                    vertex.x += deltaMouseP.x;
                    vertex.y += deltaMouseP.y;
                    // Помечаем вершину как перемещённую и ставим dirty-флаг
                    this._dirty = true;
                    this._movedVertices.add(vertex);
                }
            });
            this.prevMouseP = mouseP;
        }
    }
    
    return GameState;
})();