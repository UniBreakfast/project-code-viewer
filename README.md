# Project Code Viewer

A static web application that displays project source files in a VS Code-like interface with syntax highlighting, file tree navigation, and tabbed viewing.

## Features

- 📁 **File Tree Explorer** - Navigate through your project structure
- 📑 **Tabbed Interface** - Open multiple files in tabs
- 🎨 **Syntax Highlighting** - Support for 15+ programming languages
- 🔍 **File Search** - Quick search with keyboard shortcuts (Ctrl+F)
- 📊 **Line Numbers** - Easy code navigation
- 📱 **Responsive Design** - Works on desktop and mobile
- 🌙 **Dark Theme** - Easy on the eyes
- 📈 **Status Bar** - File information and statistics

## Quick Start

1. **Generate the file index:**
   ```bash
   python build.py
   ```

2. **Open the viewer:**
   Open `viewer/index.html` in your web browser

## How It Works

1. The `build.py` script scans your project directory
2. It generates a JSON file containing all file contents and structure
3. The web viewer loads this data and presents it in a code editor interface
4. Files are base64-encoded to handle binary content safely

## Keyboard Shortcuts

- `Ctrl+F` (or `Cmd+F`) - Focus search box
- `Escape` - Clear search and unfocus search box

## Supported Languages

The viewer includes syntax highlighting for:
- JavaScript/TypeScript (`.js`, `.ts`, `.jsx`, `.tsx`)
- Python (`.py`)
- HTML/CSS (`.html`, `.css`, `.scss`)
- JSON (`.json`)
- Markdown (`.md`)
- YAML (`.yml`, `.yaml`)
- XML (`.xml`)
- SQL (`.sql`)
- Bash (`.sh`, `.bash`)
- And more...

## Configuration

The build script automatically excludes common directories and file types:

**Excluded Directories:**
- `.git`, `__pycache__`, `node_modules`
- `.venv`, `venv`, `dist`, `build`
- `.pytest_cache`, `.mypy_cache`
- `viewer` (the viewer itself)

**Excluded File Types:**
- Binaries (`.exe`, `.dll`, `.so`)
- Images (`.png`, `.jpg`, `.gif`)
- Archives (`.zip`, `.tar`, `.gz`)
- Large files (>1MB)

## Project Structure

```
project-root/
|-- viewer/                 # Web application
|   |-- index.html         # Main HTML file
|   |-- css/styles.css     # Styling
|   |-- js/               # JavaScript modules
|   |   |-- app.js        # Main application logic
|   |   |-- fileTree.js   # File tree navigation
|   |   `-- tabs.js       # Tab management
|   `-- data/files.json   # Generated file data
|-- build.py              # Build script
|-- plans/               # Documentation
|   `-- architecture.md  # Architecture documentation
`-- README.md           # This file
```

## Browser Compatibility

Works in all modern browsers that support:
- ES6+ JavaScript features
- CSS Grid and Flexbox
- Fetch API

## License

This project is open source and available under the MIT License.