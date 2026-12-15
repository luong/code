// Run with NODE_PATH pointing to Playwright. Set BROWSER=webkit to check the Safari engine.
const {chromium,webkit}=require('playwright');
const fs=require('fs'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'../..');
(async()=>{
const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch({headless:true,...(process.env.BROWSER==='webkit'?{}:{executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})});
try {
for(const device of [{name:'Mobile',width:390,height:844,touch:true},{name:'Tablet',width:800,height:1280,touch:true},{name:'Wide touch tablet',width:1366,height:1024,touch:true},{name:'Tablet with mouse',width:1024,height:768,touch:false},{name:'Desktop',width:1440,height:900,touch:false}]){
const context=await browser.newContext({viewport:{width:device.width,height:device.height},hasTouch:device.touch,isMobile:device.touch,acceptDownloads:true});const page=await context.newPage();
await page.route('http://test/**',route=>{const path=route.request().url().replace('http://test/','');if(path==='html/vendor/monaco/vs/loader.js')return route.abort();try{route.fulfill({body:fs.readFileSync(root+'/'+path),contentType:path.endsWith('.css')?'text/css':path.endsWith('.js')?'text/javascript':'text/html'})}catch{route.fulfill({status:404,body:''})}});
await page.goto('http://test/html/index.html');await page.locator('#toggle-explorer').click();
let more=page.locator('[data-path="index.html"] .touch-file-actions');assert.equal(await more.isVisible(),device.touch||device.width<=1024);
if(device.touch){
await more.tap();assert(await page.locator('#explorer-menu').isVisible());assert.equal(await more.getAttribute('aria-expanded'),'true');
const box=await page.locator('#explorer-menu').boundingBox();assert(box.x>=0&&box.x+box.width<=device.width&&box.y+box.height<=device.height);
await page.locator('#context-rename').tap();await page.locator('#file-path').fill('renamed.html');await page.locator('#rename-file-form button[type=submit]').tap();
more=page.locator('[data-path="renamed.html"] .touch-file-actions');await more.tap();const download=page.waitForEvent('download');await page.locator('#context-download').tap();assert.equal((await download).suggestedFilename(),'renamed.html');
await more.tap();await page.locator('header').tap();assert.equal(await page.locator('#explorer-menu').isVisible(),false);
await page.locator('.explorer-heading .touch-file-actions').tap();await page.locator('#context-new-folder').tap();await page.locator('#folder-path').fill('tools');await page.locator('#folder-form button[type=submit]').tap();
await page.locator('[data-folder="tools/"] summary .touch-file-actions').tap();assert(await page.locator('#context-new-file').isVisible());assert(await page.locator('#context-delete').isVisible());await page.locator('header').tap();
await more.tap();await page.locator('#context-delete').tap();if(await page.locator('#close-file-dialog').isVisible())await page.locator('#confirm-close-file').tap();assert.equal(await page.locator('[data-path="renamed.html"]').count(),0);
} else {if(device.width<=1024){await more.click();assert(await page.locator('#explorer-menu').isVisible());await page.locator('header').click();}await page.locator('[data-path="index.html"]').click({button:'right'});assert(await page.locator('#explorer-menu').isVisible());}
console.log('PASS '+device.name);await context.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
