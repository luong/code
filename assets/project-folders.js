'use strict';
window.ProjectFolders = (() => {
  function normalize(value) {
    const parts=[];
    for (const part of value.trim().replaceAll('\\','/').split('/')) {
      if (!part || part==='.') continue;
      if (part==='..') parts.pop(); else parts.push(part);
    }
    return parts.join('/');
  }
  function list(values = []) {
    if (!Array.isArray(values) || values.some(path => typeof path!=='string' || !path.endsWith('/') || !normalize(path) || normalize(path)+'/'!==path || /[\x00-\x1f]/.test(path))) throw Error('Invalid folder path.');
    return [...new Set(values)];
  }
  function all(files,folders=[]) {
    const result=new Set();
    for (const path of [...list(folders),...files.map(file=>file.path)]) {
      const parts=path.split('/');let prefix='';
      for (const part of parts.slice(0,-1)) {prefix+=part+'/';result.add(prefix);}
    }
    return [...result].sort();
  }
  function conflict(files,folders,path,isFolder=false,exclude=null) {
    const key=path.replace(/\/$/,'').toLowerCase(), existing=files.filter(file=>file!==exclude).map(file=>file.path.toLowerCase());
    if (existing.some(file=>file===key || key.startsWith(file+'/'))) return 'A file already uses this path.';
    if (all(files,folders).some(folder=>folder.slice(0,-1).toLowerCase()===key)) return isFolder ? 'This folder already exists.' : 'A folder already uses this path.';
    return '';
  }
  return {normalize,list,all,conflict};
})();
