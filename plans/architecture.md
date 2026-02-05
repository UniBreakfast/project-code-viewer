# Project Code Viewer - Architecture Plan

## Overview
A static web application that displays the project's own source files in a code-editor-like interface. The app will have a two-pane layout with a file explorer on the left and a tabbed content viewer on the right.

## Architecture

### File Structure
```
project-root/
|-- viewer/                    # The web app directory
|   |-- index.html            # Main HTML file
|   |-- css/
|   |   `-- styles.css        # Styling for the UI
|   |-- js/
|   |   |-- app.js            # Main application logic
|   |   |-- fileTree.js       # File tree navigation logic
|   |   `-- tabs.js           # Tab management logic
|   |-- data/
|   |   `-- files.json        # Generated file listing and contents
|   `-- lib/
|       `-- prism/            # Prism.js for syntax highlighting
|-- build.py                  # Python script to generate files.json
`-- plans/
    `-- architecture.md       # This file
```

### Key Components

#### 1. Build Script (`build.py`)
- Scans the project directory recursively
- Excludes: `.git`, `node_modules`, `.vscode`, `viewer` (itself), etc.
- Reads file contents and encodes them
- Generates `viewer/data/files.json` with file tree structure

#### 2. HTML Structure (`index.html`)
- Two-pane flexbox layout
- Left pane (25%): File tree sidebar
- Right pane (75%): Tab bar + content area

#### 3. CSS Styling (`styles.css`)
- Dark theme inspired by VS Code
- Resizable panes (optional enhancement)
- Scrollable file tree and content areas
- Tab styling with close buttons

#### 4. JavaScript Modules
- **fileTree.js**: Renders file tree, handles folder expansion/collapse, file selection
- **tabs.js**: Manages open tabs, tab switching, tab closing
- **app.js**: Main controller, coordinates between components

#### 5. Syntax Highlighting
- Uses Prism.js (lightweight, supports many languages)
- Dynamically loads language components based on file extension

## Data Format (files.json)
```json
{
  "files": [
    {
      "path": "src/app.js",
      "name": "app.js",
      "content": "base64-encoded-content",
      "language": "javascript"
    }
  ],
  "tree": {
    "src": {
      "type": "directory",
      "children": {
        "app.js": { "type": "file", "path": "src/app.js" }
      }
    }
  }
}
```

## UI Flow
1. User opens `viewer/index.html` in browser
2. JavaScript loads `files.json`
3. File tree is rendered in left pane
4. User clicks a file → new tab opens in right pane
5. File content displayed with syntax highlighting
6. User can switch between tabs or close them

## Features
- [x] File tree with folder expansion/collapse
- [x] Tabbed file viewing
- [x] Syntax highlighting for common languages
- [x] Dark theme UI
- [x] Responsive layout
- [x] Search/filter files with keyboard shortcuts (Ctrl+F)
- [x] Line numbers
- [x] Enhanced language support (bash, yaml, xml, sql)
