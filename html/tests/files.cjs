// NODE_PATH=/path/to/node_modules node html/tests/files.cjs
// Requires playwright and fflate. Set CHROME_PATH if Chrome lives elsewhere.
const {chromium} = require('playwright');
const {unzipSync} = require('fflate');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'../..');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf'};
const server = http.createServer((req,res) => {
  let name = path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if (!name.startsWith(root+path.sep)) {res.writeHead(403).end();return;}
  if (fs.existsSync(name) && fs.statSync(name).isDirectory()) name=path.join(name,'index.html');
  fs.readFile(name,(error,data) => {res.writeHead(error?404:200,{'Content-Type':types[path.extname(name)]||'application/octet-stream'});res.end(error?'Not found':data);});
});
async function main() {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try {
    const page = await browser.newPage();
    const errors=[]; page.on('pageerror',error => {
      // Monaco cancels pending language work when a model is removed.
      if (error.name === 'Canceled' && error.stack?.includes('/vendor/monaco/')) return;
      errors.push(error.stack || error.message);
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/html/`);
    await page.evaluate(() => workspaceReady);
    assert.equal(await page.locator('#explorer').isVisible(),false);
    await page.locator('#toggle-explorer').click();
    await page.waitForFunction(() => typeof editor !== 'undefined' && editor !== null);
    const edit = text => page.evaluate(text => {editor.setValue(text);},text);
    const rename = async name => {
      const path = await page.locator('[role=tab][aria-selected=true]').getAttribute('aria-label');
      await page.locator('.explorer-name').filter({hasText:path.split('/').pop()}).filter({visible:true}).first().click({button:'right'});
      await page.locator('#context-rename').click();
      await page.locator('#file-path').fill(name);
      await page.locator('#rename-file-form button[type=submit]').click();
    };
    const create = async name => {
      await page.locator('#new-file').click();
      if (name) await page.locator('#new-file-path').fill(name);
      await page.locator('#confirm-new-file').click();
    };
    const initialCount=await page.evaluate(() => project.files.length);
    await page.locator('#new-file').click(); await page.locator('#cancel-new-file').click();
    assert.equal(await page.evaluate(() => project.files.length),initialCount);
    await page.locator('#new-file').click(); await page.locator('#new-file-path').fill('file1.html');
    await page.locator('#confirm-new-file').click();
    assert.ok((await page.locator('#new-file-error').textContent()).includes('already exists'));
    await page.keyboard.press('Escape');
    await edit('<title>Home</title><link rel="stylesheet" href="../styles/main.css"><h1>Home</h1><img src="../images/pixel.png"><audio controls src="../audio/tone.wav"></audio><video controls src="../videos/clip.webm"></video><script src="../scripts/main.js"></script>');
    await rename('pages/home.html');
    await create('styles/main.css');
    await edit('h1{color:rgb(255, 0, 0)} body{background-image:url(../images/pixel.png)}');
    await create('scripts/main.js');
    await edit('document.title="Script works";');
    assert.equal(await page.evaluate(() => editor.getModel().getLanguageId()),'javascript');
    // Generate a real decodable WebM in the browser, and a one-second PCM WAV.
    const video = Buffer.from(await page.evaluate(async () => {
      const canvas = document.createElement('canvas'); canvas.width=16;canvas.height=16;
      canvas.getContext('2d').fillRect(0,0,16,16);
      const stream=canvas.captureStream(10), recorder=new MediaRecorder(stream,{mimeType:'video/webm'}), chunks=[];
      const done=new Promise(resolve => {recorder.ondataavailable=e=>chunks.push(e.data);recorder.onstop=async()=>resolve([...new Uint8Array(await new Blob(chunks).arrayBuffer())]);});
      recorder.start(); await new Promise(resolve=>setTimeout(resolve,250)); recorder.stop(); stream.getTracks().forEach(track=>track.stop()); return done;
    }));
    const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=','base64');
    const wav=Buffer.alloc(44+16000); wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(16000,40);
    await page.locator('#media-files').setInputFiles([{name:'pixel.png',mimeType:'image/png',buffer:png},{name:'tone.wav',mimeType:'audio/wav',buffer:wav},{name:'clip.webm',mimeType:'video/webm',buffer:video}]);
    await page.waitForFunction(() => project.files.length===6);
    await page.waitForFunction(() => document.querySelector('#media-view img')?.naturalWidth===1);
    assert.equal(await page.locator('#code').isVisible(),false);
    await page.locator('#file-tab-0').click();
    await page.waitForFunction(() => document.querySelector('#preview').title==='Script works');
    assert.equal(await page.locator('#preview-title').textContent(),'Script works');
    assert.equal(await page.locator('.browser-bar').isVisible(),true);
    let frame=page.frameLocator('#preview');
    await frame.locator('img').evaluate(image => image.decode());
    await frame.locator('audio').evaluate(audio => new Promise((resolve,reject) => {if(audio.readyState>=1)return resolve();audio.onloadedmetadata=resolve;audio.onerror=()=>reject(Error('Audio did not load'));}));
    await frame.locator('video').evaluate(video => new Promise((resolve,reject) => {if(video.readyState>=1)return resolve();video.onloadedmetadata=resolve;video.onerror=()=>reject(Error('Video did not load'));}));
    assert.equal(await frame.locator('h1').evaluate(el=>getComputedStyle(el).color),'rgb(255, 0, 0)');
    assert.ok((await frame.locator('body').evaluate(el=>getComputedStyle(el).backgroundImage)).includes('blob:'));
    await page.evaluate(() => persist());
    await page.reload(); await page.evaluate(() => workspaceReady);
    assert.equal(await page.locator('#explorer').isVisible(),false);
    await page.locator('#toggle-explorer').click();
    await page.waitForFunction(() => editor !== null);
    assert.equal(await page.locator('#file-tabs [role=tab]').count(),4);
    await page.frameLocator('#preview').locator('img').evaluate(image=>image.decode());
    // Each single-file download must match the active tab's exact source/bytes.
    for (const name of ['pages/home.html','styles/main.css','scripts/main.js','images/pixel.png']) {
      await page.locator(`[data-path="${name}"] .explorer-name`).click();
      const expected = await page.evaluate(async () => {
        saveCurrent(); const file=currentFile();
        return file.blob ? [...new Uint8Array(await file.blob.arrayBuffer())] : [...new TextEncoder().encode(file.content)];
      });
      const pending=page.waitForEvent('download');
      await page.locator('#menu-toggle').click(); await page.locator('#download').click();
      const single=await pending;
      assert.equal(single.suggestedFilename(),name.split('/').pop());
      assert.deepEqual(fs.readFileSync(await single.path()),Buffer.from(expected));
    }
    await page.locator('[data-path="pages/home.html"] .explorer-name').click();
    const selectedBeforeContextDownload=await page.locator('[role=tab][aria-selected=true]').getAttribute('aria-label');
    await page.locator('[data-path="audio/tone.wav"]').click({button:'right'});
    const contextDownloadPromise=page.waitForEvent('download');
    await page.locator('#context-download').click();
    const contextDownload=await contextDownloadPromise;
    assert.equal(contextDownload.suggestedFilename(),'tone.wav');
    assert.deepEqual(fs.readFileSync(await contextDownload.path()),wav);
    assert.equal(await page.locator('[role=tab][aria-selected=true]').getAttribute('aria-label'),selectedBeforeContextDownload);
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#menu-toggle').click(); await page.locator('#download-project').click();
    const download=await downloadPromise;
    const zip=fs.readFileSync(await download.path()); const entries=unzipSync(zip);
    assert.deepEqual(Object.keys(entries).sort(),await page.evaluate(() => project.files.map(file=>file.path).sort()));
    assert.deepEqual(Buffer.from(entries['images/pixel.png']),png);
    assert.deepEqual(Buffer.from(entries['audio/tone.wav']),wav);
    assert.deepEqual(Buffer.from(entries['videos/clip.webm']),video);
    assert.ok(Buffer.from(entries['pages/home.html']).toString().includes('../images/pixel.png'));
    // Closing a tab keeps its file and needs no confirmation.
    await page.locator('.close-file').nth(3).click();
    assert.equal(await page.locator('#close-file-dialog').isVisible(),false);
    assert.equal(await page.locator('#file-tabs [role=tab]').count(),3);
    assert.equal(await page.evaluate(() => project.files.length),6);
    const closedTabZIPPromise=page.waitForEvent('download');
    await page.locator('#menu-toggle').click(); await page.locator('#download-project').click();
    const closedTabZIP=unzipSync(fs.readFileSync(await (await closedTabZIPPromise).path()));
    assert.deepEqual(Object.keys(closedTabZIP).sort(),Object.keys(entries).sort());
    assert.deepEqual(Buffer.from(closedTabZIP['images/pixel.png']),png);
    await page.locator('[data-path="images/pixel.png"] .explorer-name').click();
    await page.waitForFunction(() => document.querySelector('#media-view img')?.naturalWidth===1);
    assert.equal(await page.locator('#file-tabs [role=tab]').count(),4);
    // Deletion is a separate explorer action, with cancel and confirmation.
    await page.locator('[data-path="images/pixel.png"] .delete-file').click();
    await page.locator('#cancel-close-file').click(); assert.equal(await page.evaluate(() => project.files.length),6);
    await page.locator('[data-path="images/pixel.png"] .delete-file').click(); await page.locator('#confirm-close-file').click();
    assert.equal(await page.evaluate(() => project.files.length),5);
    await page.locator('#file').setInputFiles({name:'project.zip',mimeType:'application/zip',buffer:zip});
    await page.waitForFunction(() => project.files.length===6);
    await page.frameLocator('#preview').locator('img').evaluate(image=>image.decode());
    // Folder paths and binary bytes survive the round trip.
    assert.equal(await page.evaluate(async () => {
      await persist(); const saved=await Workspace.load(database);return saved.files.find(f=>f.path==='audio/tone.wav').blob.size;
    }),wav.length);
    // Deleting empty files is immediate; whitespace still counts as content.
    await create();
    await page.locator('.explorer-file:has([aria-current=true]) .delete-file').click();
    assert.equal(await page.locator('#close-file-dialog').isVisible(),false);
    assert.equal(await page.evaluate(() => project.files.length),6);
    await create(); await edit(' ');
    await page.locator('.explorer-file:has([aria-current=true]) .delete-file').click();
    assert.equal(await page.locator('#close-file-dialog').isVisible(),true);
    await page.locator('#confirm-close-file').click();
    assert.equal(await page.evaluate(() => project.files.length),6);
    await page.evaluate(() => persist());
    // Reject unsafe ZIP paths without replacing the current workspace.
    const badZIP = require('fflate').zipSync({'../escape.png':png});
    await page.locator('#file').setInputFiles({name:'invalid.zip',mimeType:'application/zip',buffer:Buffer.from(badZIP)});
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('invalid file path'));
    assert.equal(await page.evaluate(() => project.files.length),6);
    // Closing the last tab leaves the project intact, including across reload.
    for (const close of await page.locator('.close-file').all()) await close.click();
    assert.equal(await page.locator('#empty-editor').isVisible(),true);
    assert.equal(await page.evaluate(() => project.files.length),6);
    await page.evaluate(() => persist()); await page.reload(); await page.evaluate(() => workspaceReady);
    assert.equal(await page.locator('#explorer').isVisible(),false);
    await page.locator('#toggle-explorer').click();
    assert.equal(await page.locator('#file-tabs [role=tab]').count(),0);
    await page.locator('[data-path="pages/home.html"] .explorer-name').dblclick();
    assert.equal(await page.locator('#rename-file-dialog').isVisible(),false);
    await page.locator('[role=tab][aria-selected=true]').dblclick();
    assert.equal(await page.locator('#rename-file-dialog').isVisible(),false);
    await page.locator('[data-path="pages/home.html"]').click({button:'right'});
    await page.locator('#context-rename').click();
    assert.equal(await page.locator('#rename-file-dialog').isVisible(),true);
    await page.locator('#cancel-rename-file').click();
    // Drag an open file into a folder, then back to the root. Content and tabs survive.
    await page.locator('[data-path="images/pixel.png"]').dragTo(page.locator('[data-folder="pages/"] > summary'));
    assert.equal(await page.locator('[data-path="pages/pixel.png"]').count(),1);
    await page.locator('[data-path="pages/pixel.png"]').dragTo(page.locator('.explorer-heading'));
    assert.equal(await page.locator('[data-path="pixel.png"]').count(),1);
    await page.locator('[data-path="pixel.png"] .explorer-name').click();
    await page.waitForFunction(() => document.querySelector('#media-view img')?.naturalWidth===1);
    await page.locator('[data-path="pixel.png"]').dragTo(page.locator('[data-folder="pages/"] > summary'));
    assert.equal(await page.locator('[role=tab][aria-selected=true]').getAttribute('aria-label'),'pages/pixel.png');
    // Tabs show only the filename; full paths remain in tooltips.
    await rename('pages/a-very-long-folder-name-for-media/pixel.png');
    assert.equal(await page.locator('[role=tab][aria-selected=true]').textContent(),'pixel.png');
    await rename('pages/a-very-long-folder-name-for-media/a-very-long-image-filename.png');
    assert.equal(Array.from(await page.locator('[role=tab][aria-selected=true]').textContent()).length,20);
    assert.ok((await page.locator('[role=tab][aria-selected=true]').getAttribute('title')).includes('pages/a-very-long-folder-name-for-media/a-very-long-image-filename.png'));
    await page.evaluate(() => persist()); await page.reload(); await page.evaluate(() => workspaceReady);
    assert.equal(await page.locator('#explorer').isVisible(),false);
    await page.locator('#toggle-explorer').click();
    assert.equal(await page.locator('[data-path="pages/a-very-long-folder-name-for-media/a-very-long-image-filename.png"]').count(),1);
    await create('home.html');
    await page.evaluate(() => persist());
    await page.locator('[data-path="home.html"]').dragTo(page.locator('[data-folder="pages/"] > summary'));
    assert.equal(await page.locator('[data-path="home.html"]').count(),1);
    assert.ok((await page.locator('#status').textContent()).includes('already contains'));
    await page.locator('[data-path="home.html"] .delete-file').click();
    await page.locator('[data-path="pages/home.html"] .explorer-name').click();
    // Context menus create in the chosen folder and delete files or whole subtrees.
    await page.locator('.explorer-heading').click({button:'right'});
    assert.equal(await page.locator('#context-delete').isVisible(),false);
    await page.locator('#context-new-file').click();
    await page.locator('#confirm-new-file').click();
    await rename('scratch/nested/keep.html'); await edit('<h1>Keep until confirmed</h1>');
    await page.locator('[data-folder="scratch/"] > summary').click({button:'right'});
    await page.locator('#context-new-file').click();
    await page.locator('#confirm-new-file').click();
    assert.equal(await page.locator('[role=tab][aria-selected=true]').getAttribute('aria-label'),'scratch/file1.html');
    await page.locator('[data-path="scratch/file1.html"]').click({button:'right'});
    await page.locator('#context-delete').click();
    assert.equal(await page.locator('#close-file-dialog').isVisible(),false);
    assert.equal(await page.locator('[data-path="scratch/file1.html"]').count(),0);
    await page.locator('[data-folder="scratch/"] > summary').click({button:'right'});
    await page.locator('#context-delete').click();
    assert.equal(await page.locator('#close-file-title').textContent(),'Delete folder?');
    await page.locator('#cancel-close-file').click();
    assert.equal(await page.locator('[data-path="scratch/nested/keep.html"]').count(),1);
    await page.locator('[data-folder="scratch/"] > summary').click({button:'right'});
    await page.locator('#context-delete').click(); await page.locator('#confirm-close-file').click();
    assert.equal(await page.locator('[data-folder="scratch/"]').count(),0);
    assert.equal(await page.evaluate(() => project.openFiles.some(path => path.startsWith('scratch/'))),false);
    await page.locator('[data-folder="pages/"] > summary').click({button:'right'});
    await page.keyboard.press('Escape'); assert.equal(await page.locator('#explorer-menu').isVisible(),false);
    await page.evaluate(() => persist()); await page.reload(); await page.evaluate(() => workspaceReady);
    assert.equal(await page.locator('#explorer').isVisible(),false);
    await page.locator('#toggle-explorer').click();
    assert.equal(await page.locator('[data-folder="scratch/"]').count(),0);
    await page.locator('[data-path="pages/home.html"] .explorer-name').click();
    await page.locator('#toggle-explorer').click(); assert.equal(await page.locator('#explorer').isVisible(),false);
    await page.locator('#toggle-explorer').click();
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    await page.setViewportSize({width:1280,height:800});
    await page.waitForFunction(() => editor && Math.abs(editor.getLayoutInfo().width-document.querySelector('#editor-panel').clientWidth)<3);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.screenshot({path:'/tmp/html-terminal-media.png',fullPage:true});
    assert.deepEqual(errors,[]);
    await page.locator('#toggle-preview').click();
    assert.equal(await page.locator('#preview-panel').isVisible(),false);
    assert.equal(await page.locator('#splitter').isVisible(),false);
    await page.waitForFunction(() => document.querySelector('#editor-panel').clientWidth === document.querySelector('#workspace').clientWidth);
    await page.locator('#toggle-preview').click();
    assert.equal(await page.locator('#preview-panel').isVisible(),true);
    assert.equal(await page.locator('#splitter').isVisible(),true);
    await page.locator('#menu-toggle').click(); await page.locator('#viewport-mobile').click();
    assert.equal(await page.locator('#preview-device').evaluate(el => el.style.width),'390px');
    assert.equal(await page.locator('#viewport-mobile').getAttribute('aria-checked'),'true');
    await page.locator('#menu-toggle').click(); await page.locator('#viewport-tablet').click();
    assert.equal(await page.locator('#preview-device').evaluate(el => el.style.width),'768px');
    await page.evaluate(() => persist()); await page.reload(); await page.evaluate(() => workspaceReady);
    assert.equal(await page.locator('#viewport-tablet').getAttribute('aria-checked'),'true');
    assert.equal(await page.locator('#preview-device').evaluate(el => el.style.width),'768px');
    await page.locator('#menu-toggle').click(); await page.locator('#viewport-desktop').click();
    await page.waitForFunction(() => document.querySelector('#preview-device').clientWidth === document.querySelector('#preview-stage').clientWidth);
    const countBeforeReset=await page.evaluate(() => project.files.length);
    await page.locator('#menu-toggle').click(); await page.locator('#reset').click();
    assert.equal(await page.locator('#reset-dialog').isVisible(),true);
    await page.locator('#cancel-reset').click();
    assert.equal(await page.evaluate(() => project.files.length),countBeforeReset);
    await page.locator('#menu-toggle').click(); await page.locator('#reset').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => project.files.length),countBeforeReset);
    await page.locator('#menu-toggle').click(); await page.locator('#reset').click();
    await page.locator('#confirm-reset').click();
    assert.equal(await page.locator('#reset-dialog').isVisible(),false);
    assert.deepEqual(await page.evaluate(() => project.files.map(file=>({path:file.path,content:file.content}))),[{path:'file1.html',content:''}]);
    await page.evaluate(() => persist()); await page.reload(); await page.evaluate(() => workspaceReady);
    assert.equal(await page.evaluate(() => project.files.length),1);
    assert.equal(await page.evaluate(() => project.files[0].content),'');
    // A storage failure must not claim success or prevent ZIP export.
    await page.evaluate(async () => {database.close(); await persist();});
    assert.ok((await page.locator('#status').textContent()).includes('Could not save'));
    console.log('PASS: Monaco files, custom dialogs, media upload/decoding, CSS assets, IndexedDB reload, ZIP bytes/paths, delete/cancel, storage errors');
  } finally { await browser.close(); }
}
main().catch(error => {console.error(error);process.exitCode=1;}).finally(()=>server.close());
