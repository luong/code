// NODE_PATH=/path/to/node_modules node sql/tests/structure-dialog.cjs (requires playwright).
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const server=http.createServer((req,res)=>{
  let filename=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!filename.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(filename)&&fs.statSync(filename).isDirectory())filename=path.join(filename,'index.html');
  fs.readFile(filename,(error,data)=>{res.writeHead(error?404:200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm'}[path.extname(filename)]||'application/octet-stream'});res.end(error?'Not found':data);});
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  try{
    for(const width of [320,390,1280]){
      const page=await browser.newPage({viewport:{width,height:844}});
      await page.goto(`http://127.0.0.1:${server.address().port}/sql/`);
      await page.waitForFunction(()=>!document.querySelector('#new-table').disabled);
      await page.locator('#new-table').click();
      const label=await page.locator('.table-name-row>span').boundingBox(),input=await page.locator('#table-name').boundingBox();
      assert.ok(input.x>=label.x+label.width);
      assert.ok(Math.abs(label.y+label.height/2-input.y-input.height/2)<2);
      const remove=page.locator('#fields tr').first().locator('button').last();
      await remove.scrollIntoViewIfNeeded();
      assert.equal(await remove.evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');
      assert.ok((await remove.boundingBox()).height<=44);
      assert.equal(await page.locator('#fields tr').count(),2);
      await remove.click();assert.equal(await page.locator('#fields tr').count(),1);
      await page.locator('#add-field').click();assert.equal(await page.locator('#fields tr').count(),2);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.close();
    }
    console.log('PASS: inline table name and working single-line Remove at 320px, 390px and desktop');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
