// Configuration Editor Module
// Работает с GameConfig (игровые настройки) и Theme (визуальные настройки)
var Untangling = Untangling || {};

Untangling.ConfigEditor = (function() {
    class ConfigEditor {
        constructor(gameConfig, theme) {
            this.gameConfig = gameConfig;
            this.theme = theme;
            this.modal = document.getElementById('configModal');
            this.configButton = document.getElementById('configButton');
            this.closeButton = document.querySelector('.close');
            this.saveButton = document.getElementById('configSave');
            this.cancelButton = document.getElementById('configCancel');
            this.configChangeCallback = null;

            this.init();
        }

        init() {
            // Event listeners
            this.configButton.addEventListener('click', () => this.open());
            this.closeButton.addEventListener('click', () => this.close());
            this.saveButton.addEventListener('click', () => this.save());
            this.cancelButton.addEventListener('click', () => this.close());
            
            // Close modal when clicking outside
            window.addEventListener('click', (event) => {
                if (event.target === this.modal) {
                    this.close();
                }
            });
        }

        open() {
            this.loadCurrentValues();
            this.modal.style.display = 'block';
        }

        close() {
            this.modal.style.display = 'none';
        }

        /**
         * Загружает текущие значения из GameConfig и Theme в форму
         */
        loadCurrentValues() {
            // Игровые настройки
            document.getElementById('configGraphGenerator').value = this.gameConfig.graphGeneratorName;
            document.getElementById('configVerticesCount').value = this.gameConfig.verticesCount;
            document.getElementById('configShowDebug').checked = this.gameConfig.showDebugOverlay;
            document.getElementById('configShowGrid').checked = this.gameConfig.showGrid;

            // Тема: вершины
            document.getElementById('themeVertexRadius').value = this.theme.vertex.radius;
            document.getElementById('themeVertexFill').value = this.rgbToHex(this.theme.vertex.fill);
            document.getElementById('themeVertexStroke').value = this.rgbToHex(this.theme.vertex.stroke);

            // Тема: выделенные вершины
            document.getElementById('themeHighlightedFill').value = this.rgbToHex(this.theme.vertexHighlighted.fill);
            document.getElementById('themeHighlightedStroke').value = this.rgbToHex(this.theme.vertexHighlighted.stroke);

            // Тема: рёбра
            document.getElementById('themeEdgeWidth').value = this.theme.edge.width;
            document.getElementById('themeEdgeColor').value = this.rgbToHex(this.theme.edge.color);
            document.getElementById('themeEdgeResolvedColor').value = this.rgbToHex(this.theme.edgeResolved.color);

            // Тема: фон
            document.getElementById('themeBackgroundColor').value = this.rgbToHex(this.theme.background.color);

            // Тема: сетка
            document.getElementById('themeGridColor').value = this.rgbToHex(this.theme.grid.color);
        }

        /**
         * Сохраняет значения из формы в GameConfig и Theme
         */
        save() {
            // Обновляем игровые настройки
            this.gameConfig.graphGeneratorName = document.getElementById('configGraphGenerator').value;
            this.gameConfig.verticesCount = parseInt(document.getElementById('configVerticesCount').value);
            this.gameConfig.showDebugOverlay = document.getElementById('configShowDebug').checked;
            this.gameConfig.showGrid = document.getElementById('configShowGrid').checked;

            // Обновляем тему: вершины
            const vertexRadius = parseInt(document.getElementById('themeVertexRadius').value);
            this.theme.vertex.radius = vertexRadius;
            this.theme.vertexHighlighted.radius = vertexRadius; // Синхронизируем радиус
            this.theme.vertex.fill = this.hexToRgb(document.getElementById('themeVertexFill').value);
            this.theme.vertex.stroke = this.hexToRgb(document.getElementById('themeVertexStroke').value);

            // Обновляем тему: выделенные вершины
            this.theme.vertexHighlighted.fill = this.hexToRgb(document.getElementById('themeHighlightedFill').value);
            this.theme.vertexHighlighted.stroke = this.hexToRgb(document.getElementById('themeHighlightedStroke').value);

            // Обновляем тему: рёбра
            const edgeWidth = parseInt(document.getElementById('themeEdgeWidth').value);
            this.theme.edge.width = edgeWidth;
            this.theme.edgeResolved.width = edgeWidth; // Синхронизируем толщину
            this.theme.edge.color = this.hexToRgb(document.getElementById('themeEdgeColor').value);
            this.theme.edgeResolved.color = this.hexToRgb(document.getElementById('themeEdgeResolvedColor').value);

            // Обновляем тему: фон
            this.theme.background.color = this.hexToRgb(document.getElementById('themeBackgroundColor').value);

            // Обновляем тему: сетка
            this.theme.grid.color = this.hexToRgb(document.getElementById('themeGridColor').value);

            // Уведомляем о изменении конфигурации
            if (this.configChangeCallback) {
                this.configChangeCallback();
            }
            
            this.close();
        }

        rgbToHex(rgb) {
            // Convert rgb(r, g, b) to hex
            const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
            if (match) {
                const r = parseInt(match[1]).toString(16).padStart(2, '0');
                const g = parseInt(match[2]).toString(16).padStart(2, '0');
                const b = parseInt(match[3]).toString(16).padStart(2, '0');
                return `#${r}${g}${b}`;
            }
            return '#000000';
        }

        hexToRgb(hex) {
            // Convert hex to rgb(r, g, b)
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            if (result) {
                const r = parseInt(result[1], 16);
                const g = parseInt(result[2], 16);
                const b = parseInt(result[3], 16);
                return `rgb(${r}, ${g}, ${b})`;
            }
            return 'rgb(0, 0, 0)';
        }

        setConfigChangeCallback(callback) {
            this.configChangeCallback = callback;
        }
    }

    return ConfigEditor;
})();
