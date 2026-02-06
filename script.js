class CodeViewer {
    constructor() {
        this.files = [];
        this.openTabs = new Map();
        this.activeTab = null;
        this.init();
    }

    async init() {
        await this.loadFiles();
        this.renderFileList();
        this.setupSearch();
        this.setupKeyboardShortcuts();
    }

    async loadFiles() {
        try {
            const response = await fetch('files.json');
            this.files = await response.json();
        } catch (error) {
            console.error('Failed to load files:', error);
            this.files = [];
        }
    }

    renderFileList() {
        const fileList = document.getElementById('file-list');
        fileList.innerHTML = '';

        this.files.forEach(file => {
            const li = document.createElement('li');
            li.className = 'file-item';
            li.title = file; // Show full filename on hover
            li.innerHTML = `
                <span class="file-icon">${this.getFileIcon(file)}</span>
                <span class="file-name">${file}</span>
            `;
            li.addEventListener('click', () => this.openFile(file));
            fileList.appendChild(li);
        });
    }

    getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const icons = {
            'js': '📄', 'ts': '📘', 'html': '🌐', 'css': '🎨',
            'json': '📋', 'md': '📝', 'py': '🐍', 'java': '☕',
            'cpp': '⚙️', 'c': '⚙️', 'php': '🐘', 'rb': '💎',
            'go': '🐹', 'rs': '🦀', 'xml': '📄', 'yml': '📄',
            'yaml': '📄', 'txt': '📄', 'gitignore': '🚫'
        };
        return icons[ext] || '📄';
    }

    async openFile(filename) {
        if (this.openTabs.has(filename)) {
            this.switchToTab(filename);
            return;
        }

        try {
            const response = await fetch(filename);
            if (!response.ok) throw new Error(`Failed to load ${filename}`);
            
            const content = await response.text();
            const language = this.getLanguage(filename);
            
            this.openTabs.set(filename, { content, language });
            this.createTab(filename);
            this.switchToTab(filename);
        } catch (error) {
            console.error('Failed to open file:', error);
            alert(`Failed to open ${filename}`);
        }
    }

    getLanguage(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const languages = {
            'js': 'javascript', 'ts': 'typescript', 'html': 'html',
            'css': 'css', 'json': 'json', 'md': 'markdown',
            'py': 'python', 'java': 'java', 'cpp': 'cpp',
            'c': 'c', 'php': 'php', 'rb': 'ruby', 'go': 'go',
            'rs': 'rust', 'xml': 'xml', 'yml': 'yaml', 'yaml': 'yaml'
        };
        return languages[ext] || 'text';
    }

    createTab(filename) {
        const tabsContainer = document.getElementById('tabs');
        const tab = document.createElement('div');
        tab.className = 'tab';
        tab.dataset.file = filename;
        tab.innerHTML = `
            <span class="file-icon">${this.getFileIcon(filename)}</span>
            <span class="tab-name">${filename}</span>
            <span class="tab-close" onclick="event.stopPropagation(); codeViewer.closeTab('${filename}')">×</span>
        `;
        tab.addEventListener('click', () => this.switchToTab(filename));
        tabsContainer.appendChild(tab);
    }

    switchToTab(filename) {
        // Update tab appearance
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.file === filename);
        });

        // Update file list appearance
        document.querySelectorAll('.file-item').forEach(item => {
            const fileName = item.querySelector('.file-name').textContent;
            item.classList.toggle('active', fileName === filename);
        });

        this.activeTab = filename;
        this.renderFileContent(filename);
    }

    renderFileContent(filename) {
        const editor = document.getElementById('editor');
        const fileData = this.openTabs.get(filename);
        
        if (!fileData) return;

        const { content, language } = fileData;
        const lines = content.split('\n');
        const lineNumbers = lines.map((_, i) => `<div>${i + 1}</div>`).join('');

        editor.innerHTML = `
            <div class="code-container">
                <div class="line-numbers" id="line-numbers">${lineNumbers}</div>
                <div class="code-content" id="code-content">
                    <pre><code class="language-${language}">${this.escapeHtml(content)}</code></pre>
                </div>
            </div>
        `;

        // Synchronize scrolling between line numbers and code content
        const codeContent = document.getElementById('code-content');
        const lineNumbersEl = document.getElementById('line-numbers');
        
        if (codeContent && lineNumbersEl) {
            codeContent.addEventListener('scroll', () => {
                lineNumbersEl.scrollTop = codeContent.scrollTop;
            });
        }

        // Trigger syntax highlighting
        Prism.highlightAll();
    }

    closeTab(filename) {
        this.openTabs.delete(filename);
        
        const tab = document.querySelector(`[data-file="${filename}"]`);
        if (tab) tab.remove();

        if (this.activeTab === filename) {
            const remainingTabs = document.querySelectorAll('.tab');
            if (remainingTabs.length > 0) {
                const nextFile = remainingTabs[0].dataset.file;
                this.switchToTab(nextFile);
            } else {
                this.showWelcome();
            }
        }
    }

    showWelcome() {
        const editor = document.getElementById('editor');
        editor.innerHTML = `
            <div class="welcome">
                <h1>Code Viewer</h1>
                <p>Select a file to view its contents</p>
            </div>
        `;
        this.activeTab = null;
        
        // Clear file list selection
        document.querySelectorAll('.file-item').forEach(item => {
            item.classList.remove('active');
        });
    }

    setupSearch() {
        const searchInput = document.getElementById('search');
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const fileItems = document.querySelectorAll('.file-item');
            
            fileItems.forEach(item => {
                const fileName = item.querySelector('.file-name').textContent.toLowerCase();
                const matches = fileName.includes(query);
                item.style.display = matches ? 'flex' : 'none';
            });
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                document.getElementById('search').focus();
            }
            
            if (e.key === 'Escape') {
                const search = document.getElementById('search');
                if (document.activeElement === search) {
                    search.value = '';
                    search.blur();
                    this.renderFileList();
                }
            }
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the code viewer
const codeViewer = new CodeViewer();