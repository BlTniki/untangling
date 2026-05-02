// Сущность Vertex
var Untangling = Untangling || {};

Untangling.Vertex = (function() {
    let _nextId = 0;

    class Vertex {
        constructor(x, y, neighbors = null) {
            this.id = _nextId++;
            this.x = x;
            this.y = y;
            if (neighbors == null) {
                this.neighbors = [];
            } else {
                this.neighbors = neighbors;
            }
        }
    }
    
    return Vertex;
})();