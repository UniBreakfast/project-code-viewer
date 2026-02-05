// Main Application Controller
class App {
    constructor() {
        this.fileData = null;
    }

    // Initialize the application
    async init() {
        try {
            // Load file data
            const response = await fetch('data/files.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.fileData = await response.json();
            
            // Initialize file tree
            fileTreeManager.init(this.fileData);
            
            // Setup keyboard shortcuts
            this.setupKeyboardShortcuts();
            
            // Update initial status
            this.updateInitialStatus();
            
            console.log('Project Code Viewer loaded successfully');
            console.log(`Loaded ${this.fileData.files.length} files`);
            
        } catch (error) {
            console.error('Error loading file data:', error);
            this.showError('Failed to load file data. Please run build.py first.');
        }
    }

    // Setup keyboard shortcuts
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+F or Cmd+F to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                const searchInput = document.getElementById('fileSearch');
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }
            
            // Escape to clear search
            if (e.key === 'Escape') {
                const searchInput = document.getElementById('fileSearch');
                if (searchInput && document.activeElement === searchInput) {
                    searchInput.value = '';
                    searchInput.dispatchEvent(new Event('input'));
                    searchInput.blur();
                }
            }
        });
    }

    // Update initial status
    updateInitialStatus() {
        const statusInfo = document.getElementById('statusInfo');
        if (statusInfo && this.fileData) {
            statusInfo.textContent = `Ready • ${this.fileData.files.length} files indexed`;
        }
    }

    // Show error message
    showError(message) {
        const fileTreeElement = document.getElementById('fileTree');
        if (fileTreeElement) {
            fileTreeElement.innerHTML = `
                <div style="padding: 16px; color: #f48771;">
                    <strong>Error:</strong> ${message}
                </div>
            `;
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    app.init();
});
