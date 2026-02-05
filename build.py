#!/usr/bin/env python3
"""
Build script for Project Code Viewer

This script scans the project directory and generates a JSON file containing
all file contents and the directory structure, which is used by the viewer.
"""

import os
import json
import base64
from pathlib import Path

# Configuration
PROJECT_ROOT = Path(__file__).parent
VIEWER_DIR = PROJECT_ROOT / 'viewer'
OUTPUT_FILE = VIEWER_DIR / 'data' / 'files.json'

# File size limit (in bytes) - increase to handle larger files
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB limit


def get_language(filename):
    """Get language identifier for syntax highlighting based on file extension."""
    ext = Path(filename).suffix.lower()
    languages = {
        '.js': 'javascript',
        '.mjs': 'javascript',
        '.ts': 'typescript',
        '.jsx': 'javascript',
        '.tsx': 'typescript',
        '.py': 'python',
        '.html': 'html',
        '.htm': 'html',
        '.css': 'css',
        '.scss': 'css',
        '.sass': 'css',
        '.less': 'css',
        '.json': 'json',
        '.md': 'markdown',
        '.xml': 'xml',
        '.yml': 'yaml',
        '.yaml': 'yaml',
        '.sh': 'bash',
        '.bash': 'bash',
        '.zsh': 'bash',
        '.ps1': 'powershell',
        '.bat': 'batch',
        '.cmd': 'batch',
        '.rb': 'ruby',
        '.php': 'php',
        '.java': 'java',
        '.c': 'c',
        '.cpp': 'cpp',
        '.cxx': 'cpp',
        '.cc': 'cpp',
        '.h': 'c',
        '.hpp': 'cpp',
        '.hxx': 'cpp',
        '.cs': 'csharp',
        '.go': 'go',
        '.rs': 'rust',
        '.swift': 'swift',
        '.kt': 'kotlin',
        '.sql': 'sql',
        '.dockerfile': 'docker',
        '.ini': 'ini',
        '.cfg': 'ini',
        '.conf': 'ini',
        '.toml': 'toml',
        '.gitignore': 'gitignore',
        '.gitattributes': 'gitattributes',
        '.txt': 'text',
        '.log': 'text',
        '.csv': 'csv',
        '.tsv': 'csv',
    }
    
    # Handle special filenames
    filename_lower = filename.lower()
    if filename_lower in ['dockerfile', 'makefile', 'rakefile', 'gemfile']:
        return filename_lower
    if filename_lower.startswith('.git'):
        return 'gitconfig'
    
    return languages.get(ext, '')


def should_include_file(filepath, root_path):
    """Check if a file should be included in the viewer."""
    # Include ALL files - no exclusions at all
    
    # Check size to avoid browser issues with extremely large files
    try:
        if os.path.getsize(filepath) > MAX_FILE_SIZE:
            print(f"  Skipping (too large): {filepath}")
            return False
    except OSError:
        return False
    
    return True


def should_include_directory(dirpath):
    """Check if a directory should be included."""
    # Include all directories
    return True


def scan_directory(root_path, current_path=''):
    """Recursively scan directory and build file tree structure."""
    items = {}
    
    try:
        entries = sorted(os.listdir(current_path if current_path else root_path))
    except PermissionError:
        print(f"  Permission denied: {current_path}")
        return items
    
    for entry in entries:
        full_path = os.path.join(current_path if current_path else root_path, entry)
        rel_path = os.path.relpath(full_path, root_path).replace('\\', '/')
        
        if os.path.isdir(full_path):
            if should_include_directory(full_path):
                children = scan_directory(root_path, full_path)
                items[entry] = {
                    'type': 'directory',
                    'children': children
                }
        else:
            if should_include_file(full_path, root_path):
                items[entry] = {
                    'type': 'file',
                    'path': rel_path
                }
    
    return items


def collect_files(root_path):
    """Collect all files and their contents."""
    files = []
    
    for dirpath, dirnames, filenames in os.walk(root_path):
        # Don't filter out any directories - include everything
        
        for filename in filenames:
            filepath = os.path.join(dirpath, filename)
            
            if not should_include_file(filepath, root_path):
                continue
            
            rel_path = os.path.relpath(filepath, root_path).replace('\\', '/')
            
            try:
                with open(filepath, 'rb') as f:
                    content = f.read()
                
                # Encode content as base64
                encoded_content = base64.b64encode(content).decode('utf-8')
                
                file_entry = {
                    'path': rel_path,
                    'name': filename,
                    'content': encoded_content,
                    'language': get_language(filename),
                    'size': len(content),
                    'is_binary': not is_text_file(content)
                }
                
                files.append(file_entry)
                print(f"  Added: {rel_path}")
                
            except Exception as e:
                print(f"  Error reading {filepath}: {e}")
    
    return files


def is_text_file(content):
    """Check if file content is text or binary."""
    if not content:
        return True
    
    # Check for null bytes which indicate binary content
    if b'\x00' in content:
        return False
    
    # Check if content is mostly printable ASCII/UTF-8
    try:
        content.decode('utf-8')
        return True
    except UnicodeDecodeError:
        try:
            content.decode('latin-1')
            # If it decodes as latin-1, check if it's mostly printable
            text = content.decode('latin-1')
            printable_chars = sum(1 for c in text if c.isprintable() or c.isspace())
            return printable_chars / len(text) > 0.7
        except:
            return False


def main():
    """Main function to build the file listing."""
    print("Building Project Code Viewer...")
    print(f"Project root: {PROJECT_ROOT}")
    print()
    
    # Create output directory if it doesn't exist
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    
    # Collect files
    print("Scanning files...")
    files = collect_files(PROJECT_ROOT)
    print(f"\nFound {len(files)} files")
    
    # Build tree structure
    print("\nBuilding file tree...")
    tree = scan_directory(PROJECT_ROOT)
    
    # Create output data
    output_data = {
        'files': files,
        'tree': tree,
        'metadata': {
            'total_files': len(files),
            'project_root': str(PROJECT_ROOT)
        }
    }
    
    # Write to file
    print(f"\nWriting to {OUTPUT_FILE}...")
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(output_data, f, indent=2)
    
    # Get file size
    size_mb = OUTPUT_FILE.stat().st_size / (1024 * 1024)
    
    print()
    print("=" * 50)
    print("Build complete!")
    print(f"Files indexed: {len(files)}")
    print(f"Output size: {size_mb:.2f} MB")
    print(f"Output file: {OUTPUT_FILE}")
    print("=" * 50)
    print()
    print("To view your project, open viewer/index.html in a web browser.")


if __name__ == '__main__':
    main()
