// Состояние игры
var Untangling = Untangling || {};

Untangling.GameState = (function() {
    class GameState {
        constructor(vertices, edges) {
            this.vertices = vertices;
            this.selectedVertices = [];
            this.highlightedVertices = new Set();

            this.gameTimer = new Untangling.Timer();

            this.edges = edges;

            this.edgesMap = {};
            edges.forEach(edge => {
                this.edgesMap[edge.ID] = edge;
            });

            this.intersectEdgeIDs = new Set();
            this.checkIntersections();

            this.prevMouseP = null;
        }

        /**
         * Находит все пересечения, обновляет список пересечений и возвращает кол-во пересечений
         */
        checkIntersections() {
            let newIntersectEdgeIDs = new Set();
            this.edges.forEach(curEdge => {
                this.edges.forEach(otherEdge => {
                    // Проверяем что это два разных ребра и что они пересекаются
                    if (curEdge.ID != otherEdge.ID && Untangling.Intersection.edgesIntersect(curEdge, otherEdge)) {
                        newIntersectEdgeIDs.add(curEdge.ID);
                    }
                });
            });
            
            // Добавляем метод difference для Set если его нет
            if (!Set.prototype.difference) {
                Set.prototype.difference = function(setB) {
                    let difference = new Set(this);
                    for (let elem of setB) {
                        difference.delete(elem);
                    }
                    return difference;
                }
            }
            
            let toIntersect = newIntersectEdgeIDs.difference(this.intersectEdgeIDs);
            let toClear = this.intersectEdgeIDs.difference(newIntersectEdgeIDs);
            toIntersect.forEach(edgeID => this.edgesMap[edgeID].isIntersect = true);
            toClear.forEach(edgeID => this.edgesMap[edgeID].isIntersect = false);
            this.intersectEdgeIDs = newIntersectEdgeIDs;

            return this.intersectEdgeIDs.size;
        }

        freeVertices() {
            this.selectedVertices = [];

            this.highlightedVertices.forEach(vertex => {
                vertex.isHighlighted = false;
            });
            this.highlightedVertices = new Set();
        }

        selectVertices(mouseP, hitbox) {
            const touchedVertex = this.vertices.filter(v => Untangling.Intersection.isVertexHit(mouseP.x, mouseP.y, hitbox, v))[0];
            if (touchedVertex) {
                this.selectedVertices.push(touchedVertex);
            }

            // highlight selected vertices and their neighbors
            this.selectedVertices.forEach(vertex => {
                if (this.highlightedVertices.has(vertex)) {
                    return;
                }
                vertex.isHighlighted = true;
                this.highlightedVertices.add(vertex);
                vertex.neighbors.forEach(neighborVertex => {
                    if (this.highlightedVertices.has(neighborVertex)) {
                        return;
                    }
                    neighborVertex.isHighlighted = true;
                    this.highlightedVertices.add(neighborVertex);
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
                }
            });
            this.prevMouseP = mouseP;
        }
    }
    
    return GameState;
})();