# HTML Terminal

A static HTML playground with Monaco, Emmet, and a live preview.

From the repository root:

```sh
python3 -m http.server 8000
```

Open **http://localhost:8000/html/**. The GitHub Pages path is `/learn/html/`. Use HTTP or HTTPS so editor workers can load.

- **Files**: tabs display only the filename; the tooltip shows the full path. Click **+** to open the New file dialog, enter a filename or full folder path, and confirm. It suggests the next available `fileN.html`; cancel creates nothing and duplicate paths are rejected. Use Files → right-click a file → Rename to change its name or path. The `.html`, `.htm`, `.css`, or `.js` extension sets the editor language. The rename dialog accepts folder paths such as `pages/home.html`; folders are virtual. Each file has its own content and undo history. The minimal Files explorer shows nested virtual folders. Click a file to open it; right-click → Rename to rename/move it. The explorer starts hidden on each page load or reload; use the sidebar toggle to show or hide it. Right-click a folder or blank area to open the New file dialog with that folder prefilled; right-click a file for Rename, Download, or Delete only. Right-click a folder to delete the entire subtree, with a custom confirmation if any file contains data. Drag a file onto a folder to move it, or onto the Files heading to move it to the root. Name collisions are rejected; references in HTML/CSS/JS are not rewritten. Tab labels are limited to 20 characters with the full path in the tooltip. Tabs only show open files: × closes a tab without deleting its file. The explorer’s delete button appears on hover/focus and confirms before deleting nonempty files; empty files delete immediately.
- **Preview**: the current HTML file renders after 300 ms; Ctrl/⌘ + Enter refreshes immediately. Local stylesheet links and script sources resolve against the HTML file path. Selecting CSS or JavaScript shows a prompt to select an HTML file. Inline `<style>` and `<script>` work too.
- **Media**: Upload adds images to `images/`, sound to `audio/`, and video to `videos/`, automatically avoiding duplicate names. Media tabs show an image or player instead of the code editor. Use right-click → Rename in Files to rename or move a media file; delete it from Files. Media URLs are created inside the sandboxed preview, without enabling same-origin access.
- **Editor**: syntax highlighting, automatic HTML tag/attribute and CSS property/value completion, line numbers, and HTML/CSS Emmet abbreviations. CSS completion works in `.css` files, HTML `<style>` blocks and quoted `style` attributes. Ctrl+Space opens suggestions manually; Tab or Enter accepts a selection. Accept an Emmet suggestion with Tab or Enter. A basic textarea editor remains available if Monaco cannot load.
- **Preview panel**: the monitor icon toggles the preview and divider. Hiding it lets the editor use the full workspace width. The preview retains a browser-style title bar showing the HTML document title, including updates from JavaScript. The three-line menu contains Preview size: Desktop (fills the panel), Tablet (768px), and Mobile (390px). Fixed widths scale down to fit. The selection is saved across reloads. The HTML title becomes the iframe accessible title. Drag the divider, or focus it and use the arrow keys; on narrow screens the editor and preview stack vertically.
- **Console**: captures log/info/warn/error, JavaScript errors, and unhandled rejections. Errors open the console. Each preview refresh clears it; the display is capped at 200 entries.
- **Local saving**: IndexedDB saves code, media Blobs, open tabs, active tab, preview size, and divider position on this browser/origin. Existing localStorage code projects migrate automatically. Reloading restores the workspace; clearing site data removes it. Save errors appear in the footer; ZIP export stays available if storage fails.
- **Project menu**: Open adds `.html`, `.htm`, `.css`, or `.js` files, or restores a project ZIP or legacy files `.json`. Download file exports the current file; Download ZIP exports every code/media file with its folder path. ZIP imports replace the workspace; the initial tab is the first file. Reset clears all files after confirmation.
- **Isolation**: preview runs in an iframe with `sandbox="allow-scripts allow-modals"`, without same-origin access. Preview code cannot access the app's document or localStorage. JavaScript alert(), confirm(), and prompt() dialogs are enabled. Popups and form submissions are not enabled. Console messages are checked against the preview window and its current render token.
- This runs plain browser HTML/CSS/JavaScript. External URLs referenced by a project still need network access. Uploaded media paths resolve relative to the HTML or CSS file. Unmatched relative URLs resolve from the app URL.

Vendored dependencies: Monaco Editor **0.52.2** (`vendor/monaco/LICENSE`) emmet-monaco-es **5.7.0** (`vendor/EMMET-LICENSE`), and fflate **0.8.4** (`vendor/FFLATE-LICENSE`). App and editor assets load locally; there is no build step, backend, or required CDN.

Checks: with Playwright, fflate and Chrome installed, run `NODE_PATH=/path/to/node_modules node html/tests/files.cjs`. Set `CHROME_PATH` if needed. The test starts a local server and checks actual image/audio/video decoding, CSS/JS references, IndexedDB reload, ZIP bytes/paths, close dialogs and storage errors.

Supported uploads: PNG, JPG, GIF, WebP, SVG, AVIF, ICO, BMP; MP3, WAV, OGG, M4A, AAC, FLAC; MP4, WebM, MOV, OGV. Playback depends on browser codec support. CSS `url()`, HTML `src`, `srcset`, and video `poster` resolve workspace media; CSS `@import`, JavaScript module imports and URLs constructed dynamically in JavaScript are not bundled.

Files → right-click a file → Download exports that exact file without opening it or changing the current tab.

Files → right-click → New folder opens a dialog for a folder name or nested path (for example `assets/images/icons`). Empty folders persist across reloads and ZIP export/import. Right-click a folder to create files/subfolders within it or delete the entire subtree.

Autocomplete regression checks: `NODE_PATH=/path/to/node_modules node html/tests/autocomplete.cjs` (requires Playwright and Chrome).

- Trên giao diện mobile/tablet (rộng tối đa 1024px) hoặc thiết bị cảm ứng, chạm **⋯** cạnh file để mở Rename / Download / Delete; cạnh thư mục hoặc tiêu đề Files để tạo file/thư mục. Desktop tiếp tục dùng chuột phải.
