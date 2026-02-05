// Tab Manager - Handles tab creation, switching, and closing
class TabManager {
    constructor() {
        this.tabs = [];
        this.activeTabId = null;
        this.tabBar = document.getElementById('tabBar');
        this.contentArea = document.getElementById('contentArea');
    }

    // Get file icon based on extension
    getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const icons = {
            // Programming languages
            'js': '[JS]',
            'mjs': '[JS]', 
            'ts': '[TS]',
            'jsx': '[JSX]',
            'tsx': '[TSX]',
            'py': '[PY]',
            'java': '[JAVA]',
            'c': '[C]',
            'cpp': '[C++]',
            'cs': '[C#]',
            'go': '[GO]',
            'rs': '[RUST]',
            'php': '[PHP]',
            'rb': '[RUBY]',
            'swift': '[SWIFT]',
            'kt': '[KOTLIN]',
            
            // Web technologies
            'html': '[HTML]',
            'htm': '[HTML]',
            'css': '[CSS]',
            'scss': '[SCSS]',
            'sass': '[SASS]',
            'less': '[LESS]',
            
            // Data formats
            'json': '[JSON]',
            'xml': '[XML]',
            'yml': '[YAML]',
            'yaml': '[YAML]',
            'toml': '[TOML]',
            'ini': '[INI]',
            'csv': '[CSV]',
            
            // Documentation
            'md': '[MD]',
            'txt': '[TXT]',
            'pdf': '[PDF]',
            'doc': '[DOC]',
            'docx': '[DOC]',
            
            // Scripts
            'sh': '[SH]',
            'bash': '[BASH]',
            'zsh': '[ZSH]',
            'ps1': '[PS1]',
            'bat': '[BAT]',
            'cmd': '[CMD]',
            
            // Database
            'sql': '[SQL]',
            'db': '[DB]',
            'sqlite': '[DB]',
            
            // Images
            'png': '[IMG]',
            'jpg': '[IMG]',
            'jpeg': '[IMG]',
            'gif': '[IMG]',
            'svg': '[SVG]',
            'ico': '[ICO]',
            'bmp': '[IMG]',
            
            // Archives
            'zip': '[ZIP]',
            'tar': '[TAR]',
            'gz': '[GZ]',
            'rar': '[RAR]',
            '7z': '[7Z]',
            
            // Config files
            'gitignore': '[GIT]',
            'dockerfile': '[DOCKER]',
            'makefile': '[MAKE]',
            'license': '[LIC]',
            'readme': '[README]',
            
            'default': '[FILE]'
        };
        
        // Special handling for files without extensions
        const lowerName = filename.toLowerCase();
        if (lowerName === 'dockerfile') return '[DOCKER]';
        if (lowerName === 'makefile') return '[MAKE]';
        if (lowerName.includes('license')) return '[LIC]';
        if (lowerName.includes('readme')) return '[README]';
        if (lowerName.startsWith('.git')) return '[GIT]';
        
