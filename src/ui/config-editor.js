// Configuration Editor Module
var Untangling = Untangling || {};

Untangling.ConfigEditor = (function() {
    class ConfigEditor {
        constructor(config) {
            this.config = config;
            this.modal = document.getElementById('configModal');
            this.configButton = document.getElementById('configButton');
            this.closeButton = document.querySelector('.close');
            this.saveButton = document.getElementById('configSave');
            this.cancelButton = document.getElementById('configCancel');
            
            
            // Load saved configuration from cookies
            this.loadConfigFromCookies();
            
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
            this.loadCurrentConfig();
            this.modal.style.display = 'block';
        }

        close() {
            this.modal.style.display = 'none';
        }

        loadCurrentConfig() {
            document.getElementById('configGraphGenerator').value = this.config.GameConfig.graphGeneratorName;
            document.getElementById('configVerticesCount').value = this.config.GameConfig.verticesCount;
            document.getElementById('configVertexRadius').value = this.config.GameConfig.vertexRadius;
            document.getElementById('configEdgeWidth').value = this.config.GameConfig.edgeWidth;
            document.getElementById('configBasicVertexColor').value = this.rgbToHex(this.config.GameConfig.basicVertexColor);
            document.getElementById('configHighlightedVertexColor').value = this.rgbToHex(this.config.GameConfig.highlightedVertexColor);
            document.getElementById('configBasicEdgeColor').value = this.rgbToHex(this.config.GameConfig.basicEdgeColor);
            document.getElementById('configHighlightedEdgeColor').value = this.rgbToHex(this.config.GameConfig.highlightedEdgeColor);
            document.getElementById('configBackgroundColor').value = this.rgbToHex(this.config.GameConfig.backgroundColor);
        }

        save() {
            // Update config with new values
            this.config.GameConfig.graphGeneratorName = document.getElementById('configGraphGenerator').value;
            this.config.GameConfig.verticesCount = parseInt(document.getElementById('configVerticesCount').value);
            this.config.GameConfig.vertexRadius = parseInt(document.getElementById('configVertexRadius').value);
            this.config.GameConfig.edgeWidth = parseInt(document.getElementById('configEdgeWidth').value);
            this.config.GameConfig.basicVertexColor = this.hexToRgb(document.getElementById('configBasicVertexColor').value);
            this.config.GameConfig.highlightedVertexColor = this.hexToRgb(document.getElementById('configHighlightedVertexColor').value);
            this.config.GameConfig.basicEdgeColor = this.hexToRgb(document.getElementById('configBasicEdgeColor').value);
            this.config.GameConfig.highlightedEdgeColor = this.hexToRgb(document.getElementById('configHighlightedEdgeColor').value);
            this.config.GameConfig.backgroundColor = this.hexToRgb(document.getElementById('configBackgroundColor').value);

            // Trigger config change event
            this.onConfigChange();
            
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

        onConfigChange() {
            // This will be set by the main application
            if (this.configChangeCallback) {
                this.configChangeCallback();
            }
        }

        setConfigChangeCallback(callback) {
            this.configChangeCallback = callback;
        }
    }

    return ConfigEditor;
})();