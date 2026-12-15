'use strict';
const $ = id => document.getElementById(id);
const STORAGE_KEY = 'html-terminal-files-v1';
const DEFAULT_HTML = '<!doctype html>\n<html>\n<head><title>My first page</title></head>\n<body><h1>Hello!</h1></body>\n</html>';
let project = {folders:[],files:[{path:'index.html',content:DEFAULT_HTML}],current:0,viewport:'responsive',split:50};
let previewPayload = null;
let editor = null, previewTimer, previewToken = '', consoleLines = 0, saveError = false;
const models = new Map();
const assetURLs = new Map();
let database = null, storageReady = false, saveQueue = Promise.resolve();
function assetURL(file) {
  if (!assetURLs.has(file.blob)) assetURLs.set(file.blob,URL.createObjectURL(file.blob));
  return assetURLs.get(file.blob);
}
function releaseUnusedAssets() {
  const used = new Set(project.files.map(f => f.blob).filter(Boolean));
  for (const [blob,url] of assetURLs) if (!used.has(blob)) { URL.revokeObjectURL(url); assetURLs.delete(blob); }
}
window.addEventListener('pagehide',() => { for (const url of assetURLs.values()) URL.revokeObjectURL(url); assetURLs.clear(); });
function normalizePath(value) {
  const parts = [];
  for (const part of value.trim().replaceAll('\\','/').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop(); else parts.push(part);
  }
  return parts.join('/');
}
function validFiles(files) {
  return Array.isArray(files) && files.length && files.every(f => typeof f?.path === 'string' && normalizePath(f.path) === f.path && (Workspace.isText(f.path) && typeof f.content === 'string' && !f.blob || Workspace.mime(f.path) && f.blob instanceof Blob)) && new Set(files.map(f => f.path.toLowerCase())).size === files.length;
}
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (saved && validFiles(saved.files)) {
    project.folders = ProjectFolders.list(saved.folders);
    project.files = saved.files;
    project.current = Number.isInteger(saved.current) && saved.current >= 0 && saved.current < saved.files.length ? saved.current : 0;
    if (Number.isFinite(saved.split)) project.split = Math.max(25,Math.min(75,saved.split));
  } else {
    const old = JSON.parse(localStorage.getItem('html-terminal-project-v1'));
    if (typeof old?.html === 'string') project.files[0].content = old.html;
  }
} catch { saveError = true; }
project.openFiles = project.files.map(file => file.path);
const collapsedFolders = new Set();
let explorerSignature = null;
let draggedFile = null;
function clearDropTargets() { for (const element of document.querySelectorAll('.drop-target')) element.classList.remove('drop-target'); }
function moveFile(file,folder) {
  const path = folder + file.path.split('/').pop();
  if (path === file.path) return;
  if (ProjectFolders.conflict(project.files,project.folders,path,false,file)) {
    status('This folder already contains a file with that name.',true); return;
  }
  saveCurrent();
  project.openFiles = project.openFiles.map(open => open === file.path ? path : open);
  file.path = path;
  if (folder) collapsedFolders.delete(folder);
  renderTabs(); persist(); renderPreview();
}
function dropFolder(element,folder) {
  element.ondragover = event => {
    if (!draggedFile) return;
    event.preventDefault(); event.stopPropagation(); event.dataTransfer.dropEffect = 'move';
    clearDropTargets(); element.classList.add('drop-target');
  };
  element.ondragleave = event => { if (!element.contains(event.relatedTarget)) element.classList.remove('drop-target'); };
  element.ondrop = event => {
    if (!draggedFile) return;
    event.preventDefault(); event.stopPropagation(); clearDropTargets();
    moveFile(draggedFile,folder); draggedFile = null;
  };
}
dropFolder($('explorer'),'');
dropFolder(document.querySelector('.explorer-heading'),'');
document.querySelector('.explorer-heading').title = 'Drop a file here to move it to the root';
function currentFile() { return project.files[project.current]; }
function openFiles() { return project.openFiles.map(path => project.files.find(file => file.path === path)).filter(Boolean); }
function touchActionButton(label) {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'touch-file-actions'; button.textContent = '...';
  button.setAttribute('aria-label',label); button.setAttribute('aria-haspopup','menu'); button.setAttribute('aria-controls','explorer-menu'); button.setAttribute('aria-expanded','false');
  button.onclick = event => { event.preventDefault(); event.stopPropagation(); showExplorerMenu(button); };
  return button;
}
function renderExplorer() {
  const signature = JSON.stringify([project.files.map(file => file.path),project.folders]);
  if (signature === explorerSignature) {
    for (const button of $('file-tree').querySelectorAll('.explorer-name')) button.setAttribute('aria-current',String(button.title === currentFile()?.path));
    return;
  }
  explorerSignature = signature;
  const root = {folders:new Map(),files:[]};
  for (const path of ProjectFolders.all(project.files,project.folders)) {
    let node = root;
    for (const part of path.split('/').filter(Boolean)) {
      if (!node.folders.has(part)) node.folders.set(part,{folders:new Map(),files:[]});
      node = node.folders.get(part);
    }
  }
  for (const file of project.files) {
    const parts = file.path.split('/'); let folder = root;
    for (const name of parts.slice(0,-1)) {
      if (!folder.folders.has(name)) folder.folders.set(name,{folders:new Map(),files:[]});
      folder = folder.folders.get(name);
    }
    folder.files.push(file);
  }
  function entries(folder,prefix = '') {
    const nodes = [];
    for (const [name,child] of [...folder.folders].sort(([a],[b]) => a.localeCompare(b))) {
      const path = prefix+name+'/', details = document.createElement('details'); details.open = !collapsedFolders.has(path);
      const summary = document.createElement('summary'); summary.textContent = name; summary.append(touchActionButton(`Actions for ${path}`));
      details.dataset.folder = path; dropFolder(details,path);
      details.ontoggle = () => { if (!details.isConnected) return; if (details.open) collapsedFolders.delete(path); else collapsedFolders.add(path); };
      details.append(summary,...entries(child,path)); nodes.push(details);
    }
    for (const file of [...folder.files].sort((a,b) => a.path.localeCompare(b.path))) {
      const row = document.createElement('div'); row.className = 'explorer-file'; row.dataset.path = file.path;
      row.draggable = true;
      row.ondragstart = event => { draggedFile = file; event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain',file.path); };
      row.ondragend = () => { draggedFile = null; clearDropTargets(); };
      const button = document.createElement('button'); button.type = 'button'; button.className = 'explorer-name';
      button.textContent = file.path.split('/').pop(); button.title = file.path;
      button.setAttribute('aria-current',String(file === currentFile()));
      button.onclick = () => selectFile(project.files.indexOf(file));
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'delete-file';
      remove.textContent = '×'; remove.title = `Delete ${file.path}`; remove.setAttribute('aria-label',`Delete ${file.path}`);
      remove.onclick = () => requestCloseFile(file);
      row.append(button,remove,touchActionButton(`Actions for ${file.path}`)); nodes.push(row);
    }
    return nodes;
  }
  $('file-tree').replaceChildren(...entries(root));
}
let explorerContext = {folder:'',file:null};
let contextOrigin = null;
function hideExplorerMenu(restoreFocus = false) {
  $('explorer-menu').hidden = true;
  contextOrigin?.closest('.touch-file-actions')?.setAttribute('aria-expanded','false');
  if (restoreFocus && contextOrigin?.isConnected) contextOrigin.focus();
}
function showExplorerMenu(target,x,y) {
  hideExplorerMenu();
  const row = target.closest('.explorer-file');
  const file = row ? project.files.find(file => file.path === row.dataset.path) : null;
  const folder = file ? file.path.slice(0,file.path.lastIndexOf('/')+1) : target.closest('details[data-folder]')?.dataset.folder || '';
  explorerContext = {folder,file}; contextOrigin = target.closest('.touch-file-actions') || row?.querySelector('.explorer-name') || target.closest('summary') || $('toggle-explorer');
  contextOrigin.closest('.touch-file-actions')?.setAttribute('aria-expanded','true');
  $('context-new-file').hidden = !!file;
  $('context-new-folder').hidden = !!file;
  $('context-rename').hidden = !file;
  $('context-download').hidden = !file;
  $('context-delete').hidden = !file && !folder;
  $('context-delete').textContent = file ? 'Delete file' : 'Delete folder';
  const menu = $('explorer-menu'); menu.hidden = false;
  const rect = contextOrigin.getBoundingClientRect();
  menu.style.left = Math.max(8,Math.min(x ?? rect.left,innerWidth-menu.offsetWidth-8))+'px';
  menu.style.top = Math.max(8,Math.min(y ?? rect.bottom,innerHeight-menu.offsetHeight-8))+'px';
  (file ? $('context-rename') : $('context-new-file')).focus();
}
$('explorer').oncontextmenu = event => { event.preventDefault(); showExplorerMenu(event.target,event.clientX,event.clientY); };
document.querySelector('.explorer-heading').append(touchActionButton('File explorer actions'));
$('context-new-file').onclick = () => { const folder = explorerContext.folder; hideExplorerMenu(); newFile(folder); };
$('context-new-folder').onclick = () => {
  const folder = explorerContext.folder; hideExplorerMenu();
  $('folder-path').value = folder; $('folder-error').textContent = ''; $('folder-path').removeAttribute('aria-invalid');
  $('folder-dialog').showModal(); $('folder-path').focus();
};
$('folder-cancel').onclick = () => $('folder-dialog').close();
$('folder-form').onsubmit = event => {
  event.preventDefault(); const name = normalizePath($('folder-path').value), path = name+'/';
  const error = !name || /[\x00-\x1f]/.test(name) ? 'Enter a folder name or path.' : ProjectFolders.conflict(project.files,project.folders,path,true);
  if (error) { $('folder-error').textContent = error; $('folder-path').setAttribute('aria-invalid','true'); return; }
  project.folders = ProjectFolders.all([], [...project.folders,path]);
  for (const folder of project.folders) if (path.startsWith(folder)) collapsedFolders.delete(folder);
  renderExplorer(); persist(); $('folder-dialog').close();
};
$('context-rename').onclick = () => {
  const file = explorerContext.file; hideExplorerMenu();
  const index = project.files.indexOf(file);
  if (index >= 0) { selectFile(index); renameFile(); }
};
$('context-download').onclick = () => {
  const file = explorerContext.file; hideExplorerMenu();
  if (project.files.includes(file)) downloadFile(file);
};
$('context-delete').onclick = () => {
  const {file,folder} = explorerContext; hideExplorerMenu();
  if (file) requestCloseFile(file);
  else if (folder) requestDeleteFolder(folder);
};
$('explorer-menu').onkeydown = event => {
  if (event.key === 'Escape') { event.preventDefault(); hideExplorerMenu(true); }
  if (event.key === 'Tab') hideExplorerMenu();
  if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
  event.preventDefault();
  const buttons = [...$('explorer-menu').querySelectorAll('button')].filter(button => !button.hidden);
  const index = buttons.indexOf(document.activeElement);
  buttons[event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1 : (index+(event.key === 'ArrowDown' ? 1 : -1)+buttons.length)%buttons.length].focus();
};
document.addEventListener('pointerdown',event => { if (!$('explorer-menu').contains(event.target)) hideExplorerMenu(); });
window.addEventListener('resize',() => hideExplorerMenu());
document.addEventListener('scroll',() => hideExplorerMenu(),true);
$('toggle-explorer').onclick = () => {
  const hidden = !$('explorer').hidden; $('explorer').hidden = hidden;
  $('workbench').classList.toggle('explorer-hidden',hidden);
  $('toggle-explorer').setAttribute('aria-expanded',String(!hidden));
};
function language(file) { return /\.css$/i.test(file.path) ? 'css' : /\.js$/i.test(file.path) ? 'javascript' : 'html'; }
function status(message, error = false) { $('status').textContent = message; $('status').className = error ? 'error' : ''; }
function persist() {
  if (!storageReady) return saveQueue;
  if (!database) { status('Local storage unavailable. Download ZIP to keep your files.',true); return saveQueue; }
  // Transactions enter the queue immediately and retain their own snapshot.
  const snapshot = {...project,folders:[...project.folders],openFiles:[...project.openFiles],files:project.files.map(file => ({...file}))};
  status('Saving…');
  saveQueue = saveQueue.catch(() => {}).then(() => Workspace.save(database,snapshot)).then(() => {
    saveError = false; status('Saved.');
  }).catch(() => { saveError = true; status('Could not save locally. Download ZIP to keep your files.',true); });
  return saveQueue;
}
function readCode() { return editor ? editor.getValue() : $('code').value; }
function saveCurrent() { if (currentFile() && !currentFile().blob) currentFile().content = readCode(); }
function changed() { saveCurrent(); persist(); clearTimeout(previewTimer); previewTimer = setTimeout(renderPreview,300); }
function fileModel(file) {
  if (!models.has(file)) {
    const model = monaco.editor.createModel(file.content,language(file));
    model.onDidChangeContent(() => { file.content = model.getValue(); if (file === currentFile()) changed(); });
    models.set(file,model);
  }
  return models.get(file);
}
function renderTabs() {
  $('file-tabs').replaceChildren(...openFiles().map(file => {
    const index = project.files.indexOf(file);
    const button = document.createElement('button'); button.type = 'button'; button.id = `file-tab-${index}`;
    const filename = file.path.split('/').pop();
    const characters = Array.from(filename);
    button.textContent = characters.length > 20 ? characters.slice(0,19).join('')+'…' : filename;
    button.setAttribute('aria-label',file.path); button.title = file.path; button.setAttribute('role','tab');
    button.setAttribute('aria-controls','editor-panel'); button.setAttribute('aria-selected',String(index === project.current)); button.tabIndex = index === project.current ? 0 : -1;
    button.onclick = () => selectFile(index);
    button.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault(); const opened = openFiles(), n = opened.length, position = opened.indexOf(file);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? n-1 : (position+(e.key === 'ArrowLeft' ? -1 : 1)+n)%n;
      selectFile(project.files.indexOf(opened[next]));
      $(`file-tab-${project.current}`).focus();
    };
    const item = document.createElement('div'); item.className = 'file-tab-item'; item.setAttribute('role','presentation');
    const close = document.createElement('button'); close.type = 'button'; close.className = 'close-file';
    close.setAttribute('aria-label',`Close ${file.path}`); close.title = `Close ${file.path}`;
    close.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m3 3 6 6m0-6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    close.onclick = () => closeTab(file);
    item.append(button,close); return item;
  }));
  updateTabSelection(); renderExplorer();
}
function updateTabSelection() {
  project.files.forEach((file,index) => {
    const tab = $(`file-tab-${index}`); if (!tab) return; tab.setAttribute('aria-selected',String(index === project.current)); tab.tabIndex = index === project.current ? 0 : -1;
    tab.parentElement.classList.toggle('selected',index === project.current);
  });
  $('editor-panel').setAttribute('aria-labelledby',`file-tab-${project.current}`);
  $('code').setAttribute('aria-label',currentFile()?.path || 'Code');
  if (!currentFile()) $('editor-panel').removeAttribute('aria-labelledby');
  for (const button of $('file-tree').querySelectorAll('.explorer-name')) button.setAttribute('aria-current',String(button.title === currentFile()?.path));
  $('download').disabled = !currentFile();
}
function selectFile(index, save = true) {
  if (save) saveCurrent();
  project.current = project.files[index] ? index : -1;
  const file = currentFile();
  const newlyOpened = file && !project.openFiles.includes(file.path);
  if (newlyOpened) project.openFiles.push(file.path);
  $('empty-editor').hidden = !!file;
  if (!file) {
    $('media-view').hidden = $('monaco').hidden = $('code').hidden = true;
    $('media-view').replaceChildren(); editor?.setModel(null);
    renderTabs(); persist(); renderPreview(); return;
  }
  $('media-view').hidden = !file.blob; $('monaco').hidden = !!file.blob || !editor; $('code').hidden = !!file.blob || !!editor;
  $('media-view').replaceChildren();
  if (file.blob) {
    const kind = Workspace.mime(file.path).split('/')[0];
    const media = document.createElement(kind === 'image' ? 'img' : kind);
    media.src = assetURL(file); if (kind === 'image') media.alt = file.path; else media.controls = true;
    const label = document.createElement('p'); label.textContent = `${file.path} · ${(file.blob.size/1024/1024).toFixed(2)} MB`;
    $('media-view').append(media,label);
  } else if (editor) { editor.setModel(fileModel(file)); editor.updateOptions({ariaLabel:file.path}); }
  else $('code').value = file.content;
  if (newlyOpened || $('file-tabs').children.length !== project.openFiles.length) renderTabs(); else updateTabSelection();
  persist(); renderPreview();
}
function closeTab(file) {
  saveCurrent();
  const position = project.openFiles.indexOf(file.path);
  project.openFiles = project.openFiles.filter(path => path !== file.path);
  const next = file === currentFile() ? project.files.findIndex(f => f.path === project.openFiles[Math.min(position,project.openFiles.length-1)]) : project.current;
  selectFile(next,false); renderTabs();
  $(`file-tab-${project.current}`)?.focus();
}
let pendingCloseFile = null, pendingDeleteFolder = null;
function requestCloseFile(file) {
  saveCurrent();
  if (file.blob ? file.blob.size === 0 : file.content.length === 0) { closeFile(file); return; }
  pendingCloseFile = file; pendingDeleteFolder = null;
  $('close-file-title').textContent = 'Delete file?';
  $('confirm-close-file').textContent = 'Delete file';
  $('delete-description').textContent = 'will permanently delete its content.';
  $('close-file-name').textContent = file.path;
  $('close-file-dialog').showModal();
}
$('cancel-close-file').onclick = () => $('close-file-dialog').close();
$('close-file-dialog').addEventListener('close',() => { pendingCloseFile = null; pendingDeleteFolder = null; $(`file-tab-${project.current}`)?.focus(); });
function requestDeleteFolder(folder) {
  saveCurrent();
  const files = project.files.filter(file => file.path.startsWith(folder));
  if (files.every(file => file.blob ? file.blob.size === 0 : file.content.length === 0)) { deleteFiles(files,folder); return; }
  pendingCloseFile = null; pendingDeleteFolder = {files,folder};
  $('close-file-title').textContent = 'Delete folder?';
  $('close-file-name').textContent = folder;
  $('delete-description').textContent = `will permanently delete all ${files.length} files inside, including subfolders.`;
  $('confirm-close-file').textContent = 'Delete folder';
  $('close-file-dialog').showModal();
}
function closeFile(file) { deleteFiles([file]); }
function deleteFiles(files,folder = null) {
  const removed = files.filter(file => project.files.includes(file));
  if (!removed.length && !folder) return;
  saveCurrent(); clearTimeout(previewTimer);
  const selected = currentFile(), paths = new Set(removed.map(file => file.path));
  project.openFiles = project.openFiles.filter(path => !paths.has(path));
  project.files = project.files.filter(file => !removed.includes(file));
  if (folder) project.folders = project.folders.filter(path => !path.startsWith(folder));
  if (!project.files.length) project.files.push({path:'index.html',content:''});
  const next = project.files.indexOf(selected);
  selectFile(next >= 0 ? next : project.files.findIndex(file => file.path === project.openFiles.at(-1)),false);
  for (const file of removed) { models.get(file)?.dispose(); models.delete(file); }
  releaseUnusedAssets(); renderTabs();
  if ($('close-file-dialog').open) $('close-file-dialog').close();
  $(`file-tab-${project.current}`)?.focus();
}
$('confirm-close-file').onclick = () => pendingDeleteFolder ? deleteFiles(pendingDeleteFolder.files,pendingDeleteFolder.folder) : closeFile(pendingCloseFile);
function renameFile() {
  if (!currentFile()) return;
  $('file-path').value = currentFile().path; $('file-path-error').textContent = '';
  $('file-path').removeAttribute('aria-invalid');
  $('rename-file-dialog').showModal(); $('file-path').focus(); $('file-path').select();
}
$('cancel-rename-file').onclick = () => $('rename-file-dialog').close();
$('rename-file-dialog').addEventListener('close',() => $(`file-tab-${project.current}`)?.focus());
$('rename-file-form').onsubmit = e => {
  e.preventDefault();
  const path = normalizePath($('file-path').value);
  const error = !(currentFile().blob ? Workspace.mime(path) : Workspace.isText(path)) ? 'Use a supported extension for this file type.' : project.files.some((f,i) => i !== project.current && f.path.toLowerCase() === path.toLowerCase()) ? 'This file path already exists.' : '';
  const pathError = error || ProjectFolders.conflict(project.files,project.folders,path,false,currentFile());
  if (pathError) { $('file-path-error').textContent = pathError; $('file-path').setAttribute('aria-invalid','true'); $('file-path').focus(); return; }
  saveCurrent();
  project.openFiles = project.openFiles.map(old => old === currentFile().path ? path : old);
  currentFile().path = path;
  if (editor && !currentFile().blob) monaco.editor.setModelLanguage(fileModel(currentFile()),language(currentFile()));
  renderTabs(); persist(); renderPreview(); $('rename-file-dialog').close();
};
function newFile(folder = '') {
  let path = folder + 'index.html';
  let n = 1;
  while (ProjectFolders.conflict(project.files,project.folders,path)) {
    path = `${folder}file${n++}.html`;
  }
  $('new-file-path').value = path;
  $('new-file-error').textContent = ''; $('new-file-path').removeAttribute('aria-invalid');
  $('new-file-dialog').showModal(); $('new-file-path').focus();
  $('new-file-path').setSelectionRange(folder.length,$('new-file-path').value.length-5);
}
$('cancel-new-file').onclick = () => $('new-file-dialog').close();
$('new-file-dialog').addEventListener('close',() => ($(`file-tab-${project.current}`) || $('new-file')).focus());
$('new-file-form').onsubmit = event => {
  event.preventDefault();
  const path = normalizePath($('new-file-path').value);
  const error = !Workspace.isText(path) ? 'Use an .html, .css, or .js extension.' : project.files.some(file => file.path.toLowerCase() === path.toLowerCase()) ? 'This file path already exists.' : '';
  const pathError = error || ProjectFolders.conflict(project.files,project.folders,path);
  if (pathError) { $('new-file-error').textContent = pathError; $('new-file-path').setAttribute('aria-invalid','true'); $('new-file-path').focus(); return; }
  saveCurrent();
  const parts = path.split('/'); let folder = '';
  for (const part of parts.slice(0,-1)) { folder += part+'/'; collapsedFolders.delete(folder); }
  project.files.push({path,content:''}); selectFile(project.files.length-1,false);
  $('new-file-dialog').close();
};
$('new-file').onclick = () => newFile();
$('code').oninput = changed;
$('code').onkeydown = e => {
  if (e.key === 'Tab') { e.preventDefault(); const input = e.target; input.setRangeText('  ', input.selectionStart, input.selectionEnd, 'end'); changed(); }
};
function clearConsole() { consoleLines = 0; $('console-output').replaceChildren(); $('console-count').textContent = ''; }
$('clear-console').onclick = clearConsole;
function previewBridge(token) {
  let previousTitle;
  const sendTitle = () => {
    if (document.title === previousTitle) return;
    previousTitle = document.title;
    parent.postMessage({type:'html-terminal-title', token, text:document.title}, '*');
  };
  new MutationObserver(sendTitle).observe(document.documentElement, {subtree:true,childList:true,characterData:true});
  document.addEventListener('DOMContentLoaded', sendTitle);
  sendTitle();
  const send = (level, args) => {
    const format = value => {
      try {
        if (value instanceof Error) return value.stack || value.message;
        if (typeof value === 'string') return value;
        if (value === undefined) return 'undefined';
        return JSON.stringify(value) ?? String(value);
      } catch { return String(value); }
    };
    parent.postMessage({type:'html-terminal-console', token, level, text:args.map(format).join(' ').slice(0,4000)}, '*');
  };
  for (const level of ['log','info','warn','error']) {
    const original = console[level].bind(console);
    console[level] = (...args) => { send(level,args); original(...args); };
  }
  window.addEventListener('error', e => { send('error', [e.message || 'Script failed to load.', e.lineno ? `Line ${e.lineno}:${e.colno}` : '']); });
  window.addEventListener('unhandledrejection', e => send('error', [e.reason]));
}
function buildDocument(forPreview = false) {
  const file = currentFile() || {path:'index.html',content:'<p>Open an HTML file to preview.</p>'};
  const doc = new DOMParser().parseFromString(!file.blob && language(file) === 'html' ? file.content : '<p>Select an HTML file to preview.</p>', 'text/html');
  const base = new URL(file.path.split('/').map(encodeURIComponent).join('/'),'https://html-terminal.invalid/');
  const lookup = value => {
    try { const url = new URL(value,base); return url.origin === base.origin ? project.files.find(f => f.path === decodeURIComponent(url.pathname.slice(1))) : null; } catch { return null; }
  };
  const resolveAsset = (value,relativeTo = base) => {
    try { const url = new URL(value,relativeTo); const target = url.origin === base.origin && project.files.find(f => f.path === decodeURIComponent(url.pathname.slice(1)));
      return target?.blob ? assetURL(target) + url.hash : value;
    } catch { return value; }
  };
  const rewriteCSS = (text,relativeTo) => text.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/gi,(match,quote,value) => {
    const resolved = resolveAsset(value,relativeTo); return resolved === value ? match : `url("${resolved}")`;
  });
  for (const element of doc.querySelectorAll('[src],[poster],[data]')) {
    if (element.tagName === 'SCRIPT') continue;
    for (const attr of ['src','poster','data']) if (element.hasAttribute(attr)) element.setAttribute(attr,resolveAsset(element.getAttribute(attr)));
  }
  for (const element of doc.querySelectorAll('[srcset]')) {
    // Keep data URLs intact; file candidates can include spaces via %20.
    if (!element.getAttribute('srcset').includes('data:')) element.setAttribute('srcset',element.getAttribute('srcset').split(',').map(candidate => {
      const parts = candidate.trim().split(/\s+/); parts[0] = resolveAsset(parts[0]); return parts.join(' ');
    }).join(', '));
  }
  for (const element of doc.querySelectorAll('[style]')) element.setAttribute('style',rewriteCSS(element.getAttribute('style'),base));
  for (const style of doc.querySelectorAll('style')) style.textContent = rewriteCSS(style.textContent,base);
  for (const link of doc.querySelectorAll('link[rel~="stylesheet"][href]')) {
    const target = lookup(link.getAttribute('href'));
    if (target && language(target) === 'css') {
      const style = doc.createElement('style'); style.textContent = rewriteCSS(target.content,new URL(target.path.split('/').map(encodeURIComponent).join('/'),'https://html-terminal.invalid/')).replace(/<\/style/gi,'\\3C /style');
      if (link.media) style.media = link.media;
      link.replaceWith(style);
    }
  }
  for (const script of doc.querySelectorAll('script[src]')) {
    const target = lookup(script.getAttribute('src'));
    if (target && language(target) === 'javascript') { script.removeAttribute('src'); script.textContent = target.content.replace(/<\/script/gi,'<\\/script'); }
  }
  if (forPreview) setPreviewTitle(doc.title);
  if (!doc.querySelector('meta[charset]')) { const meta = doc.createElement('meta'); meta.setAttribute('charset','utf-8'); doc.head.prepend(meta); }
  if (!doc.querySelector('meta[name="viewport"]')) { const meta = doc.createElement('meta'); meta.name = 'viewport'; meta.content = 'width=device-width, initial-scale=1'; doc.head.append(meta); }
  if (forPreview) {
    const bridge = doc.createElement('script');
    bridge.textContent = `(${previewBridge.toString()})(${JSON.stringify(previewToken)});`;
    doc.head.prepend(bridge);
  }
  return '<!doctype html>\n' + doc.documentElement.outerHTML;
}
function previewLoader(token) {
  window.addEventListener('message',function receive(event) {
    if (event.source !== parent || event.data?.type !== 'html-terminal-document' || event.data.token !== token) return;
    window.removeEventListener('message',receive);
    let html = event.data.html;
    const urls = [];
    for (const asset of event.data.assets) {
      const url = URL.createObjectURL(asset.blob); urls.push(url); html = html.replaceAll(asset.url,url);
    }
    document.open(); document.write(html); document.close();
    window.addEventListener('pagehide',() => urls.forEach(url => URL.revokeObjectURL(url)),{once:true});
  });
  parent.postMessage({type:'html-terminal-ready',token},'*');
}
function renderPreview() {
  clearTimeout(previewTimer); saveCurrent();
  clearConsole(); previewToken = crypto.randomUUID ? crypto.randomUUID() : String(Math.random());
  const html = buildDocument(true);
  previewPayload = {type:'html-terminal-document',token:previewToken,html,assets:[...assetURLs].filter(([,url]) => html.includes(url)).map(([blob,url]) => ({blob,url}))};
  $('preview').srcdoc = '<!doctype html><script>('+previewLoader.toString()+')('+JSON.stringify(previewToken)+');<\/script>';
}
function refreshPreview() { saveCurrent(); persist(); renderPreview(); }
$('toggle-preview').onclick = () => {
  const hidden = !$('preview-panel').hidden;
  $('preview-panel').hidden = hidden; $('splitter').hidden = hidden;
  $('workspace').classList.toggle('preview-hidden',hidden);
  $('toggle-preview').setAttribute('aria-expanded',String(!hidden));
  $('toggle-preview').setAttribute('aria-pressed',String(!hidden));
  $('toggle-preview').title = $('toggle-preview').ariaLabel = hidden ? 'Show preview' : 'Hide preview';
  if (!hidden) requestAnimationFrame(resizePreview);
};
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); refreshPreview(); } });
function setPreviewTitle(text) {
  const title = text.trim().slice(0,1000) || 'Untitled';
  $('preview').title = title;
  $('preview-title').textContent = title; $('preview-title').title = title;
}
window.addEventListener('message', e => {
  if (e.source !== $('preview').contentWindow || e.data?.token !== previewToken) return;
  if (e.data.type === 'html-terminal-ready') { e.source.postMessage(previewPayload,'*'); return; }
  if (typeof e.data.text !== 'string') return;
  if (e.data.type === 'html-terminal-title') { setPreviewTitle(e.data.text); return; }
  if (e.data.type !== 'html-terminal-console' || consoleLines >= 200) return;
  const level = ['error','warn','info','log'].includes(e.data.level) ? e.data.level : 'log';
  const line = document.createElement('div'); line.className = `console-entry ${level}`; line.textContent = e.data.text.slice(0,4000); $('console-output').append(line);
  consoleLines++; $('console-count').textContent = String(consoleLines);
  if (level === 'error') $('console-panel').open = true;
});
function resizePreview() {
  const stage = $('preview-stage');
  const width = project.viewport === 'tablet' ? 768 : project.viewport === 'mobile' ? 390 : stage.clientWidth;
  const scale = Math.min(1, stage.clientWidth / Math.max(1,width));
  const device = $('preview-device');
  device.style.width = width + 'px'; device.style.height = stage.clientHeight / Math.max(.01,scale) + 'px';
  device.style.transform = `scale(${scale})`; device.style.left = Math.max(0,(stage.clientWidth-width*scale)/2) + 'px';
}
function updateViewportMenu() {
  for (const button of document.querySelectorAll('[data-viewport]')) button.setAttribute('aria-checked',String(button.dataset.viewport === project.viewport));
}
for (const button of document.querySelectorAll('[data-viewport]')) button.onclick = () => {
  project.viewport = button.dataset.viewport; updateViewportMenu(); persist(); resizePreview(); $('menu-toggle').focus();
};
updateViewportMenu();
new ResizeObserver(resizePreview).observe($('preview-stage'));
const verticalLayout = matchMedia('(max-width:760px)');
function updateSplit(value, save = false) {
  project.split = Math.max(25,Math.min(75,value));
  $('workspace').style.setProperty('--split', project.split + '%');
  $('splitter').setAttribute('aria-valuenow', String(Math.round(project.split)));
  $('splitter').setAttribute('aria-orientation', verticalLayout.matches ? 'horizontal' : 'vertical');
  if (save) persist();
}
verticalLayout.addEventListener('change', () => updateSplit(project.split));
updateSplit(project.split);
$('splitter').onpointerdown = e => {
  if (e.button !== 0) return;
  e.preventDefault(); const handle = $('splitter'); handle.setPointerCapture(e.pointerId); $('workspace').classList.add('resizing');
  handle.onpointermove = move => {
    const bounds = $('workspace').getBoundingClientRect();
    updateSplit(verticalLayout.matches ? (move.clientY-bounds.top)/bounds.height*100 : (move.clientX-bounds.left)/bounds.width*100);
  };
  const finish = () => {
    $('workspace').classList.remove('resizing');
    handle.onpointermove = handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = null;
    if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
    persist();
  };
  handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = finish;
};
$('splitter').onkeydown = e => {
  const previous = verticalLayout.matches ? 'ArrowUp' : 'ArrowLeft', next = verticalLayout.matches ? 'ArrowDown' : 'ArrowRight';
  if (![previous,next,'Home','End'].includes(e.key)) return;
  e.preventDefault(); updateSplit(e.key === 'Home' ? 25 : e.key === 'End' ? 75 : project.split + (e.key === previous ? -2 : 2),true);
};
function closeMenu(focus = false) { $('project-menu').hidden = true; $('menu-toggle').setAttribute('aria-expanded','false'); if (focus) $('menu-toggle').focus(); }
function openMenu(focus = false) { $('project-menu').hidden = false; $('menu-toggle').setAttribute('aria-expanded','true'); if (focus) $('open').focus(); }
$('menu-toggle').onclick = () => $('project-menu').hidden ? openMenu() : closeMenu();
$('menu-toggle').onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); openMenu(true); } };
$('project-menu').onclick = e => { if (e.target.closest('button')) closeMenu(); };
$('menu-wrap').onkeydown = e => {
  if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
  if (e.key === 'Tab') closeMenu();
  if (e.target === $('menu-toggle') || !['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
  e.preventDefault(); const buttons = [...$('project-menu').querySelectorAll('button')], index = buttons.indexOf(document.activeElement);
  buttons[e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length-1 : (index+(e.key === 'ArrowUp' ? -1 : 1)+buttons.length)%buttons.length].focus();
};
document.addEventListener('click', e => { if (!$('menu-wrap').contains(e.target)) closeMenu(); });
function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text],{type})), link = document.createElement('a'); link.href = url; link.download = filename;
  document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url),1000);
}
function downloadFile(file) {
  if (!file) return;
  saveCurrent();
  download(file.path.split('/').pop(),file.blob || file.content,file.blob?.type || (language(file) === 'html' ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8'));
}
$('download').onclick = () => downloadFile(currentFile());
$('download-project').onclick = async () => {
  try { saveCurrent(); status('Preparing ZIP…'); const data = await Workspace.exportZIP(project); download('project.zip',data,'application/zip'); status('ZIP downloaded.'); }
  catch (error) { status('Could not export ZIP: '+error.message,true); }
};
function replaceFiles(files,folders = []) {
  folders = ProjectFolders.list(folders);
  if (!files.length && folders.length) files = [{path:'index.html',content:''}];
  if (!validFiles(files)) throw Error('Invalid project files or duplicate paths.');
  clearTimeout(previewTimer);
  const oldModels = [...models.values()]; models.clear();
  project.folders = folders;
  project.files = files; project.current = 0; project.openFiles = [files[0].path]; renderTabs(); selectFile(0,false);
  oldModels.forEach(model => model.dispose()); releaseUnusedAssets();
}
$('upload').onclick = () => $('media-files').click();
$('media-files').onchange = async () => {
  const files = [...$('media-files').files]; $('media-files').value = '';
  try {
    saveCurrent();
    const additions = [], used = new Set(project.files.map(f => f.path.toLowerCase()));
    for (const file of files) {
      const type = Workspace.mime(file.name); if (!type) throw Error(`Unsupported media: ${file.name}`);
      const folder = type.startsWith('image/') ? 'images' : type.startsWith('audio/') ? 'audio' : 'videos';
      let path = `${folder}/${file.name}`, n = 2;
      while (used.has(path.toLowerCase())) path = `${folder}/`+file.name.replace(/(\.[^.]+)$/,`-${n++}$1`);
      used.add(path.toLowerCase()); additions.push({path,blob:new Blob([file],{type})});
    }
    project.files.push(...additions);
    if (additions.length) { renderTabs(); selectFile(project.files.length-additions.length,false); await persist(); }
  } catch (error) { status(error.message,true); }
};
$('open').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0]; $('file').value = ''; if (!file) return;
  try {
    saveCurrent();
    if (/\.zip$/i.test(file.name)) { const imported = await Workspace.importZIP(file); replaceFiles(imported.files,imported.folders); return; }
    const content = await Workspace.read(file,'text');
    if (/\.json$/i.test(file.name)) {
      const data = JSON.parse(content);
      if (data.format !== 'html-terminal-files' || data.version !== 1 || !validFiles(data.files)) throw Error('Choose an HTML Terminal files project.');
      replaceFiles(data.files,data.folders);
    } else {
      if (!/\.(html?|css|js)$/i.test(file.name)) throw Error('Choose an HTML, CSS, JavaScript, ZIP, or project JSON file.');
      let path = file.name, n = 2;
      while (project.files.some(f => f.path.toLowerCase() === path.toLowerCase())) path = file.name.replace(/(\.[^.]+)$/,`-${n++}$1`);
      project.files.push({path,content}); selectFile(project.files.length-1,false);
    }
  } catch (error) { status(error.message,true); }
};
$('reset').onclick = () => $('reset-dialog').showModal();
$('cancel-reset').onclick = () => $('reset-dialog').close();
$('reset-dialog').addEventListener('close',() => $('menu-toggle').focus());
$('confirm-reset').onclick = () => {
  replaceFiles([{path:'index.html',content:''}]); clearConsole();
  $('reset-dialog').close();
};
selectFile(project.current,false); resizePreview();
$('workspace').inert = true; $('file-tabs').closest('.toolbar').inert = true;
window.workspaceReady = (async () => {
  try {
    database = await Workspace.openDB();
    const saved = await Workspace.load(database);
    if (saved) {
      if (!validFiles(saved.files)) throw Error('Stored workspace is invalid.');
      const index = Number.isInteger(saved.current) && saved.current >= 0 && saved.current < saved.files.length ? saved.current : 0;
      project.folders = ProjectFolders.list(saved.folders);
      project.files = saved.files; project.current = index;
      project.openFiles = Array.isArray(saved.openFiles) ? [...new Set(saved.openFiles)].filter(path => saved.files.some(f => f.path === path)) : saved.files.map(f => f.path);
      if (!project.openFiles.includes(saved.files[index].path)) project.current = -1;
      if (['responsive','tablet','mobile'].includes(saved.viewport)) project.viewport = saved.viewport;
      updateViewportMenu();
      if (Number.isFinite(saved.split)) updateSplit(saved.split);
      renderTabs(); selectFile(project.current,false); resizePreview();
    }
    storageReady = true; await persist();
  } catch (error) { storageReady = true; database = null; status('Local storage unavailable. Download ZIP to keep your files.',true); }
  finally { $('workspace').inert = false; $('file-tabs').closest('.toolbar').inert = false; }
})();
if (saveError) status('Could not read or save local data. Download your project to keep a copy.',true);
const loader = document.createElement('script'); loader.src = 'vendor/monaco/vs/loader.js';
let editorTimeout;
function fallbackEditor() { clearTimeout(editorTimeout); $('editor-status').textContent = 'Basic editor'; }
loader.onerror = fallbackEditor;
loader.onload = () => {
  window.MonacoEnvironment = {getWorkerUrl:() => new URL('editor-worker.js',location.href).href};
  window.require.config({paths:{vs:'vendor/monaco/vs'}});
  window.require(['vs/editor/editor.main'], async () => {
    try {
      await new Promise((resolve,reject) => window.require(['vs/language/html/htmlMode','vs/language/css/cssMode'],resolve,reject));
      clearTimeout(editorTimeout);
      enableEmbeddedCSS(monaco);
      $('monaco').hidden = false;
      editor = monaco.editor.create($('monaco'),{model:!currentFile() || currentFile().blob ? null : fileModel(currentFile()),theme:'vs-dark',automaticLayout:true,fontSize:15,lineHeight:25,fontFamily:'Menlo, Monaco, monospace',minimap:{enabled:false},tabSize:2,insertSpaces:true,padding:{top:16,bottom:16},scrollBeyondLastLine:false,lineNumbersMinChars:3,wordWrap:'on',renderLineHighlight:'none',occurrencesHighlight:'off',selectionHighlight:false,matchBrackets:'never',ariaLabel:currentFile()?.path || 'Code',quickSuggestions:{other:true,comments:false,strings:true},suggestOnTriggerCharacters:true,quickSuggestionsDelay:100,acceptSuggestionOnEnter:'on',snippetSuggestions:'inline',tabCompletion:'on'});
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => refreshPreview());
      selectFile(project.current,false); $('editor-status').textContent = '';
    } catch { editor?.dispose(); editor = null; $('monaco').hidden = true; $('code').hidden = false; $('code').value = currentFile()?.content || ''; selectFile(project.current,false); fallbackEditor(); }
  },fallbackEditor);
};
editorTimeout = setTimeout(fallbackEditor,12000); document.head.append(loader);
