// Вспомогательные функции
var Untangling = Untangling || {};

Untangling.Helpers = (function() {
    // Вспомогательные функции для работы с Set
    if (!Set.prototype.difference) {
        Set.prototype.difference = function(setB) {
            let difference = new Set(this);
            for (let elem of setB) {
                difference.delete(elem);
            }
            return difference;
        }
    }

    // Экспортируем глобальные утилиты
    function getGlobalDelaunator() {
        if (typeof Delaunator !== 'undefined') {
            return Delaunator;
        }
        throw new Error('Delaunator library not loaded. Make sure utils/delaunator.js is loaded before modules.');
    }
    
    return {
        getGlobalDelaunator: getGlobalDelaunator
    };
})();