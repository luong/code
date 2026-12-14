'use strict';
// Keep CSS source positions aligned with the HTML model so edits apply in place.
window.enableEmbeddedCSS = monaco => {
  const models = new WeakMap();
  const worker = monaco.editor.createWebWorker({moduleId:'vs/language/css/cssWorker',label:'css',createData:{languageId:'css',options:monaco.languages.css.cssDefaults.options}});
  function regionAt(text,offset) {
    for (const match of text.matchAll(/<style\b[^>]*>([\s\S]*?)(?:<\/style\s*>|$)/gi)) {
      const start = match.index+match[0].indexOf('>')+1, end = start+match[1].length;
      if (offset>=start && offset<=end) return {start,end,attribute:false};
    }
    for (const match of text.matchAll(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi)) {
      const start = match.index+match[0].indexOf(match[1])+1, end = start+match[2].length;
      if (offset>=start && offset<=end) return {start,end,attribute:true};
    }
    return null;
  }
  function range(value) {return new monaco.Range(value.start.line+1,value.start.character+1,value.end.line+1,value.end.character+1);}
  const provider = monaco.languages.registerCompletionItemProvider('html',{
    triggerCharacters:[':', ' ', '-', '#', '.'],
    async provideCompletionItems(model,position,context,token) {
      const text = model.getValue(), version = model.getVersionId(), region = regionAt(text,model.getOffsetAt(position));
      if (!region) return null;
      const mask = text.replace(/[^\r\n]/g,' ');
      const content = region.attribute ? mask.slice(0,region.start-2)+'a{'+text.slice(region.start,region.end)+'}'+mask.slice(region.end+1) : mask.slice(0,region.start)+text.slice(region.start,region.end)+mask.slice(region.end);
      let css = models.get(model);
      if (!css) {
        css = monaco.editor.createModel(content,'plaintext');models.set(model,css);
        model.onWillDispose(()=>css.dispose());
      } else if (css.getValue()!==content) css.setValue(content);
      try {
        const proxy = await worker.withSyncedResources([css.uri]);
        const result = await proxy.doComplete(css.uri.toString(),{line:position.lineNumber-1,character:position.column-1});
        if (token.isCancellationRequested || model.isDisposed() || model.getVersionId()!==version) return null;
        const word = model.getWordUntilPosition(position);
        return {incomplete:!!result?.isIncomplete,suggestions:(result?.items || []).map(item=>({
          label:item.label,kind:item.kind ? item.kind-1 : monaco.languages.CompletionItemKind.Property,
          insertText:item.textEdit?.newText || item.insertText || item.label,
          insertTextRules:item.insertTextFormat===2 ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet : undefined,
          range:item.textEdit ? range(item.textEdit.range) : new monaco.Range(position.lineNumber,word.startColumn,position.lineNumber,word.endColumn),
          detail:item.detail,documentation:typeof item.documentation==='string' ? item.documentation : item.documentation ? {value:item.documentation.value} : undefined,
          sortText:'0_'+(item.sortText || item.label),filterText:item.filterText
        }))};
      } catch (error) {
        if (token.isCancellationRequested || model.isDisposed()) return null;
        console.error('Embedded CSS completion failed',error);return null;
      }
    }
  });
  // Emmet's HTML provider misinterprets embedded CSS as markup; let the CSS
  // language service handle those regions instead.
  if (window.emmetMonaco) {
    const emmetHost = {...monaco,languages:{...monaco.languages,
      registerCompletionItemProvider(language,completion) {
        return monaco.languages.registerCompletionItemProvider(language,{...completion,
          provideCompletionItems(model,position,...args) {
            if (model.isDisposed() || position.lineNumber<1 || position.lineNumber>model.getLineCount()) return null;
            if (language==='html' && regionAt(model.getValue(),model.getOffsetAt(position))) return null;
            return completion.provideCompletionItems(model,position,...args);
          }
        });
      }
    }};
    emmetMonaco.emmetHTML(emmetHost); emmetMonaco.emmetCSS(emmetHost);
  }
  return {dispose(){provider.dispose();worker.dispose();}};
};
