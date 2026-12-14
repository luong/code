// Requires playwright, fflate, pyodide@0.27.4. NODE_PATH=/path/to/node_modules node python/tests/files.cjs
const {chromium}=require('playwright'),{unzipSync}=require('fflate');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),runtime=path.dirname(require.resolve('pyodide'));
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  let filename=pathname.startsWith('/__pyodide/')?path.join(runtime,pathname.slice('/__pyodide/'.length)):pathname.startsWith('/__monaco/')?path.join(root,'html/vendor/monaco',pathname.slice('/__monaco/'.length)):path.resolve(root,'.'+pathname);
  if(!filename.startsWith(root+path.sep)&&!filename.startsWith(runtime+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(filename)&&fs.statSync(filename).isDirectory())filename=path.join(filename,'index.html');
  fs.readFile(filename,(error,bytes)=>{
    const origin=`http://${req.headers.host}`;
    if(!error&&filename.endsWith('.js'))bytes=Buffer.from(bytes.toString().replaceAll('https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/',origin+'/__monaco/').replaceAll('https://cdn.jsdelivr.net/pyodide/v0.27.4/full/',origin+'/__pyodide/'));
    res.writeHead(error?404:200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.ttf':'font/ttf'}[path.extname(filename)]||'application/octet-stream','Access-Control-Allow-Origin':'*','Cross-Origin-Resource-Policy':'cross-origin',...(process.env.PYTHON_NO_ISOLATION ? {} : {'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'})});res.end(error?'Not found':bytes);
  });
});
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    const context=await browser.newContext();await context.addInitScript(()=>{if(!localStorage.getItem('python-terminal-files-v1'))localStorage.setItem('python-editor-code','print("legacy")');});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>{if(error.name==='Canceled'&&error.stack?.includes('monaco'))return;errors.push(error.stack||error.message);});
    await page.goto(`http://127.0.0.1:${server.address().port}/python/`);
    await page.waitForFunction(()=>editor!==null&&pythonReady,{},{timeout:60000});
    assert.equal(await page.locator('#explorer').isVisible(),false);
    assert.equal(await page.evaluate(()=>code.value),'print("legacy")');
    await page.locator('#toggle-explorer').click();
    const create=async name=>{await page.locator('#new-file').click();await page.locator('#file-path').fill(name);await page.locator('#path-submit').click();};
    const edit=text=>page.evaluate(text=>editor.setValue(text),text);
    const activate=name=>page.locator(`[data-path="${name}"] .explorer-name`).click();
    const run=async()=>{await page.locator('#run').click();await page.waitForFunction(()=>!busy,{},{timeout:30000});};
    // Built-in functions complete automatically with call snippets and descriptions.
    const builtin=name=>page.locator('.suggest-widget.visible .monaco-list-row').filter({has:page.locator('.label-name').filter({hasText:new RegExp('^'+name+'$')})}).first();
    await edit('');await page.evaluate(()=>editor.focus());
    await page.locator('.monaco-editor textarea').pressSequentially('pri',{delay:80});await builtin('print').waitFor();
    assert.ok((await builtin('print').textContent()).includes('print('));
    await page.locator('.monaco-editor textarea').press('Enter');
    assert.equal(await page.evaluate(()=>code.value),'print()');
    await page.locator('.monaco-editor textarea').pressSequentially('"Autocomplete OK"');await page.locator('.monaco-editor textarea').press('Tab');await run();assert.equal(await page.locator('#output').textContent(),'Autocomplete OK\n');
    await edit('le()');await page.evaluate(()=>{editor.setPosition({lineNumber:1,column:3});editor.focus();});
    await page.locator('.monaco-editor textarea').pressSequentially('n');await builtin('len').waitFor();await page.locator('.monaco-editor textarea').press('Enter');assert.equal(await page.evaluate(()=>code.value),'len()');
    await edit('');await page.evaluate(()=>editor.focus());await page.locator('.monaco-editor textarea').pressSequentially('sor',{delay:80});await builtin('sorted').waitFor();
    await page.locator('.monaco-editor textarea').press('Escape');
    await page.locator('#new-file').click();await page.locator('#path-cancel').click();assert.equal(await page.evaluate(()=>PythonFiles.snapshot().files.length),1);
    await create('helpers.py');await edit('def add(a, b):\n    return a + b\n');
    await activate('main.py');await edit('from helpers import add\nprint(add(2, 3))');await run();assert.equal(await page.locator('#output').textContent(),'5\n');
    // Imports reload modified modules rather than keeping old Python caches.
    await activate('helpers.py');await edit('def add(a, b):\n    return a + b + 1\n');
    await activate('main.py');await run();assert.equal(await page.locator('#output').textContent(),'6\n');
    await activate('helpers.py');await edit('def add(a, b):\n    return a + b\n');
    await create('tools/a-very-long-python-script-name.py');await edit('from helpers import add\nprint(add(3, 4))');await run();assert.equal(await page.locator('#output').textContent(),'7\n');
    assert.equal(Array.from(await page.locator('[role=tab][aria-selected=true]').textContent()).length,20);
    await page.locator('.file-tab-item.selected .close-file').click();assert.equal(await page.locator('#delete-dialog').isVisible(),false);assert.equal(await page.evaluate(()=>PythonFiles.snapshot().files.length),3);
    await activate('tools/a-very-long-python-script-name.py');assert.equal(await page.evaluate(()=>code.value),'from helpers import add\nprint(add(3, 4))');
    // Rename uses the explorer context menu, and moving to root preserves the open tab.
    await page.locator('[data-path="tools/a-very-long-python-script-name.py"]').click({button:'right'});await page.locator('#context-rename').click();await page.locator('#file-path').fill('tools/nested.py');await page.locator('#path-submit').click();
    await page.locator('[data-path="tools/nested.py"]').dragTo(page.locator('.explorer-heading'));assert.equal(await page.locator('[data-path="nested.py"]').count(),1);
    await page.reload();await page.waitForFunction(()=>editor!==null&&pythonReady,{},{timeout:60000});assert.equal(await page.locator('#explorer').isVisible(),false);await page.locator('#toggle-explorer').click();
    assert.equal(await page.locator('[role=tab][aria-selected=true]').textContent(),'nested.py');
    await activate('main.py');await edit('import os\nos.symlink("/home/pyodide", "link")\nprint("linked")');await run();assert.equal(await page.locator('#output').textContent(),'linked\n');
    await edit('print("cleaned safely")');await run();assert.equal(await page.locator('#output').textContent(),'cleaned safely\n');
    // Interactive stdin still works with a captured workspace.
    await activate('main.py');await edit('name = input("Name? ")\nprint("Hello", name)');await page.locator('#run').click();await page.locator('#console-input').waitFor({state:'visible'});await page.locator('#console-input').fill('Ada');await page.locator('#console-input').press('Enter');await page.waitForFunction(()=>!busy);assert.ok((await page.locator('#output').textContent()).includes('Hello Ada'));
    // Existing predefined and file-based test modes run the active file.
    await edit('from helpers import add\nprint(add(*map(int, input().split())))');await page.locator('#io-mode').selectOption('predefined');await page.locator('.case-fields textarea').nth(0).fill('2 3');await page.locator('.case-fields textarea').nth(1).fill('5');await run();assert.equal(await page.locator('.case-status').textContent(),'Pass');
    await page.locator('#io-mode').selectOption('file');await edit('from helpers import add\na, b = map(int, open("input.txt").read().split())\nwith open("output.txt", "w") as f:\n    print(add(a, b), file=f)');await page.locator('.case-fields textarea').nth(0).fill('2 3');await page.locator('.case-fields textarea').nth(1).fill('5');await run();assert.equal(await page.locator('.case-status').textContent(),'Pass');
    let pending=page.waitForEvent('download');await page.locator('#menu-toggle').click();await page.locator('#download').click();let download=await pending;assert.equal(download.suggestedFilename(),'main.py');assert.equal(fs.readFileSync(await download.path(),'utf8'),await page.evaluate(()=>code.value));
    await page.locator('.close-file[aria-label="Close helpers.py"]').click();
    await page.locator('[data-path="helpers.py"]').click({button:'right'});
    pending=page.waitForEvent('download');assert.equal(await page.locator('#context-new-file').isVisible(),false);
    assert.equal(await page.locator('#context-new-folder').isVisible(),false);
    await page.locator('#context-download').click();download=await pending;
    assert.equal(download.suggestedFilename(),'helpers.py');
    assert.equal(fs.readFileSync(await download.path(),'utf8'),'def add(a, b):\n    return a + b\n');
    assert.equal(await page.locator('[role=tab][aria-selected=true]').getAttribute('aria-label'),'main.py');
    assert.equal(await page.locator('[role=tab][aria-label="helpers.py"]').count(),0);
    pending=page.waitForEvent('download');await page.locator('#menu-toggle').click();await page.locator('#download-project').click();download=await pending;const zip=fs.readFileSync(await download.path());assert.deepEqual(Object.keys(unzipSync(zip)).sort(),['helpers.py','main.py','nested.py']);
    // Delete nonempty folder confirms recursively; empty files skip confirmation.
    await create('scratch/sub/test.py');await edit('print("remove")');await page.locator('[data-folder="scratch/"] > summary').click({button:'right'});await page.locator('#context-delete').click();await page.locator('#delete-cancel').click();assert.equal(await page.locator('[data-path="scratch/sub/test.py"]').count(),1);await page.locator('[data-folder="scratch/"] > summary').click({button:'right'});await page.locator('#context-delete').click();await page.locator('#delete-confirm').click();assert.equal(await page.locator('[data-folder="scratch/"]').count(),0);
    await create('empty.py');await page.locator('[data-path="empty.py"] .delete-file').click();assert.equal(await page.locator('#delete-dialog').isVisible(),false);
    await page.locator('#file').setInputFiles({name:'project.zip',mimeType:'application/zip',buffer:zip});await page.waitForFunction(()=>PythonFiles.snapshot().files.length===3);
    await page.locator('#io-mode').selectOption('console');await activate('main.py');await edit('while True:\n    pass');await page.locator('#run').click();await activate('helpers.py');assert.equal(await page.locator('#stop').isEnabled(),false);assert.equal(await page.locator('#run').isEnabled(),false);await activate('main.py');assert.equal(await page.locator('#stop').isEnabled(),true);await page.locator('#stop').click();assert.ok((await page.locator('#status').textContent()).includes('Stopped'));
    await activate('helpers.py');await activate('main.py');assert.equal(await page.locator('#run').isEnabled(),true);await edit('print("restarted")');await run();assert.equal(await page.locator('#output').textContent(),'restarted\n');
    if (!await page.locator('#explorer').isVisible()) await page.locator('#toggle-explorer').click();
    await page.locator('.explorer-heading').click({button:'right'});await page.locator('#context-new-folder').click();
    await page.locator('#folder-path').fill('empty/inner');await page.locator('#folder-submit').click();
    assert.equal(await page.locator('[data-folder="empty/inner/"]').count(),1);
    await page.locator('[data-folder="empty/inner/"] > summary').click({button:'right'});await page.locator('#context-new-folder').click();
    assert.equal(await page.locator('#folder-path').inputValue(),'empty/inner/');
    await page.locator('#folder-path').fill('empty/inner/child');await page.locator('#folder-submit').click();
    await page.locator('.explorer-heading').click({button:'right'});await page.locator('#context-new-folder').click();
    await page.locator('#folder-path').fill('empty/inner/child');await page.locator('#folder-submit').click();
    assert.ok((await page.locator('#folder-error').textContent()).includes('already exists'));await page.locator('#folder-cancel').click();

    await page.reload();await page.waitForFunction(()=>editor!==null&&pythonReady,{},{timeout:60000});
    if (!await page.locator('#explorer').isVisible()) await page.locator('#toggle-explorer').click();
    assert.equal(await page.locator('[data-folder="empty/inner/child/"]').count(),1);
    const folderZIPPromise=page.waitForEvent('download');await page.locator('#menu-toggle').click();await page.locator('#download-project').click();
    const folderZIP=fs.readFileSync(await (await folderZIPPromise).path());
    assert.ok(Object.hasOwn(unzipSync(folderZIP),'empty/inner/child/'));
    await page.locator('[data-folder="empty/"] > summary').click({button:'right'});await page.locator('#context-delete').click();
    assert.equal(await page.locator('[data-folder="empty/"]').count(),0);
    await page.locator('#file').setInputFiles({name:'folders.zip',mimeType:'application/zip',buffer:folderZIP});
    await page.locator('[data-folder="empty/inner/child/"]').waitFor();
    await activate('main.py');await edit('import os\nprint(os.path.isdir("empty/inner/child"))');await run();assert.equal(await page.locator('#output').textContent(),'True\n');
    await page.locator('#menu-toggle').click();await page.locator('#reset').click();await page.locator('#reset-cancel').click();assert.equal(await page.evaluate(()=>PythonFiles.snapshot().files.length),3);
    await page.locator('#menu-toggle').click();await page.locator('#reset').click();await page.locator('#reset-confirm').click();assert.equal(await page.evaluate(()=>PythonFiles.snapshot().files.length),1);
    await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.setViewportSize({width:1280,height:800});
    await page.waitForFunction(()=>editor && editor.getLayoutInfo().width>200);
    await page.screenshot({path:'/tmp/python-files-explorer.png',fullPage:true});
    assert.deepEqual(errors,[]);
    const plainContext=await browser.newContext();
    await plainContext.route('**/__monaco/vs/loader.js',route=>route.abort());
    const plain=await plainContext.newPage();
    await plain.goto(`http://127.0.0.1:${server.address().port}/python/`);
    await plain.waitForFunction(()=>pythonReady&&loadErrors.has('editor'),{},{timeout:60000});
    await plain.locator('#code').fill('print("fallback works")');
    await plain.locator('#new-file').click();await plain.locator('#file-path').fill('second.py');await plain.locator('#path-submit').click();
    await plain.locator('#code').fill('print("second")');
    await plain.locator('[role=tab][aria-label="main.py"]').click();
    assert.equal(await plain.locator('#code').inputValue(),'print("fallback works")');
    await plain.locator('#run').click();await plain.waitForFunction(()=>!busy);
    assert.equal(await plain.locator('#output').textContent(),'fallback works\n');
    await plainContext.close();
    if(process.env.PYTHON_NO_ISOLATION){
      const deniedContext=await browser.newContext();
      await deniedContext.addInitScript(()=>{
        if(crossOriginIsolated)return;
        const register=navigator.serviceWorker.register.bind(navigator.serviceWorker);let first=true;
        navigator.serviceWorker.register=(...args)=>{if(first){first=false;return Promise.reject(new DOMException('Storage blocked for this test','SecurityError'));}return register(...args);};
      });
      const denied=await deniedContext.newPage();await denied.goto(`http://127.0.0.1:${server.address().port}/python/`);
      await denied.waitForFunction(()=>pythonReady&&loadErrors.has('console'),{},{timeout:60000});
      assert.ok((await denied.locator('#status').textContent()).includes('Storage blocked for this test'));
      assert.equal(await denied.locator('#retry-console').isVisible(),true);
      await denied.locator('#io-mode').selectOption('predefined');
      await denied.evaluate(()=>{code.value='print(42)';update();});
      await denied.locator('.case-fields textarea').nth(1).fill('42');
      await denied.locator('#run').click();await denied.waitForFunction(()=>!busy);
      assert.equal(await denied.locator('.case-status').textContent(),'Pass');
      await denied.locator('#retry-console').click();
      await denied.waitForFunction(()=>crossOriginIsolated&&pythonReady,{},{timeout:60000});
      assert.equal(await denied.locator('#retry-console').isVisible(),false);
      await deniedContext.close();
    }
    const fileContext=await browser.newContext();
    await fileContext.route('https://cdn.jsdelivr.net/**',route=>route.abort());
    const filePage=await fileContext.newPage();await filePage.goto('file://'+path.join(root,'python/index.html'));
    assert.equal(await filePage.evaluate(()=>supportedOrigin),false);
    assert.equal(await filePage.locator('#run').isEnabled(),false);
    assert.ok((await filePage.locator('#status').textContent()).includes('local HTML file or a sandboxed preview'));
    assert.equal(await filePage.evaluate(()=>worker===null),true);
    await fileContext.close();
    console.log('PASS: Python Monaco tabs/explorer, migration, paths/move, persistence, actual imports/reloads, console input, test/file modes, downloads/ZIP, delete/reset and Stop');
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
