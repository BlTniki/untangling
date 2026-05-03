// Тема оформления игры
var Untangling = Untangling || {};

Untangling.Theme = (function() {
    const DefaultTheme = {
        background: {
            color: "rgb(255, 255, 255)"
        },
        vertex: {
            radius: 10,
            fill: "rgb(0, 80, 177)",
            stroke: "rgb(0, 48, 107)",
            strokeWidth: 1
        },
        vertexHighlighted: {
            radius: 10,
            fill: "rgb(177, 0, 0)",
            stroke: "rgb(107, 0, 0)",
            strokeWidth: 1
        },
        edge: {
            width: 2,
            color: "rgb(0, 0, 0)"
        },
        edgeResolved: {
            color: "rgb(223, 216, 0)",
            width: 2
        },
        grid: {
            color: "rgb(200, 200, 200)",
            lineWidth: 1,
            dashPattern: [5, 5]
        }
    };

    return {
        DefaultTheme: DefaultTheme
    };
})();