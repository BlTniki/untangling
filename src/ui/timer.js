// Таймер игры
var Untangling = Untangling || {};

Untangling.Timer = (function() {
    class GameTimer {
        constructor() {
            this.isNoIntersectionAchieved = true;
            this.outputState = (output => {
                console.log(output)
            });
            this.finalOutput = null;
        }

        measureTime() {
            const currentTime = performance.now();
            const elapsedTime = (currentTime - this.startTime) / 1000; // в секундах
            const roundedTime = Math.round(elapsedTime * 10) / 10; // округляем до 0.1
            return roundedTime;
        }

        start() {
            this.startTime = performance.now();
            this.isNoIntersectionAchieved = true;
            this.finalOutput = null;
        }
        
        updateState(countOfIntersections) {
            if (this.isNoIntersectionAchieved) {
                const output = `${countOfIntersections} intersections in ${this.measureTime()} s`;
                this.outputState(output);
                if (countOfIntersections === 0) {
                    this.isNoIntersectionAchieved = false;
                    this.finalOutput = output;
                }
            } else {
                this.outputState(this.finalOutput);
            }
        }
    }
    
    return GameTimer;
})();