        return icons[ext] || icons['default'];
    }

    // Get Prism language from filename
    getLanguage(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const languages = {
            'js': 'javascript',
            'mjs': 'javascript',
            'ts': 'typescript',
            'jsx': 'javascript',
            'tsx': 'typescript',
            'html': 'html',
            'htm': 'html',
            'css': 'css',
            'scss': 'css',
            'sass': 'css',
            'json': 'json',
            'py': 'python',
            'md': 'markdown',
            'yml': 'yaml',
            'yaml': 'yaml'
        };
        return languages[ext] || '';
    }

    // Create a unique ID for a file path
    getTabId(filePath) {
        return 'tab-' + btoa(filePath).replace(/[^a-zA-Z0-9]/g, '');
    }

    // Check if a tab already exists for a file
    hasTab(filePath) {
        const tabId = this.getTabId(filePath);
        return this.tabs.some(tab => tab.id === tabId);
    }

    // Open a new tab or switch to existing one
    openTab(filePath, fileName, content) {
        const tabId = this.getTabId(filePath);

        // If tab already exists, just activate it
        if (this.hasTab(filePath)) {
            this.activateTab(tabId);
            return;
        }

        // Create new tab
        const tab = {
            id: tabId,
            filePath: filePath,
            fileName: fileName,
            content: content
        };

        this.tabs.push(tab);
        this.renderTab(tab);
        this.activateTab(tabId);
    }

    // Close a tab
    closeTab(tabId, event) {
        if (event) {
            event.stopPropagation();
        }

        const tabIndex = this.tabs.findIndex(tab => tab.id === tabId);
        if (tabIndex === -1) return;

        // Remove from tabs array
        this.tabs.splice(tabIndex, 1);

        // Remove DOM element
        const tabElement = document.getElementById(tabId);
        if (tabElement) {
            tabElement.remove();
        }

        // If we closed the active tab, activate another one
        if (this.activeTabId === tabId) {
            if (this.tabs.length > 0) {
                // Activate the tab at the same index, or the last one
                const newIndex = Math.min(tabIndex, this.tabs.length - 1);
                this.activateTab(this.tabs[newIndex].id);
            } else {
                // No tabs left, show welcome message
                this.activeTabId = null;
                this.showWelcomeMessage();
            }
        }
    }

    // Activate a tab
    activateTab(tabId) {
        // Deactivate current tab
        if (this.activeTabId) {
            const currentTab = document.getElementById(this.activeTabId);
            if (currentTab) {
                currentTab.classList.remove('active');
            }
        }

        // Activate new tab
        const newTab = document.getElementById(tabId);
        if (newTab) {
            newTab.classList.add('active');
            this.activeTabId = tabId;

            // Show content for this tab
            const tab = this.tabs.find(t => t.id === tabId);
            if (tab) {
                this.displayContent(tab);
            }
        }
    }

    // Render a tab element
    renderTab(tab) {
        const tabElement = document.createElement('div');
        tabElement.id = tab.id;
        tabElement.className = 'tab';
        tabElement.onclick = () => this.activateTab(tab.id);

        tabElement.innerHTML = `
            <span class="tab-icon">${this.getFileIcon(tab.fileName)}</span>
            <span class="tab-title">${tab.fileName}</span>
            <span class="tab-close" onclick="tabManager.closeTab('${tab.id}', event)">×</span>
        `;

        this.tabBar.appendChild(tabElement);
    }

    // Display file content
    displayContent(tab) {
        const language = this.getLanguage(tab.fileName);
        
        // Check if this is a binary file
        const file = app.fileData.files.find(f => f.path === tab.filePath);
        const isBinary = file && file.is_binary;
        
        let contentHtml;
        
        if (isBinary) {
            // Display binary file info
            const fileSize = file.size || new Blob([tab.content]).size;
            const fileSizeFormatted = this.formatFileSize(fileSize);
            
            contentHtml = `
                <div class="binary-file-container">
                    <div class="binary-file-info">
                        <h2>[BINARY FILE]</h2>
                        <p><strong>File:</strong> ${tab.fileName}</p>
                        <p><strong>Size:</strong> ${fileSizeFormatted}</p>
                        <p><strong>Type:</strong> ${this.getBinaryFileType(tab.fileName)}</p>
                        <p class="binary-note">This file contains binary data and cannot be displayed as text.</p>
                    </div>
                </div>
            `;
        } else {
            // Generate line numbers for text files
            const lines = tab.content.split('\n');
            const lineNumbers = lines.map((_, index) => index + 1).join('\n');
            
            if (language) {
                // Escape HTML for code display
                const escapedContent = this.escapeHtml(tab.content);
                contentHtml = `
                    <div class="code-container">
                        <div class="line-numbers">${lineNumbers}</div>
                        <pre><code class="language-${language}">${escapedContent}</code></pre>
                    </div>
                `;
            } else {
                // Plain text for unknown file types
                const escapedContent = this.escapeHtml(tab.content);
                contentHtml = `
                    <div class="code-container">
                        <div class="line-numbers">${lineNumbers}</div>
                        <pre><code>${escapedContent}</code></pre>
                    </div>
                `;
            }
        }

        this.contentArea.innerHTML = contentHtml;

        // Update status bar
        this.updateStatusBar(tab, isBinary);

        // Highlight syntax if Prism is available and it's not binary
        if (typeof Prism !== 'undefined' && !isBinary) {
            Prism.highlightAll();
        }
    }

    // Format file size for display
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Get binary file type description
    getBinaryFileType(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const types = {
            'exe': 'Executable',
            'dll': 'Dynamic Link Library',
            'so': 'Shared Object',
            'dylib': 'Dynamic Library',
            'png': 'PNG Image',
            'jpg': 'JPEG Image',
            'jpeg': 'JPEG Image',
            'gif': 'GIF Image',
            'ico': 'Icon',
            'bmp': 'Bitmap Image',
            'pdf': 'PDF Document',
            'zip': 'ZIP Archive',
            'tar': 'TAR Archive',
            'gz': 'GZIP Archive',
            'rar': 'RAR Archive',
            '7z': '7-Zip Archive',
            'mp3': 'MP3 Audio',
            'mp4': 'MP4 Video',
            'avi': 'AVI Video',
            'mov': 'QuickTime Video',
            'pyc': 'Python Bytecode',
            'pyo': 'Python Optimized Bytecode'
        };
        return types[ext] || 'Binary File';
    }

    // Update status bar with file information
    updateStatusBar(tab, isBinary) {
        const statusInfo = document.getElementById('statusInfo');
        if (statusInfo) {
            const file = app.fileData.files.find(f => f.path === tab.filePath);
            const fileSize = file ? file.size : new Blob([tab.content]).size;
            const fileSizeFormatted = this.formatFileSize(fileSize);
            
            if (isBinary) {
                const fileType = this.getBinaryFileType(tab.fileName);
                statusInfo.textContent = `${tab.fileName} • ${fileSizeFormatted} • ${fileType}`;
            } else {
                const lines = tab.content.split('\n');
                const language = this.getLanguage(tab.fileName) || 'Plain Text';
                statusInfo.textContent = `${tab.fileName} • ${lines.length} lines • ${fileSizeFormatted} • ${language}`;
            }
        }
    }

    // Show welcome message when no tabs are open
    showWelcomeMessage() {
        this.contentArea.innerHTML = `
            <div class="welcome-message">
                <h1>Project Code Viewer</h1>
                <p>Select a file from the explorer to view its contents</p>
                <p class="shortcut-hint">Press <kbd>Ctrl+F</kbd> to search files</p>
            </div>
        `;
        
        // Update status bar
        const statusInfo = document.getElementById('statusInfo');
        if (statusInfo) {
            statusInfo.textContent = 'Ready';
        }
    }

    // Escape HTML special characters
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Create global instance
const tabManager = new TabManager();
