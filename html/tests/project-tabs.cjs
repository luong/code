// Run with jsdom installed: NODE_PATH=/path/to/node_modules node html/tests/project-tabs.cjs
const {JSDOM} = require('jsdom');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

function setup(saved = {}, enhanced = false) {
  const dom = new JSDOM(html, {url:'https://terminal.test/html/', runScripts:'outside-only'});
  const w = dom.window;
  w.matchMedia = () => ({matches:false, addEventListener(){}});
  w.ResizeObserver = class { observe(){} };
  w.confirm = () => true;
  w.HTMLDialogElement.prototype.showModal = function(){this.open=true;};
  w.HTMLDialogElement.prototype.close = function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  for (const [key, value] of Object.entries(saved)) w.localStorage.setItem(key, value);
  w.eval(source + '\nwindow.inspectProject = () => ({...project});');
  if (enhanced) {
    const models = [];
    w.monaco = {
      Uri:{parse:value => value}, KeyMod:{CtrlCmd:1}, KeyCode:{Enter:2},
      editor:{
        createModel(value, language) {
          const listeners = [];
          const model = {getValue:() => value, setValue(next){ value=next; listeners.forEach(fn => fn()); }, getLanguageId:() => language, onDidChangeContent(fn){listeners.push(fn);} };
          models.push(model); return model;
        },
        create(element, options) {
          let model = options.model;
          return { getValue:() => model.getValue(), getModel:() => model, setModel(next){model=next;}, saveViewState:() => ({}), restoreViewState(){}, updateOptions(){}, focus(){}, addCommand(){}, dispose(){} };
        }
      }
    };
    w.require = (deps, ready) => ready(); w.require.config = () => {};
    w.document.querySelector('script[src="vendor/monaco/vs/loader.js"]').onload();
    w.editCode = value => models[['html','css','javascript'].indexOf(w.inspectProject().active)].setValue(value);
  } else {
    w.editCode = value => { const input=w.document.getElementById('code'); input.value=value; input.dispatchEvent(new w.Event('input')); };
  }
  return {dom,w,$:id => w.document.getElementById(id)};
}

