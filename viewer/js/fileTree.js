// File Tree Manager - Handles rendering and interaction with file tree
class FileTreeManager {
    constructor() {
        this.fileTreeElement = document.getElementById('fileTree');
        this.fileData = null;
        this.expandedFolders = new Set();
        this.selectedFile = null;
        this.searchTerm = '';
        this.filteredFiles = [];
    }

    // Initialize with file data
    init(fileData) {
        this.fileData = fileData;
        this.setupSearch();
        this.render();
    }

    // Setup search functionality
    setupSearch() {
        const searchInput = document.getElementById('fileSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTerm = e.target.value.toLowerCase().trim();
                this.updateFilteredFiles();
                this.render();
            });
        }
    }

    // Update filtered files based on search term
    updateFilteredFiles() {
        if (!this.searchTerm) {
            this.filteredFiles = [];
            return;
        }

        this.filteredFiles = this.fileData.files.filter(file =>
            file.path.toLowerCase().includes(this.searchTerm) ||
            file.name.toLowerCase().includes(this.searchTerm)
        );
    }

    // Get file icon based on type
    getFileIcon(filename, isDirectory) {
        if (isDirectory) {
            return '[DIR]';
        }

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

    // Toggle folder expansion
    toggleFolder(folderPath, event) {
        if (event) {
            event.stopPropagation();
        }

        if (this.expandedFolders.has(folderPath)) {
            this.expandedFolders.delete(folderPath);
        } else {
            this.expandedFolders.add(folderPath);
        }
        this.render();
    }

    // Handle file click
    handleFileClick(filePath, fileName, event) {
        event.stopPropagation();

        // Update selection
        this.selectedFile = filePath;
        this.updateSelection();

        // Find file content and open tab
        const file = this.fileData.files.find(f => f.path === filePath);
        if (file && file.content) {
            try {
                // Decode base64 content
                const decodedContent = atob(file.content);
                tabManager.openTab(filePath, fileName, decodedContent);
            } catch (e) {
                console.error('Error decoding file content:', e);
            }
        }
    }

    // Update visual selection
    updateSelection() {
        const items = this.fileTreeElement.querySelectorAll('.tree-item');
        items.forEach(item => {
            item.classList.remove('selected');
            if (item.dataset.path === this.selectedFile) {
                item.classList.add('selected');
            }
        });
    }

    // Render the file tree
    render() {
        if (!this.fileData || !this.fileData.tree) {
            this.fileTreeElement.innerHTML = '<div style="padding: 16px; color: var(--text-secondary)">No files loaded</div>';
            return;
        }

        this.fileTreeElement.innerHTML = '';

        // If searching, show filtered results
        if (this.searchTerm && this.filteredFiles.length > 0) {
            this.renderSearchResults();
        } else if (this.searchTerm && this.filteredFiles.length === 0) {
            this.fileTreeElement.innerHTML = '<div style="padding: 16px; color: var(--text-secondary)">No files found</div>';
        } else {
            // Show normal tree structure
            this.renderTreeNode(this.fileData.tree, '', 0);
        }
    }

    // Render search results as a flat list
    renderSearchResults() {
        for (const file of this.filteredFiles) {
            const treeItem = document.createElement('div');
            treeItem.className = 'tree-item file';
            treeItem.dataset.path = file.path;
            treeItem.style.paddingLeft = '16px';

            const icon = this.getFileIcon(file.name, false);
            const highlightedPath = this.highlightSearchTerm(file.path, this.searchTerm);

            treeItem.innerHTML = `
                <span class="icon">${icon}</span>
                <span class="label">${highlightedPath}</span>
            `;

            treeItem.onclick = (e) => this.handleFileClick(file.path, file.name, e);
            this.fileTreeElement.appendChild(treeItem);
        }
    }

    // Highlight search term in file path
    highlightSearchTerm(text, searchTerm) {
        if (!searchTerm) return text;

        const regex = new RegExp(`(${searchTerm})`, 'gi');
        return text.replace(regex, '<mark style="background-color: var(--accent-color); color: white; padding: 1px 2px; border-radius: 2px;">$1</mark>');
    }

    // Render a tree node recursively
    renderTreeNode(node, currentPath, depth) {
        // Sort entries: directories first, then files alphabetically
        const entries = Object.entries(node).sort((a, b) => {
            const aIsDir = a[1].type === 'directory';
            const bIsDir = b[1].type === 'directory';
            if (aIsDir && !bIsDir) return -1;
            if (!aIsDir && bIsDir) return 1;
            return a[0].localeCompare(b[0]);
        });

        for (const [name, item] of entries) {
            const itemPath = currentPath ? `${currentPath}/${name}` : name;
            const isDirectory = item.type === 'directory';

            const treeItem = document.createElement('div');
            treeItem.className = `tree-item ${isDirectory ? 'directory' : 'file'}`;
            treeItem.dataset.path = itemPath;
            treeItem.style.paddingLeft = `${12 + (depth * 12)}px`;

            const isExpanded = this.expandedFolders.has(itemPath);
            const icon = isDirectory
                ? (isExpanded ? '▼' : '▶')
                : this.getFileIcon(name, false);

            treeItem.innerHTML = `
                <span class="icon">${icon}</span>
                <span class="label">${name}</span>
            `;

            if (isDirectory) {
                treeItem.classList.add(isExpanded ? 'expanded' : 'collapsed');
                treeItem.onclick = (e) => this.toggleFolder(itemPath, e);

                this.fileTreeElement.appendChild(treeItem);

                // Render children if expanded
                if (isExpanded && item.children) {
                    const childrenContainer = document.createElement('div');
                    childrenContainer.className = 'tree-children';
                    this.fileTreeElement.appendChild(childrenContainer);

                    // Temporarily set element to children container
                    const originalElement = this.fileTreeElement;
                    this.fileTreeElement = childrenContainer;
                    this.renderTreeNode(item.children, itemPath, depth + 1);
                    this.fileTreeElement = originalElement;
                }
            } else {
                treeItem.onclick = (e) => this.handleFileClick(item.path, name, e);
                this.fileTreeElement.appendChild(treeItem);
            }
        }
    }
}

// Create global instance
const fileTreeManager = new FileTreeManager();
