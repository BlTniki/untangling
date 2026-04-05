// Сущность Edge
var Untangling = Untangling || {};

Untangling.Edge = (function() {
    class Edge {
        /** 
         * @param {Vertex} v1 segment start vertex
         * @param {Vertex} v2 segment end vertex
         */
        constructor(v1, v2) {
            // смещение начала сегмента и конца на радиус хитбокса вершины
            // чтобы при поиске пересечений сегментов 
            this.v1 = v1;
            this.v2 = v2;
            this.isIntersect = false;
            this.ID = `x${v1.x}y${v1.y}x${v2.x}y${v2.y}`;
        }

        toSegment() {
            // смещение начала сегмента и конца на радиус хитбокса вершины
            // чтобы при поиске пересечений сегментов пересечения на концах сегментов не учитывалось
            let r = [this.v2.x - this.v1.x, this.v2.y - this.v1.y]; // вектор перехода из v1 в v2
            let d = 2 * 1E-9; // необходимая длина вектора смещения (EPS)
            let dr = [d*r[0], d*r[1]]; // необходимый вектор смещения
            return [
                [this.v1.x + dr[0], this.v1.y + dr[1]],
                [this.v2.x - dr[0], this.v2.y - dr[1]]
            ]
        }
    }
    
    return Edge;
})();