async function main() {
  const fresh = setup();
  assert.equal(fresh.w.inspectProject().path,'file1.html');
  fresh.$('new').click();
  assert.equal(fresh.w.inspectProject().path,'file2.html');
  fresh.$('new').click();
  assert.equal(fresh.w.inspectProject().path,'file3.html');
  assert.deepEqual([...fresh.$('preview-tabs').children].map(tab=>tab.textContent),['My first page','file2.html','file3.html']);
  Object.defineProperty(fresh.$('file'),'files',{configurable:true,value:[{name:'file1.html',text:async () => '<h1>Imported</h1>'}]});
  await fresh.$('file').onchange();
  assert.equal(fresh.w.inspectProject().path,'file1-2.html');
  fresh.$('preview-tab-0').parentElement.querySelector('.close-preview-tab').click();
  assert.equal(fresh.$('close-tab-dialog').open,true);
  assert.equal(fresh.$('close-tab-name').textContent,'file1.html');
  fresh.$('cancel-close-tab').click();
  assert.equal(fresh.$('preview-tabs').children.length,3);
  fresh.$('preview-tab-0').parentElement.querySelector('.close-preview-tab').click();
  fresh.$('confirm-close-tab').click();
  assert.equal(fresh.$('preview-tabs').children.length,2);
  assert.equal(fresh.w.inspectProject().path,'file1-2.html');
  assert.equal(fresh.$('preview-tab-1').getAttribute('aria-selected'),'true');
  fresh.$('preview-tab-1').parentElement.querySelector('.close-preview-tab').click();
  fresh.$('confirm-close-tab').click();
  assert.equal(fresh.w.inspectProject().path,'file2.html');
  fresh.$('preview-tab-0').parentElement.querySelector('.close-preview-tab').click();
  fresh.$('confirm-close-tab').click();
  assert.equal(fresh.$('preview-tabs').children.length,1);
  assert.equal(fresh.w.inspectProject().html,'');
  const remaining=JSON.parse(fresh.w.localStorage.getItem('html-terminal-workspace-v1'));
  assert.equal(remaining.projects.length,1);
  assert.equal(remaining.projects[0].html,'');
  fresh.dom.window.close();
for (const enhanced of [false,true]) {
  const {dom,w,$} = setup({'html-terminal-project-v1':JSON.stringify({html:'<title>Original</title><h1>First</h1>',css:'h1{color:red}',javascript:'console.log("first")'})},enhanced);
  assert.equal($('project-menu').contains($('new')),false);
  assert.equal($('preview-tabs').nextElementSibling.id,'new');
  assert.equal($('new').getAttribute('aria-label'),'New tab');
  assert.equal($('preview-path').textContent,'file1.html');
  $('preview-path').click();
  assert.equal($('preview-path-input').hidden,false);
  $('preview-path-input').value='pages/home';
  $('preview-path-input').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));
  assert.equal($('preview-path').textContent,'pages/home.html');
  $('preview-path').click();
  $('preview-path-input').value='discard.html';
  $('preview-path-input').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));
  assert.equal(w.inspectProject().path,'pages/home.html');
  assert.equal($('preview-tabs').children.length,1);
  w.editCode('<title>Old tab</title><h1>Saved HTML</h1>');
  $('css-tab').click(); w.editCode('h1{color:blue}');
  $('javascript-tab').click(); w.editCode('console.log("old-tab")');
  $('viewport').value='mobile'; $('viewport').dispatchEvent(new w.Event('change'));
  $('refresh').click();
  assert.equal($('preview-tab-0').textContent,'Old tab');
  $('new').click();
  assert.equal($('preview-tabs').children.length,2);
  assert.equal($('preview-path').textContent,'file1.html');
  $('preview-path').click();
  $('preview-path-input').value='pages/home.html';
  $('preview-path-input').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));
  assert.equal(w.inspectProject().path,'file1.html');
  assert.equal($('status').className,'error');
  assert.equal(w.inspectProject().html,'');
  assert.equal(w.inspectProject().css,'');
  assert.equal(w.inspectProject().javascript,'');
  assert.equal(w.inspectProject().active,'html');
  w.editCode('<title>New tab</title><h1>Second</h1>');
  Object.defineProperty($('file'),'files',{configurable:true,value:[{name:'style.css',text:async () => 'h1{color:green}'}]});
  await $('file').onchange();
  assert.equal(w.inspectProject().active,'css');
  Object.defineProperty($('file'),'files',{configurable:true,value:[{name:'invalid.json',text:async () => '{}'}]});
  await $('file').onchange();
  assert.equal(w.inspectProject().css,'h1{color:green}');
  $('viewport').value='tablet'; $('viewport').dispatchEvent(new w.Event('change'));
  $('refresh').click();
  $('preview-tab-0').click();
  assert.equal($('preview-tab-0').textContent,'Old tab');
  assert.equal($('preview-tab-1').textContent,'New tab');
  const old=w.inspectProject();
  assert.equal($('preview-path').textContent,'pages/home.html');
  assert.equal(old.html,'<title>Old tab</title><h1>Saved HTML</h1>');
  assert.equal(old.css,'h1{color:blue}');
  assert.equal(old.javascript,'console.log("old-tab")');
  assert.equal(old.active,'javascript');
  assert.equal($('viewport').value,'mobile');
  assert.ok($('preview').srcdoc.includes('Saved HTML'));
  $('preview-tab-1').click();
  assert.equal(w.inspectProject().css,'h1{color:green}');
  assert.equal(w.inspectProject().active,'css');
  assert.equal($('viewport').value,'tablet');
  assert.ok($('preview').srcdoc.includes('<title>New tab</title>'));
  $('preview-tab-0').click();
  assert.equal(w.inspectProject().html,old.html);
  $('preview-tab-0').dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  assert.equal($('preview-tab-1').getAttribute('aria-selected'),'true');
  assert.equal(w.document.activeElement.id,'preview-tab-1');
  const stored=w.localStorage.getItem('html-terminal-workspace-v1');
  const restored=setup({'html-terminal-workspace-v1':stored},enhanced);
  assert.equal(restored.$('preview-tabs').children.length,2);
  assert.equal(restored.$('preview-tab-1').getAttribute('aria-selected'),'true');
  restored.$('preview-tab-0').click();
  assert.equal(restored.w.inspectProject().html,old.html);
  assert.equal(restored.$('preview-path').textContent,'pages/home.html');
  assert.equal(restored.w.inspectProject().css,old.css);
  w.confirm = () => false;
  $('reset').click();
  assert.equal($('preview-tabs').children.length,2);
  w.confirm = () => true;
  $('reset').click();
  assert.equal($('preview-tabs').children.length,1);
  assert.equal(w.inspectProject().path,'file1.html');
  assert.match(w.inspectProject().html,/<title>My first page<\/title>/);
  assert.equal(w.inspectProject().css,'');
  assert.equal(w.inspectProject().javascript,'');
  assert.equal(w.inspectProject().active,'html');
  assert.equal(w.localStorage.getItem('html-terminal-project-v1'),null);
  const resetReload=setup({'html-terminal-workspace-v1':w.localStorage.getItem('html-terminal-workspace-v1')},enhanced);
  assert.equal(resetReload.$('preview-tabs').children.length,1);
  assert.equal(resetReload.w.inspectProject().path,'file1.html');
  resetReload.dom.window.close();
  restored.dom.window.close(); dom.window.close();
  console.log(`PASS: ${enhanced?'Monaco':'textarea'} — New, independent HTML/CSS/JS, tab switching, preview, viewport, reset, keyboard, reload, legacy migration`);
}

}
main().catch(error => { console.error(error); process.exitCode = 1; });
