'use strict';
window.PythonFiles = (() => {
  const $ = id => document.getElementById(id), key = 'python-terminal-files-v1';
  let state = {folders:[],files:[{path:'main.py',content:''}],open:['main.py'],current:'main.py'};
  let hooks = null, menuContext = null, pendingDelete = [], dragged = null, signature = '';
  const collapsed = new Set();
  const normalize = value => {
    const parts=[];
    for(const part of value.trim().replaceAll('\\','/').split('/')) {
      if(!part || part==='.') continue;
      if(part==='..') parts.pop(); else parts.push(part);
    }
    return parts.join('/');
  };
  const validPath = path => path && normalize(path)===path && /\.py$/i.test(path) && !/[\x00-\x1f]/.test(path);
  function valid(files) {return Array.isArray(files) && files.length && files.every(file=>validPath(file?.path) && typeof file.content==='string') && new Set(files.map(file=>file.path.toLowerCase())).size===files.length;}
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved && valid(saved.files)) {
      state.folders=ProjectFolders.list(saved.folders);state.files=saved.files; state.open=Array.isArray(saved.open)?[...new Set(saved.open)].filter(path=>saved.files.some(file=>file.path===path)):saved.files.map(file=>file.path);
      state.current=state.open.includes(saved.current)?saved.current:state.open.at(-1)||null;
    } else state.files[0].content=localStorage.getItem('python-editor-code')||'';
  } catch {}
  const current = () => state.files.find(file=>file.path===state.current);
  function message(text) {$('status').textContent=text;}
  function saveCurrent() {if(hooks && current()) current().content=hooks.read();}
  function persist() {try {localStorage.setItem(key,JSON.stringify(state));} catch {message('Unable to save locally. Download ZIP to keep your files.');}}
  function changed() {saveCurrent();persist();}
  function activate(path,save=true) {
    if(save) saveCurrent();
    state.current=state.files.some(file=>file.path===path)?path:null;
    if(state.current && !state.open.includes(state.current)) state.open.push(state.current);
    hooks?.show(current()||null); renderTabs();renderTree();persist();
  }
  function renderTabs() {
    const old=$('file-tabs').dataset.paths, paths=JSON.stringify(state.open);
    if(old!==paths) {
      $('file-tabs').dataset.paths=paths;
      $('file-tabs').replaceChildren(...state.open.map(path=>{
        const file=state.files.find(file=>file.path===path), item=document.createElement('div');item.className='file-tab-item';item.setAttribute('role','presentation');
        const tab=document.createElement('button');tab.type='button';tab.setAttribute('role','tab');tab.setAttribute('aria-controls','python-editor');tab.setAttribute('aria-label',path);tab.title=path;
        const name=Array.from(path.split('/').pop());tab.textContent=name.length>20?name.slice(0,19).join('')+'…':name.join('');
        tab.onclick=()=>activate(path);
        tab.onkeydown=event=>{
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
          event.preventDefault();const index=state.open.indexOf(path),n=state.open.length;
          const next=event.key==='Home'?0:event.key==='End'?n-1:(index+(event.key==='ArrowLeft'?-1:1)+n)%n;
          activate(state.open[next]);$('file-tabs').querySelector('[aria-selected=true]')?.focus();
        };
        const close=document.createElement('button');close.type='button';close.className='close-file';close.textContent='×';close.title=`Close ${path}`;close.setAttribute('aria-label',`Close ${path}`);
        close.onclick=()=>{saveCurrent();const index=state.open.indexOf(path);state.open=state.open.filter(p=>p!==path);activate(state.current===path?state.open[Math.min(index,state.open.length-1)]:state.current,false);};
        item.append(tab,close);return item;
      }));
    }
    for(const tab of $('file-tabs').querySelectorAll('[role=tab]')) {const selected=tab.getAttribute('aria-label')===state.current;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;tab.parentElement.classList.toggle('selected',selected);}
    $('download').disabled=!current();
  }
  function clearDrop(){document.querySelectorAll('.drop-target').forEach(el=>el.classList.remove('drop-target'));}
  function dropTarget(element,folder) {
    element.ondragover=event=>{if(!dragged)return;event.preventDefault();event.stopPropagation();event.dataTransfer.dropEffect='move';clearDrop();element.classList.add('drop-target');};
    element.ondragleave=event=>{if(!element.contains(event.relatedTarget))element.classList.remove('drop-target');};
    element.ondrop=event=>{if(!dragged)return;event.preventDefault();event.stopPropagation();clearDrop();const error=rename(dragged,folder+dragged.path.split('/').pop());if(error)message(error);dragged=null;};
  }
  function reveal(path) {let prefix='';for(const part of path.split('/').slice(0,-1)){prefix+=part+'/';collapsed.delete(prefix);}}
  function actionButton(label) {
    const button=document.createElement('button');button.type='button';button.className='touch-file-actions';button.textContent='...';
    button.setAttribute('aria-label',label);button.setAttribute('aria-haspopup','menu');button.setAttribute('aria-controls','explorer-menu');button.setAttribute('aria-expanded','false');
    button.onclick=event=>{event.preventDefault();event.stopPropagation();showMenu(button);};return button;
  }
  function renderTree() {
    const next=JSON.stringify([state.files.map(file=>file.path),state.folders]);
    if(signature===next) {for(const button of $('file-tree').querySelectorAll('.explorer-name'))button.setAttribute('aria-current',String(button.title===state.current));return;}
    signature=next;
    const root={folders:new Map(),files:[]};
    for(const path of ProjectFolders.all(state.files,state.folders)){let node=root;for(const part of path.split('/').filter(Boolean)){if(!node.folders.has(part))node.folders.set(part,{folders:new Map(),files:[]});node=node.folders.get(part);}}
    for(const file of state.files){let node=root;for(const part of file.path.split('/').slice(0,-1)){if(!node.folders.has(part))node.folders.set(part,{folders:new Map(),files:[]});node=node.folders.get(part);}node.files.push(file);}
    function children(node,prefix='') {
      const result=[];
      for(const [name,child] of [...node.folders].sort(([a],[b])=>a.localeCompare(b))) {
        const details=document.createElement('details'),summary=document.createElement('summary'),path=prefix+name+'/';
        summary.textContent=name;summary.append(actionButton(`Actions for ${path}`));details.dataset.folder=path;details.open=!collapsed.has(path);details.append(summary,...children(child,path));dropTarget(details,path);
        details.ontoggle=()=>{if(!details.isConnected)return;details.open?collapsed.delete(path):collapsed.add(path);};result.push(details);
      }
      for(const file of [...node.files].sort((a,b)=>a.path.localeCompare(b.path))) {
        const row=document.createElement('div');row.className='explorer-file';row.dataset.path=file.path;row.draggable=true;
        row.ondragstart=event=>{dragged=file;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',file.path);};row.ondragend=()=>{dragged=null;clearDrop();};
        const name=document.createElement('button');name.type='button';name.className='explorer-name';name.title=file.path;name.textContent=file.path.split('/').pop();name.setAttribute('aria-current',String(file.path===state.current));name.onclick=()=>activate(file.path);
        const remove=document.createElement('button');remove.type='button';remove.className='delete-file';remove.textContent='×';remove.title=`Delete ${file.path}`;remove.setAttribute('aria-label',`Delete ${file.path}`);remove.onclick=()=>requestDelete([file],file.path);
        row.append(name,remove,actionButton(`Actions for ${file.path}`));result.push(row);
      }
      return result;
    }
    $('file-tree').replaceChildren(...children(root));
  }
  function rename(file,path) {
    path=normalize(path);
    if(!validPath(path))return 'Use a .py filename or path.';
    const conflict=ProjectFolders.conflict(state.files,state.folders,path,false,file);if(conflict)return conflict;
    saveCurrent();const old=file.path;file.path=path;state.open=state.open.map(p=>p===old?path:p);if(state.current===old)state.current=path;reveal(path);renderTabs();renderTree();hooks?.renamed?.(file);persist();return '';
  }
  let editingFile=null;
  function fileDialog(file=null,folder='') {
    editingFile=file;let n=1;while(state.files.some(file=>file.path.toLowerCase()===`${folder}file${n}.py`.toLowerCase()))n++;
    $('path-title').textContent=file?'Rename file':'New file';$('path-submit').textContent=file?'Save':'Create file';$('file-path').value=file?.path||`${folder}file${n}.py`;
    $('path-error').textContent='';$('file-path').removeAttribute('aria-invalid');$('path-dialog').showModal();$('file-path').focus();$('file-path').select();
  }
  $('path-cancel').onclick=()=>$('path-dialog').close();
  $('path-form').onsubmit=event=>{
    event.preventDefault();const path=normalize($('file-path').value);
    let error='';
    if(editingFile)error=rename(editingFile,path);
    else if(!validPath(path))error='Use a .py filename or path.';
    else if(ProjectFolders.conflict(state.files,state.folders,path))error=ProjectFolders.conflict(state.files,state.folders,path);
    else {saveCurrent();state.files.push({path,content:''});reveal(path);activate(path,false);}
    if(error){$('path-error').textContent=error;$('file-path').setAttribute('aria-invalid','true');return;}
    $('path-dialog').close();
  };
  $('path-dialog').addEventListener('close',()=>($('file-tabs').querySelector('[aria-selected=true]')||$('new-file')).focus());
  function removeFiles(files,folder=null) {
    saveCurrent();const removed=files.filter(file=>state.files.includes(file)),paths=new Set(removed.map(file=>file.path));
    if(folder)state.folders=state.folders.filter(path=>!path.startsWith(folder));
    state.files=state.files.filter(file=>!paths.has(file.path));state.open=state.open.filter(path=>!paths.has(path));
    if(!state.files.length)state.files=[{path:'main.py',content:''}];
    activate(paths.has(state.current)?state.open.at(-1):state.current,false);hooks?.removed?.(removed);renderTree();persist();
  }
  function requestDelete(files,label,folder=null) {
    saveCurrent();if(!files.length&&!folder)return;
    if(files.every(file=>!file.content.length)){removeFiles(files,folder);return;}
    pendingDelete={files,folder};$('delete-name').textContent=label;$('delete-description').textContent=`This permanently deletes ${files.length} file${files.length===1?'':'s'} and their contents.`;$('delete-dialog').showModal();
  }
  $('delete-cancel').onclick=()=>$('delete-dialog').close();$('delete-confirm').onclick=()=>{removeFiles(pendingDelete.files,pendingDelete.folder);$('delete-dialog').close();};$('delete-dialog').addEventListener('close',()=>{pendingDelete=[];});
  let menuTrigger=null;
  function hideMenu() {$('explorer-menu').hidden=true;menuTrigger?.setAttribute('aria-expanded','false');menuTrigger=null;}
  function showMenu(target,x,y) {
    hideMenu();menuTrigger=target.closest('.touch-file-actions');menuTrigger?.setAttribute('aria-expanded','true');
    const row=target.closest('[data-path]'),file=row?state.files.find(file=>file.path===row.dataset.path):null;
    const folder=file?file.path.slice(0,file.path.lastIndexOf('/')+1):target.closest('[data-folder]')?.dataset.folder||'';menuContext={file,folder};
    $('context-new-file').hidden=!!file;$('context-new-folder').hidden=!!file;$('context-rename').hidden=!file;$('context-download').hidden=!file;$('context-delete').hidden=!file&&!folder;$('context-delete').textContent=file?'Delete file':'Delete folder';
    const menu=$('explorer-menu');menu.hidden=false;const rect=target.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(x??rect.left,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(y??rect.bottom,innerHeight-menu.offsetHeight-8))+'px';(file?$('context-rename'):$('context-new-file')).focus();
  }
  $('explorer').oncontextmenu=event=>{event.preventDefault();showMenu(event.target,event.clientX,event.clientY);};
  document.querySelector('.explorer-heading').append(actionButton('File explorer actions'));
  $('context-new-file').onclick=()=>{hideMenu();fileDialog(null,menuContext.folder);};$('context-rename').onclick=()=>{hideMenu();fileDialog(menuContext.file);};
  $('context-new-folder').onclick=()=>{hideMenu();$('folder-path').value=menuContext.folder;$('folder-error').textContent='';$('folder-path').removeAttribute('aria-invalid');$('folder-dialog').showModal();$('folder-path').focus();};
  $('folder-cancel').onclick=()=>$('folder-dialog').close();
  $('folder-form').onsubmit=event=>{
    event.preventDefault();const name=normalize($('folder-path').value),folder=name+'/';
    const error=!name||/[\x00-\x1f]/.test(name)?'Enter a folder name or path.':ProjectFolders.conflict(state.files,state.folders,folder,true);
    if(error){$('folder-error').textContent=error;$('folder-path').setAttribute('aria-invalid','true');return;}
    state.folders=ProjectFolders.all([],[...state.folders,folder]);reveal(folder+'file');renderTree();persist();$('folder-dialog').close();
  };
  $('context-download').onclick=()=>{hideMenu();if(state.files.includes(menuContext.file))downloadFile(menuContext.file);};
  $('context-delete').onclick=()=>{hideMenu();const {file,folder}=menuContext;requestDelete(file?[file]:state.files.filter(file=>file.path.startsWith(folder)),file?.path||folder,file?null:folder);};
  $('explorer-menu').onkeydown=event=>{
    if(event.key==='Escape'||event.key==='Tab'){hideMenu();if(event.key==='Escape')$('toggle-explorer').focus();}
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();const buttons=[...$('explorer-menu').querySelectorAll('button')].filter(button=>!button.hidden),i=buttons.indexOf(document.activeElement);buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
  };
  document.addEventListener('pointerdown',event=>{if(!$('explorer-menu').contains(event.target))hideMenu();});window.addEventListener('resize',hideMenu);document.addEventListener('scroll',hideMenu,true);
  $('toggle-explorer').onclick=()=>{const hidden=!$('explorer').hidden;$('explorer').hidden=hidden;$('workbench').classList.toggle('explorer-hidden',hidden);$('toggle-explorer').setAttribute('aria-expanded',String(!hidden));};
  $('new-file').onclick=()=>fileDialog();dropTarget($('explorer'),'');dropTarget(document.querySelector('.explorer-heading'),'');
  function download(name,data,type) {const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function downloadFile(file) {saveCurrent();if(file)download(file.path.split('/').pop(),file.content,'text/x-python;charset=utf-8');}
  $('download').onclick=()=>downloadFile(current());
  $('download-project').onclick=()=>{
    saveCurrent();const files=Object.create(null);for(const folder of state.folders)files[folder]=new Uint8Array();for(const file of state.files)files[file.path]=fflate.strToU8(file.content);
    fflate.zip(files,{level:0},(error,data)=>error?message('Unable to export ZIP.'):download('project.zip',data,'application/zip'));
  };
  $('open').onclick=()=>$('file').click();
  $('file').onchange=async()=>{
    const file=$('file').files[0];$('file').value='';if(!file)return;
    try {
      if(/\.zip$/i.test(file.name)) {
        const bytes=new Uint8Array(await file.arrayBuffer());const entries=await new Promise((resolve,reject)=>fflate.unzip(bytes,(error,data)=>error?reject(error):resolve(data)));
        const folders=ProjectFolders.list(Object.keys(entries).filter(path=>path.endsWith('/')));
        const files=Object.entries(entries).filter(([path])=>!path.endsWith('/')).map(([path,data])=>({path,content:fflate.strFromU8(data)}));if(!files.length&&folders.length)files.push({path:'main.py',content:''});if(!valid(files))throw Error('ZIP must contain valid .py files with unique paths.');
        const old=state.files;state={folders,files,open:[files[0].path],current:files[0].path};activate(state.current,false);hooks?.removed?.(old);
      } else {
        if(!/\.py$/i.test(file.name))throw Error('Choose a .py file or project ZIP.');
        saveCurrent();let path=normalize(file.name),n=2;while(state.files.some(file=>file.path.toLowerCase()===path.toLowerCase()))path=file.name.replace(/\.py$/i,`-${n++}.py`);
        if(!validPath(path))throw Error('Invalid Python file name.');state.files.push({path,content:await file.text()});activate(path,false);
      }
    } catch(error){message(error.message);}
  };
  $('reset').onclick=()=>$('reset-dialog').showModal();$('reset-cancel').onclick=()=>$('reset-dialog').close();$('reset-confirm').onclick=()=>{const old=state.files;state={folders:[],files:[{path:'main.py',content:''}],open:['main.py'],current:'main.py'};activate('main.py',false);hooks?.removed?.(old);$('reset-dialog').close();};
  const closeProjectMenu=()=>{$('project-menu').hidden=true;$('menu-toggle').setAttribute('aria-expanded','false');};
  $('menu-toggle').onclick=()=>{const open=$('project-menu').hidden;$('project-menu').hidden=!open;$('menu-toggle').setAttribute('aria-expanded',String(open));};
  $('project-menu').onclick=event=>{if(event.target.closest('button'))closeProjectMenu();};
  document.addEventListener('click',event=>{if(!$('menu-wrap').contains(event.target))closeProjectMenu();});
  $('menu-wrap').onkeydown=event=>{
    if(event.key==='Escape'){closeProjectMenu();$('menu-toggle').focus();}
    if(event.key==='Tab')closeProjectMenu();
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();$('project-menu').hidden=false;$('menu-toggle').setAttribute('aria-expanded','true');const buttons=[...$('project-menu').querySelectorAll('button')].filter(button=>!button.disabled),i=buttons.indexOf(document.activeElement);buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
  };
  return {current,changed,attach(callbacks){hooks=callbacks;activate(state.current,false);},snapshot(){saveCurrent();return {entry:state.current,folders:[...state.folders],files:state.files.map(file=>({...file}))};}};
})();
