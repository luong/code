'use strict';
const $ = id => document.getElementById(id);
const STORAGE_KEY = 'html-terminal-project-v1';
const WORKSPACE_KEY = 'html-terminal-workspace-v1';
const LANGUAGES = ['html', 'css', 'javascript'];
const DEFAULTS = {
  html:'<html>\n<head>\n  <title>My first page</title>\n</head>\n<body>\n  <h1>Hello!</h1>\n  <p>This is my page.</p>\n</body>\n</html>',
  path:'file1.html', css:'',
  javascript:'', active:'html', viewport:'responsive', split:50,
};
let project = {...DEFAULTS}, editor = null, models = {}, active = 'html';
let previewTimer, previewToken = '', consoleLines = 0, saveError = false;
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (saved) {
    for (const language of LANGUAGES) if (typeof saved[language] === 'string') project[language] = saved[language];
    if (LANGUAGES.includes(saved.active)) project.active = saved.active;
    if (['responsive','tablet','mobile'].includes(saved.viewport)) project.viewport = saved.viewport;
    if (Number.isFinite(saved.split)) project.split = Math.max(25, Math.min(75, saved.split));
  }
} catch { saveError = true; }
const VIRTUAL_ROOT = 'https://html-terminal.invalid/';
function normalizedPath(path) {
  const parts = [];
  for (const part of path.trim().replaceAll('\\','/').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop(); else parts.push(part);
  }
  return parts.join('/');
}
function pathKey(path) { return normalizedPath(path).toLowerCase(); }
function virtualFileURL(path) {
  return VIRTUAL_ROOT + normalizedPath(path).split('/').map(encodeURIComponent).join('/');
}
let previewFragment = '';
function availablePath(path, used) {
  path = normalizedPath(path);
  if (!used.has(pathKey(path))) return path;
  const match = /^(.*?)(\.html?)$/i.exec(path);
  const stem = match ? match[1] : path, extension = match ? match[2] : '.html';
  let number = 2;
  while (used.has(pathKey(`${stem}-${number}${extension}`))) number++;
  return `${stem}-${number}${extension}`;
}
function nextFilePath() {
  const used = new Set(projects.map(tab => pathKey(tab.path)));
  let number = 1;
  while (used.has(pathKey(`file${number}.html`))) number++;
  return `file${number}.html`;
}
function restoredProject(saved) {
  const next = {...DEFAULTS};
  if (typeof saved?.path === 'string' && saved.path.trim()) next.path = saved.path;
  for (const language of LANGUAGES) if (typeof saved?.[language] === 'string') next[language] = saved[language];
  if (LANGUAGES.includes(saved?.active)) next.active = saved.active;
  if (['responsive','tablet','mobile'].includes(saved?.viewport)) next.viewport = saved.viewport;
  if (Number.isFinite(saved?.split)) next.split = Math.max(25, Math.min(75, saved.split));
  return next;
}
let projects = [project], projectIndex = 0;
const previewTitles = new WeakMap();
try {
  const saved = JSON.parse(localStorage.getItem(WORKSPACE_KEY));
  if (Array.isArray(saved?.projects) && saved.projects.length) {
    if (saved.projects.some(tab => !tab || LANGUAGES.some(name => typeof tab[name] !== 'string'))) throw Error('Invalid workspace.');
    projects = saved.projects.map(restoredProject);
    projectIndex = Number.isInteger(saved.activeProject) && saved.activeProject >= 0 && saved.activeProject < projects.length ? saved.activeProject : 0;
    project = projects[projectIndex];
  }
} catch { saveError = true; }
const usedPaths = new Set();
for (const tab of projects) {
  tab.path = availablePath(tab.path, usedPaths);
  usedPaths.add(pathKey(tab.path));
}
function renderProjectTabs() {
  $('preview-tabs').replaceChildren(...projects.map((tab, index) => {
    const item = document.createElement('div'); item.className = 'preview-tab-item'; item.setAttribute('role','presentation');
    const button = document.createElement('button');
    button.type = 'button'; button.id = `preview-tab-${index}`; button.className = 'browser-tab';
    button.setAttribute('role','tab'); button.setAttribute('aria-controls','preview-stage');
    button.setAttribute('aria-selected', String(index === projectIndex)); button.tabIndex = index === projectIndex ? 0 : -1;
    const title = previewTitles.get(tab) || new DOMParser().parseFromString(tab.html,'text/html').title.trim() || tab.path.split(/[\\/]/).pop() || tab.path;
    const label = document.createElement('span'); label.textContent = title;
    if (index === projectIndex) { label.id = 'preview-title'; label.setAttribute('aria-live','polite'); }
    button.title = title; button.append(label);
    button.onclick = () => { selectProject(index); $(`preview-tab-${index}`).focus(); };
    button.onkeydown = e => {
      if (e.key === 'Delete') { e.preventDefault(); requestCloseProject(index); return; }
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? projects.length - 1 : (index + (e.key === 'ArrowLeft' ? -1 : 1) + projects.length) % projects.length;
      selectProject(next); $(`preview-tab-${next}`).focus();
    };
    const close = document.createElement('button'); close.type = 'button'; close.className = 'close-preview-tab';
    close.setAttribute('aria-label', `Close ${tab.path}`); close.title = `Close ${tab.path}`;
    close.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m3 3 6 6m0-6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    close.onclick = () => requestCloseProject(index);
    item.append(button, close); return item;
  }));
  updatePreviewPath();
  $('preview-stage').setAttribute('aria-labelledby', `preview-tab-${projectIndex}`);
  $(`preview-tab-${projectIndex}`).scrollIntoView?.({block:'nearest', inline:'nearest'});
}
function selectProject(index, fragment = '') {
  if (index === projectIndex || !projects[index]) return;
  project[active] = readCode(); persist(); clearTimeout(previewTimer);
  previewFragment = fragment;
  projectIndex = index; project = projects[index];
  for (const language of LANGUAGES) delete viewStates[language];
  replaceProject(project, project.active, false);
}
$('new').onclick = () => {
  project[active] = readCode(); persist(); clearTimeout(previewTimer);
  previewFragment = '';
  projectIndex = projects.length;
  project = {...DEFAULTS, path:nextFilePath(), html:'', css:'', javascript:'', viewport:project.viewport, split:project.split};
  projects.push(project);
  for (const language of LANGUAGES) delete viewStates[language];
  replaceProject(project,'html');
};
let pendingCloseProject = null;
function requestCloseProject(index) {
  if (!projects[index]) return;
  pendingCloseProject = projects[index];
  $('close-tab-name').textContent = pendingCloseProject.path;
  $('close-tab-dialog').showModal();
}
$('cancel-close-tab').onclick = () => $('close-tab-dialog').close();
$('close-tab-dialog').addEventListener('close', () => { pendingCloseProject = null; });
$('confirm-close-tab').onclick = () => {
  const index = projects.indexOf(pendingCloseProject);
  if (index < 0) { $('close-tab-dialog').close(); return; }
  project[active] = readCode();
  const closingActive = index === projectIndex;
  if (closingActive) clearTimeout(previewTimer);
  projects.splice(index, 1);
  if (!projects.length) projects.push({...DEFAULTS, html:'', css:'', javascript:''});
  if (closingActive) {
    projectIndex = Math.min(index, projects.length - 1); project = projects[projectIndex];
    for (const language of LANGUAGES) delete viewStates[language];
    replaceProject(project, project.active, false);
  } else {
    if (index < projectIndex) projectIndex--;
    renderProjectTabs(); persist();
  }
  $('close-tab-dialog').close();
  $(`preview-tab-${projectIndex}`).focus();
};
function updatePreviewPath() {
  $('preview-path').textContent = project.path;
  $('preview-path').title = project.path + ' · Edit file path';
  $('preview-path').hidden = false;
  $('preview-path-input').hidden = true;
}
$('preview-path').onclick = () => {
  $('preview-path-input').value = project.path;
  $('preview-path').hidden = true; $('preview-path-input').hidden = false;
  $('preview-path-input').focus(); $('preview-path-input').select();
};
function savePreviewPath() {
  if ($('preview-path-input').hidden) return;
  const value = $('preview-path-input').value.trim();
  if (value) {
    const path = normalizedPath(/\.html?$/i.test(value) ? value : value + (/[\\/]$/.test(value) ? 'index.html' : '.html'));
    if (projects.some((tab,index) => index !== projectIndex && pathKey(tab.path) === pathKey(path))) {
      updatePreviewPath(); status('This file path is already used by another tab.', true); return;
    }
    project.path = path;
  }
  renderProjectTabs(); persist(); renderPreview();
}
$('preview-path-input').onblur = savePreviewPath;
$('preview-path-input').onkeydown = e => {
  if (e.key === 'Enter') { e.preventDefault(); savePreviewPath(); $('preview-path').focus(); }
  if (e.key === 'Escape') { e.preventDefault(); updatePreviewPath(); $('preview-path').focus(); }
};
function status(message, error = false) { $('status').textContent = message; $('status').className = error ? 'error' : ''; }
function persist() {
  projects[projectIndex] = project;
  try { localStorage.setItem(WORKSPACE_KEY, JSON.stringify({projects, activeProject:projectIndex})); saveError = false; status('Saved.'); }
  catch { saveError = true; status('Could not save locally. Download your project to keep a copy.', true); }
}
function readCode() { return editor ? editor.getValue() : $('code').value; }
function changed() {
  project[active] = readCode(); persist();
  clearTimeout(previewTimer); previewTimer = setTimeout(renderPreview, 300);
}
function switchLanguage(language, focus = true) {
  if (!LANGUAGES.includes(language)) return;
  project[active] = readCode(); active = project.active = language;
  for (const name of LANGUAGES) {
    $(`${name}-tab`).setAttribute('aria-selected', String(name === active));
    $(`${name}-tab`).tabIndex = name === active ? 0 : -1;
  }
  $('editor-panel').setAttribute('aria-labelledby', `${active}-tab`);
  $('code').setAttribute('aria-label', `${active === 'javascript' ? 'JavaScript' : active.toUpperCase()} code`);
  if (editor) {
    if (editor.getModel()) viewStates[editor.getModel().getLanguageId()] = editor.saveViewState();
    editor.setModel(models[active]);
    if (viewStates[active]) editor.restoreViewState(viewStates[active]);
    editor.updateOptions({ariaLabel: $('code').getAttribute('aria-label')});
    if (focus) editor.focus();
  } else { $('code').value = project[active]; if (focus) $('code').focus(); }
  persist();
}
const viewStates = {};
for (const language of LANGUAGES) {
  const tab = $(`${language}-tab`);
  tab.onclick = () => switchLanguage(language);
  tab.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const index = LANGUAGES.indexOf(language);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (index + (e.key === 'ArrowLeft' ? -1 : 1) + 3) % 3;
    switchLanguage(LANGUAGES[next], false); $(`${LANGUAGES[next]}-tab`).focus();
  };
}
$('code').oninput = changed;
$('code').onkeydown = e => {
  if (e.key === 'Tab') { e.preventDefault(); const input = e.target; input.setRangeText('  ', input.selectionStart, input.selectionEnd, 'end'); changed(); }
};
function clearConsole() { consoleLines = 0; $('console-output').replaceChildren(); $('console-count').textContent = ''; }
$('clear-console').onclick = clearConsole;
function previewBridge(token, fileURL, fragment) {
  const scrollToFragment = hash => {
    if (!hash) return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id) || document.getElementsByName(id)[0];
    target?.scrollIntoView();
  };
  document.addEventListener('DOMContentLoaded', () => scrollToFragment(fragment));
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.hasAttribute('download')) return;
    let url;
    try {
      const base = document.querySelector('base[href]')?.getAttribute('href');
      url = new URL(link.getAttribute('href'), base ? new URL(base,fileURL) : fileURL);
    } catch { return; }
    if (url.origin !== new URL(fileURL).origin) return;
    event.preventDefault();
    if (url.pathname === new URL(fileURL).pathname && url.hash) { scrollToFragment(url.hash); return; }
    parent.postMessage({type:'html-terminal-navigate',token,text:url.href}, '*');
  });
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
  const doc = new DOMParser().parseFromString(project.html, 'text/html');
  if (forPreview) setPreviewTitle(doc.title);
  if (!doc.querySelector('meta[charset]')) { const meta = doc.createElement('meta'); meta.setAttribute('charset','utf-8'); doc.head.prepend(meta); }
  if (!doc.querySelector('meta[name="viewport"]')) { const meta = doc.createElement('meta'); meta.name = 'viewport'; meta.content = 'width=device-width, initial-scale=1'; doc.head.append(meta); }
  if (forPreview) {
    const bridge = doc.createElement('script');
    bridge.textContent = `(${previewBridge.toString()})(${JSON.stringify(previewToken)},${JSON.stringify(virtualFileURL(project.path))},${JSON.stringify(previewFragment)});`;
    doc.head.prepend(bridge);
  }
  if (project.css) {
    const style = doc.createElement('style');
    style.textContent = project.css.replace(/<\/style/gi, '\\3C /style'); doc.head.append(style);
  }
  if (project.javascript) {
    const script = doc.createElement('script');
    script.textContent = project.javascript.replace(/<\/script/gi, '<\\/script') + '\n//# sourceURL=terminal.js\n'; doc.body.append(script);
  }
  return '<!doctype html>\n' + doc.documentElement.outerHTML;
}
function renderPreview() {
  clearTimeout(previewTimer); project[active] = readCode();
  clearConsole(); previewToken = crypto.randomUUID ? crypto.randomUUID() : String(Math.random());
  $('preview').srcdoc = buildDocument(true);
}
$('refresh').onclick = () => { persist(); renderPreview(); };
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); $('refresh').click(); } });
function setPreviewTitle(text) {
  const title = text.trim().slice(0,1000) || project.path.split(/[\\/]/).pop() || project.path;
  previewTitles.set(project, title);
  $('preview').title = 'Live preview: ' + title;
  $('preview-title').textContent = title; $('preview-title').title = title;
  $('preview-title').parentElement.title = title;
}
window.addEventListener('message', e => {
  if (e.source !== $('preview').contentWindow || e.data?.token !== previewToken || typeof e.data.text !== 'string') return;
  if (e.data.type === 'html-terminal-navigate') {
    let url;
    try { url = new URL(e.data.text,virtualFileURL(project.path)); } catch { return; }
    if (url.origin !== new URL(VIRTUAL_ROOT).origin) return;
    let path;
    try { path = decodeURIComponent(url.pathname); } catch { return; }
    if (path.endsWith('/')) path += 'index.html';
    const index = projects.findIndex(tab => pathKey(tab.path) === pathKey(path));
    if (index < 0) { status('File not found: ' + normalizedPath(path),true); return; }
    selectProject(index,url.hash);
    return;
  }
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
$('viewport').value = project.viewport;
$('viewport').onchange = e => { project.viewport = e.target.value; persist(); resizePreview(); };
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
$('download').onclick = () => { project[active] = readCode(); download(project.path.split(/[\\/]/).pop() || 'index.html',buildDocument(),'text/html;charset=utf-8'); };
$('download-project').onclick = () => { project[active] = readCode(); download('project.json',JSON.stringify({format:'html-terminal',version:1,...project},null,2),'application/json'); };
function replaceProject(next, language, focus = true) {
  clearTimeout(previewTimer);
  if (editor) {
    // Per-model listeners save after edits, so suppress them until all models are replaced.
    replacing = true;
    try { for (const name of LANGUAGES) models[name].setValue(next[name]); }
    finally { replacing = false; }
  }
  const used = new Set(projects.filter((_,index) => index !== projectIndex).map(tab => pathKey(tab.path)));
  project = {...project,...next,path:availablePath(next.path || project.path,used)};
  if (!editor) $('code').value = project[active];
  switchLanguage(language || active, focus);
  $('viewport').value = project.viewport; updateSplit(project.split);
  renderProjectTabs(); persist(); renderPreview(); resizePreview();
}
let replacing = false;
$('open').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0]; $('file').value = ''; if (!file) return;
  try {
    const text = await file.text(), extension = file.name.split('.').pop().toLowerCase();
    project[active] = readCode();
    let next = {...project}, language;
    if (extension === 'json') {
      const data = JSON.parse(text);
      if (data.format !== 'html-terminal' || data.version !== 1 || LANGUAGES.some(name => typeof data[name] !== 'string')) throw Error('Choose an HTML Terminal project file.');
      for (const name of LANGUAGES) next[name] = data[name];
      if (typeof data.path === 'string' && data.path.trim()) next.path = data.path;
      language = LANGUAGES.includes(data.active) ? data.active : 'html';
    } else if (extension === 'html' || extension === 'htm') { next = {...next,path:file.name,html:text,css:'',javascript:''}; language = 'html'; }
    else if (extension === 'css' || extension === 'js') { language = extension === 'css' ? 'css' : 'javascript'; next[language] = text; }
    else throw Error('Choose an HTML, CSS, JavaScript, or project JSON file.');
    replaceProject(next,language);
  } catch (error) { status(error.message,true); }
};
$('reset').onclick = () => {
  if (!confirm('Delete all files and tabs and restore one default file? All current content will be lost. This cannot be undone.')) return;
  clearTimeout(previewTimer); previewFragment = ''; pendingCloseProject = null;
  project = {...DEFAULTS}; projects = [project]; projectIndex = 0;
  for (const language of LANGUAGES) delete viewStates[language];
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  replaceProject(project,'html'); clearConsole();
};
// Textarea remains usable if the enhanced editor cannot load.
$('code').value = project.html;
renderProjectTabs();
switchLanguage(project.active,false); renderPreview(); resizePreview();
if (saveError) status('Could not read or save local data. Download your project to keep a copy.',true);
const loader = document.createElement('script'); loader.src = 'vendor/monaco/vs/loader.js';
let editorTimeout;
function fallbackEditor() { clearTimeout(editorTimeout); $('editor-status').textContent = 'Basic editor'; }
loader.onerror = fallbackEditor;
loader.onload = () => {
  window.MonacoEnvironment = {getWorkerUrl:() => new URL('editor-worker.js',location.href).href};
  window.require.config({paths:{vs:'vendor/monaco/vs'}});
  window.require(['vs/editor/editor.main'], () => {
    try {
      clearTimeout(editorTimeout);
      if (window.emmetMonaco) { emmetMonaco.emmetHTML(monaco); emmetMonaco.emmetCSS(monaco); }
      for (const language of LANGUAGES) models[language] = monaco.editor.createModel(project[language],language,monaco.Uri.parse(`file:///project/${language === 'javascript' ? 'script.js' : language === 'css' ? 'style.css' : 'index.html'}`));
      $('monaco').hidden = false;
      editor = monaco.editor.create($('monaco'),{model:models[active],theme:'vs-dark',automaticLayout:true,fontSize:15,lineHeight:25,fontFamily:'Menlo, Monaco, monospace',minimap:{enabled:false},tabSize:2,insertSpaces:true,padding:{top:16,bottom:16},scrollBeyondLastLine:false,lineNumbersMinChars:3,wordWrap:'on',renderLineHighlight:'none',matchBrackets:'never',occurrencesHighlight:'off',selectionHighlight:false,ariaLabel:$('code').getAttribute('aria-label'),tabCompletion:'on',quickSuggestions:true,unicodeHighlight:{ambiguousCharacters:false,invisibleCharacters:false,nonBasicASCII:false}});
      for (const language of LANGUAGES) models[language].onDidChangeContent(() => { if (!replacing) { project[language] = models[language].getValue(); if (language === active) changed(); } });
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => $('refresh').click());
      $('code').hidden = true; $('editor-status').textContent = '';
    } catch { editor?.dispose(); editor = null; $('monaco').hidden = true; $('code').hidden = false; $('code').value = project[active]; fallbackEditor(); }
  },fallbackEditor);
};
editorTimeout = setTimeout(fallbackEditor,12000); document.head.append(loader);
