// Requires playwright. NODE_PATH=/path/to/node_modules node html/tests/autocomplete.cjs
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const server=http.createServer((req,res)=>{
  let filename=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!filename.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(filename)&&fs.statSync(filename).isDirectory())filename=path.join(filename,'index.html');
  fs.readFile(filename,(error,data)=>{res.writeHead(error?404:200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf'}[path.extname(filename)]||'application/octet-stream'});res.end(error?'Not found':data);});
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',error=>{errors.push(error.message);if(process.env.DEBUG_TEST)console.error(error.stack);});
    page.on('console',message=>{if(message.type()==='error'){errors.push(message.text());if(process.env.DEBUG_TEST)for(const arg of message.args())arg.evaluate(value=>value?.stack || String(value)).then(value=>console.error(value));}});
    await page.goto(`http://127.0.0.1:${server.address().port}/html/`);await page.waitForFunction(()=>editor!==null);
    async function type(prefix,text){
      await page.evaluate(prefix=>{editor.getContribution('snippetController2')?.cancel();editor.trigger('test','hideSuggestWidget',{});editor.setValue(prefix);const lines=prefix.split('\n');editor.setPosition({lineNumber:lines.length,column:lines.at(-1).length+1});editor.focus();},prefix);
      await page.locator('.monaco-editor textarea').pressSequentially(text,{delay:80});
    }
    const suggestion=label=>page.locator('.suggest-widget.visible .monaco-list-row').filter({has:page.locator('.label-name').filter({hasText:new RegExp('^'+label+'$')})}).first();
    await type('','<di');await suggestion('div').waitFor();
    await type('<div ','cl');await suggestion('class').waitFor();
    await type('<style>\nbody {\n  ','col');await suggestion('color').waitFor();
    await suggestion('color').click();await page.locator('.monaco-editor textarea').press('Tab');
    assert.ok(await page.evaluate(()=>editor.getValue().includes('color:')));
    await type('<div style="">','');
    await page.evaluate(()=>{editor.setPosition({lineNumber:1,column:13});editor.focus();});
    await page.locator('.monaco-editor textarea').pressSequentially('col',{delay:80});await suggestion('color').waitFor();
    await page.locator('#new-file').click();await page.locator('#new-file-path').fill('style.css');await page.locator('#confirm-new-file').click();
    await type('body {\n  ','col');try {await suggestion('color').waitFor({timeout:5000});} catch(error){console.log(await page.evaluate(()=>({language:editor.getModel().getLanguageId(),text:editor.getValue(),file:currentFile().path})));console.log(await page.locator('.suggest-widget.visible .monaco-list-row').allTextContents());throw error;}
    assert.deepEqual(errors,[]);
    console.log('PASS: automatic HTML tags/attributes, CSS files, embedded <style>/style attributes and completion insertion');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
