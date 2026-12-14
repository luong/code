'use strict';
// Binary files stay as Blobs throughout storage, preview and export.
window.Workspace = (() => {
  const types = {png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',avif:'image/avif',ico:'image/x-icon',bmp:'image/bmp',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4',aac:'audio/aac',flac:'audio/flac',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',ogv:'video/ogg'};
  const mime = path => types[path.split('.').pop().toLowerCase()] || '';
  const isText = path => /\.(html?|css|js)$/i.test(path);
  const read = (blob, mode = 'arrayBuffer') => new Promise((resolve,reject) => {
    const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(reader.error);
    mode === 'text' ? reader.readAsText(blob) : reader.readAsArrayBuffer(blob);
  });
  function openDB() {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open('html-terminal',1);
      request.onupgradeneeded = () => request.result.createObjectStore('workspace');
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(Error('Close other editor tabs to enable local storage.'));
      request.onsuccess = () => { const db = request.result; db.onversionchange = () => db.close(); resolve(db); };
    });
  }
  function load(db) {
    return new Promise((resolve,reject) => {
      const request = db.transaction('workspace').objectStore('workspace').get('current');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
  }
  function save(db,project) {
    return new Promise((resolve,reject) => {
      const tx = db.transaction('workspace','readwrite'); tx.objectStore('workspace').put(project,'current');
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error || Error('Save cancelled.'));
    });
  }
  async function exportZIP(project) {
    const entries = Object.create(null);
    for (const folder of ProjectFolders.list(project.folders)) entries[folder] = new Uint8Array();
    for (const file of project.files) entries[file.path] = file.blob ? new Uint8Array(await read(file.blob)) : fflate.strToU8(file.content);
    return new Promise((resolve,reject) => fflate.zip(entries,{level:0},(error,data) => error ? reject(error) : resolve(data)));
  }
  async function importZIP(blob) {
    const bytes = new Uint8Array(await read(blob));
    const entries = await new Promise((resolve,reject) => fflate.unzip(bytes,(error,data) => error ? reject(error) : resolve(data)));
    const files = [], folders = [];
    for (const [path,data] of Object.entries(entries)) {
      if (path.endsWith('/')) { ProjectFolders.list([path]); folders.push(path); continue; }
      if (path.startsWith('/') || path.includes('\\') || path.split('/').some(p => !p || p === '.' || p === '..')) throw Error('ZIP contains an invalid file path.');
      if (isText(path)) files.push({path,content:fflate.strFromU8(data)});
      else if (mime(path)) files.push({path,blob:new Blob([data],{type:mime(path)})});
      else throw Error(`Unsupported file in ZIP: ${path}`);
    }
    return {files,folders};
  }
  return {mime,isText,read,openDB,load,save,exportZIP,importZIP};
})();
