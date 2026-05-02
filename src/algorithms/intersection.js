// Алгоритмы пересечений
var Untangling = Untangling || {};

Untangling.Intersection = (function() {
    function edgesIntersect(e1, e2) {
        const EPS = 1E-9;
        const det = (a, b, c, d) => a * d - b * c;

        const x1 = e1.v1.x, y1 = e1.v1.y;
        const x2 = e1.v2.x, y2 = e1.v2.y;
        const x3 = e2.v1.x, y3 = e2.v1.y;
        const x4 = e2.v2.x, y4 = e2.v2.y;

        const denom = det(x1 - x2, y1 - y2, x3 - x4, y3 - y4);
        if (Math.abs(denom) < EPS) return false; // параллельны или совпадают

        const t = det(x1 - x3, y1 - y3, x3 - x4, y3 - y4) / denom;
        const u = det(x1 - x3, y1 - y3, x1 - x2, y1 - y2) / denom;

        return t > EPS && t < 1 - EPS && u > EPS && u < 1 - EPS;
    }

    /**
     * Проверяет, есть ли у двух рёбер общая вершина.
     * Рёбра с общей вершиной никогда не пересекаются в классическом смысле.
     */
    function sharesVertex(e1, e2) {
        return e1.v1 === e2.v1 || e1.v1 === e2.v2 ||
               e1.v2 === e2.v1 || e1.v2 === e2.v2;
    }

    /*
     * По сути задачка определения является ли точка внутри круга
     * Круг тут это куда было пользовательское нажатие
     * Где xy это координаты нажатия, а hitbox это радиус круга
    */
    function isVertexHit(x, y, hitbox, vertex) {
        return (vertex.x - x)**2 + (vertex.y - y)**2 <= hitbox**2;
    }
    
    return {
        edgesIntersect: edgesIntersect,
        sharesVertex: sharesVertex,
        isVertexHit: isVertexHit
    };
})();