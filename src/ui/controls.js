// Управление интерфейсом
var Untangling = Untangling || {};

Untangling.Controls = (function() {
    class Controls {
        constructor() {
            this.verticesInput = document.getElementById("verticesInput");
            this.startButton = document.getElementById("startButton");
            this.textOutput = document.getElementById("textOutput");
        }

        onStartButtonClick(callback) {
            this.startButton.addEventListener("click", callback);
        }

        getVerticesCount() {
            return Number(this.verticesInput.value);
        }

        setOutputText(text) {
            this.textOutput.textContent = text;
        }
    }
    
    return Controls;
})();