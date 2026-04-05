// Сущность Vertex
var Untangling = Untangling || {};

Untangling.Vertex = (function() {
    class Vertex {
        constructor(x, y, neighbors = null) {
            this.x = x;
            this.y = y;
            if (neighbors == null) {
                this.neighbors = [];
            } else {
                this.neighbors = neighbors;
            }
            this.isHighlighted = false;
        }
    }
    
    return Vertex;
})();