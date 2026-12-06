/* A local reference palette for an existing NASM editor. No navigation or execution. */
(() => {
  'use strict';
  const mounted = new WeakMap();
  const BLOCK = 24;
  let serial = 0;
  let indexed;
  const norm = s => String(s ?? '').normalize('NFKC').toLowerCase().trim();
  function elem(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function action(label, cls, handler) {
    const b = elem('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', handler);
    return b;
  }
  function dataIndex() {
    const db = window.CAMPUS_REFERENCE;
    if (!db?.entries) return null;
    if (indexed?.db === db) return indexed;
    const byName = new Map();
    const rank = new Map((db.popular || []).map((s, i) => [s, i]));
    for (const [name, entry] of Object.entries(db.entries)) {
      byName.set(norm(name), {name, family:name, corpus:norm(entry.search || entry.meaning), rank:rank.get(name) ?? 99999});
    }
    for (const [name, info] of Object.entries(db.aliases || {})) {
      if (db.entries[info[0]]) byName.set(norm(name), {name, family:info[0], corpus:norm(info[1]), rank:99999});
    }
    indexed = {db,byName};
    return indexed;
  }
  function matches(ix, query) {
    const q = norm(query);
    if (!q) return (ix.db.popular || []).map(k => ix.byName.get(norm(k))).filter(Boolean);
    const hits = [];
    // The site's global search supplies its preferred order across equally good hits.
    const hints = window.CampusCatalog?.suggest?.(q, 12) || [];
    const priority = new Map(hints.filter(h => h.kind === 'instructions').map((h,i) => [h.name,i]));
    for (const [lower, item] of ix.byName) {
      const score = lower === q ? 0 : lower.startsWith(q) ? 1 : lower.includes(q) ? 2 : item.corpus.includes(q) ? 3 : -1;
      if (score >= 0) hits.push({item,score,rank:priority.get(item.name) ?? 1000 + item.rank});
    }
    return hits.sort((a,b) => a.score - b.score || a.rank - b.rank || a.item.name.localeCompare(b.item.name,'en')).map(v=>v.item);
  }
  function readCaret(editor, ix) {
    if (!editor || typeof editor.value !== 'string') return null;
    const src=editor.value, a=editor.selectionStart ?? 0, b=editor.selectionEnd ?? a;
    if (a!==b) {
      const selection=src.slice(a,b).trim();
      if (/^[a-z][\w]*$/i.test(selection) && ix.byName.has(norm(selection))) return ix.byName.get(norm(selection));
    }
    const lineStart=src.lastIndexOf('\n',Math.max(0,a-1))+1;
    const end=src.indexOf('\n',a);
    const line=src.slice(lineStart,end<0?src.length:end).split(';',1)[0];
    const trimmed=line.replace(/^\s*(?:[\w.?@$]+:\s*)+/,'');
    const prefix=/^(?:(?:rep(?:z|nz|e|ne)?|lock|xacquire|xrelease|bnd|notrack|o(?:16|32|64)|a(?:16|32|64))\s+|\{[^}]+\}\s*)+/i;
    const op=/^([a-z][\w]*)\b/i.exec(trimmed.trimStart().replace(prefix,''));
    return op ? ix.byName.get(norm(op[1])) || null : null;
  }
  function representativeRows(rows) {
    const signatures=new Set(), chosen=[];
    const score=([ops,flags])=>{
      const f=flags.split(',');
      return Number(f.includes('ND'))*10+Number(f.includes('NOLONG'))*3+Number(f.includes('APX'))*2+
        Number(/reg_[a-z]+|mem_offs/.test(ops))*4+Number(/[?|]/.test(ops))*2-Number(/(?:32|64)\b/.test(ops));
    };
    for (const row of [...rows].sort((a,b)=>score(a)-score(b))) {
      const sig=row[0].replace(/(?:8|16|32|64|128|256|512)/g,'n');
      if (signatures.has(sig)) continue;
      signatures.add(sig);chosen.push(row);
      if(chosen.length===3)break;
    }
    return chosen;
  }
  function mount(root, {editor = null, currentMnemonic} = {}) {
    if (!root || typeof root.replaceChildren !== 'function') throw new TypeError('Հրամանների որոնման տարրը չի գտնվել։');
    mounted.get(root)?.dispose();
    const ix=dataIndex();
    if(!ix){root.replaceChildren(elem('p','nir-empty','Հրամանների տեղեկատուի տվյալները չեն բեռնվել։'));return {lookup:()=>false,dispose:()=>root.replaceChildren()};}
    const id='nir-'+(++serial), db=ix.db, ctrl=new AbortController(), signal=ctrl.signal;
    const box=elem('section','nir-box');box.setAttribute('aria-label','Խմբագրիչի հրամանների տեղեկատու');
    const head=elem('div','nir-head');const label=elem('label','nir-label','Հրամանների որոնում');label.htmlFor=id+'-q';
    const field=elem('div','nir-field');const input=elem('input','nir-input');input.id=id+'-q';input.type='search';input.placeholder='Օր.՝ idiv, jnz, գումարում';input.autocomplete='off';input.spellcheck=false;
    input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-haspopup','listbox');input.setAttribute('aria-controls',id+'-list');input.setAttribute('aria-expanded','false');field.append(input);
    const atCursor=action('','nir-caret',()=>lookup());atCursor.title='Բացել խմբագրիչի ընթացիկ հրամանը (F1)';atCursor.setAttribute('aria-keyshortcuts','F1');
    const close=action('Փակել','nir-close',()=>collapse(true));close.hidden=true;
    const actions=elem('div','nir-actions');actions.append(atCursor,close);head.append(label,field,actions);
    const panel=elem('div','nir-panel');panel.hidden=true;
    const left=elem('div','nir-left');const count=elem('p','nir-count');count.setAttribute('role','status');
    const opts=elem('div','nir-options');opts.id=id+'-list';opts.setAttribute('role','listbox');opts.setAttribute('aria-label','Հրամանների որոնման արդյունքները');
    const more=action('Ցույց տալ հաջորդները','nir-more',()=>{renderUntil(visible+BLOCK);});more.hidden=true;
    left.append(count,opts,more);
    const detail=elem('article','nir-detail');detail.tabIndex=-1;detail.setAttribute('aria-label','Ընտրված հրամանի նշանակությունը և գրելաձևերը');
    panel.append(left,detail);box.append(head,panel);root.replaceChildren(box);
    let found=[], active=-1, visible=0, frame=0, disposed=false, lastCursor='';
    function current(){
      const caret=readCaret(editor,ix);
      if(caret)return caret;
      if(typeof currentMnemonic!=='function')return null;
      const supplied=currentMnemonic();return ix.byName.get(norm(supplied)) || null;
    }
    function refreshCursor(){
      frame=0;if(disposed)return;
      const item=current(), key=item?.name||'';if(key===lastCursor && atCursor.childElementCount)return;lastCursor=key;
      atCursor.replaceChildren(elem('span','',key?'Տողի հրամանը՝ '+key:'Տողի հրամանը'),elem('kbd','','F1'));
      atCursor.disabled=!key;
    }
    function scheduleCursor(){if(!frame)frame=requestAnimationFrame(refreshCursor);}
    function expand(){panel.hidden=false;close.hidden=false;input.setAttribute('aria-expanded','true');}
    function revealSearch(){
      requestAnimationFrame(()=>{
        if(disposed || panel.hidden)return;
        const top=head.getBoundingClientRect().top, target=Math.round(innerHeight*.48);
        if(top>target || top<0)window.scrollBy(0,top-target);
      });
    }
    function focusEditorAgain(){
      if(!editor?.isConnected)return;
      const r=editor.getBoundingClientRect();
      editor.focus({preventScroll:r.bottom>0 && r.top<innerHeight});
    }
    function collapse(focusEditor){
      panel.hidden=true;close.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
      if(focusEditor)focusEditorAgain();
    }
    function selectedData(item){
      const obj=db.entries[item.family], alias=db.aliases?.[item.name], own=db.common?.[norm(item.name)];
      const body=own?.meaning || (alias ? [db.condtext?.[item.family],alias[1]].filter(Boolean).join(' '):obj.meaning);
      const code=own?.example || (alias?alias[2]:obj.example);
      const mode=own?.example || (!alias && obj.ownExample) ? (item.name==='JCXZ'?32:64) : (alias?.[3]||obj.bits);
      return {obj,body,code,mode,limit:own?.limits||obj.limits};
    }
    function rowView(item,row){
      const node=elem('div','nir-form');node.append(elem('code','nir-pattern',item.name+(row[0]?' '+row[0]:'')));
      if(row[1]){const fs=elem('span','nir-tags');for(const tag of row[1].split(',').filter(Boolean)){const badge=elem('abbr','nir-tag',tag);badge.title=db.flags[tag]||tag;fs.append(badge);}node.append(fs);}
      return node;
    }
    function insert(item){
      if (!editor?.isConnected || editor.disabled || editor.readOnly || typeof editor.setRangeText!=='function')return;
      const pos=editor.selectionStart ?? editor.value.length;
      editor.setRangeText(item.name.toLowerCase(),pos,pos,'end');
      editor.dispatchEvent(new Event('input',{bubbles:true}));
      focusEditorAgain();refreshCursor();
    }
    function showDetail(item){
      detail.replaceChildren();detail.scrollTop=0;
      if(!item){detail.append(elem('p','nir-empty','Այս որոնմամբ հրաման չգտնվեց։ Փորձիր ամբողջական անուն կամ հայերեն գործողություն։'));return;}
      const {obj,body,code,mode,limit}=selectedData(item);
      const titleRow=elem('div','nir-title-row');const title=elem('h3','nir-title',item.name);titleRow.append(title);
      const generic=Boolean(obj.alias?.length && item.name===item.family);
      if(editor && !editor.readOnly && !editor.disabled && !generic){const put=action('Տեղադրել կուրսորի մոտ','nir-insert',()=>insert(item));titleRow.append(put);}
      detail.append(titleRow,elem('p','nir-meaning',body));
      if(generic){
        const row=elem('div','nir-family'); row.append(elem('span','','Պայմանի ձևեր'));
        for(const name of obj.alias)row.append(action(name,'nir-pick',()=>lookup(name)));
        detail.append(row);
      }
      if(code){const example=elem('section','nir-example');const bar=elem('div','nir-example-header');bar.append(elem('span','','Օրինակ'));if(mode)bar.append(elem('small','','BITS '+mode));const pre=elem('pre');pre.append(elem('code','',code));example.append(bar,pre);detail.append(example);}
      if(limit){detail.append(elem('h4','nir-sub','Սահմանափակումներ'),elem('p','nir-limit',limit));}
      if(obj.rows?.length){
        detail.append(elem('h4','nir-sub','Օպերանդների ձևեր'));
        for(const row of representativeRows(obj.rows))detail.append(rowView(item,row));
        const full=elem('details','nir-full'); const summary=elem('summary','','Բոլոր ձևերը ('+obj.rows.length+')');full.append(summary);
        full.addEventListener('toggle',()=>{
          if(!full.open||full.childElementCount>1)return;
          const formList=elem('div','nir-all-forms');formList.tabIndex=0;formList.setAttribute('aria-label','Բոլոր ձևերն ու կոդավորման պայմանները');
          for(const row of obj.rows)formList.append(rowView(item,row));full.append(formList);
        });detail.append(full);
      }
    }
    function renderUntil(limit){
      const end=Math.min(found.length,limit);
      const frag=document.createDocumentFragment();for(let n=visible;n<end;n++){
        const item=found[n],b=action(item.name,'nir-option',()=>setActive(n,false));b.setAttribute('role','option');b.tabIndex=-1;b.id=id+'-item-'+n;b.setAttribute('aria-selected',String(n===active));frag.append(b);
      }
      opts.append(frag);visible=end;more.hidden=visible>=found.length;
    }
    function setActive(n,scroll){
      if(n<0||n>=found.length)return;
      opts.children[active]?.setAttribute('aria-selected','false');
      if(n>=visible)renderUntil(n+BLOCK);
      active=n;const b=opts.children[n];b.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',b.id);
      if(scroll){const a=b.getBoundingClientRect(),c=opts.getBoundingClientRect();if(a.top<c.top)opts.scrollTop+=a.top-c.top;else if(a.bottom>c.bottom)opts.scrollTop+=a.bottom-c.bottom;}
      showDetail(found[n]);
    }
    function search(){
      expand();found=matches(ix,input.value);active=-1;visible=0;opts.replaceChildren();opts.scrollTop=0;
      count.textContent=input.value.trim()?found.length+' արդյունք':'Հաճախ օգտագործվող հրամաններ';renderUntil(BLOCK);
      if(found.length)setActive(0,false);else{input.removeAttribute('aria-activedescendant');showDetail(null);}
    }
    function lookup(word){
      if(disposed)return false;
      const item=word?ix.byName.get(norm(word)):current();
      if(!item){input.value=word||'';search();input.focus({preventScroll:true});return false;}
      input.value=item.name;search();return true;
    }
    input.addEventListener('focus',()=>{if(panel.hidden)search();},{signal});input.addEventListener('input',search,{signal});
    input.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();collapse(true);return;}
      if(panel.hidden)search();
      if(!found.length)return;
      if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)){
        e.preventDefault();const d={ArrowDown:1,ArrowUp:-1,PageDown:8,PageUp:-8}[e.key];setActive(Math.min(found.length-1,Math.max(0,active+d)),true);
      } else if(e.key==='Enter'){e.preventDefault();detail.focus({preventScroll:true});}
    },{signal});
    box.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target!==input){e.preventDefault();collapse(true);}},{signal});
    if(editor){
      for(const name of ['input','click','keyup','select','focus']) editor.addEventListener(name,scheduleCursor,{signal});
      editor.addEventListener('keydown',e=>{
        if(e.key==='F1'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();lookup();input.focus({preventScroll:true});revealSearch();}
        else if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='f'){e.preventDefault();input.focus({preventScroll:true});revealSearch();}
      },{signal});
    }
    refreshCursor();
    scheduleCursor();
    const api={lookup,sync:scheduleCursor,dispose(){if(disposed)return;disposed=true;ctrl.abort();if(frame)cancelAnimationFrame(frame);if(mounted.get(root)===api)mounted.delete(root);box.remove();}};
    mounted.set(root,api);return api;
  }
  window.CampusInlineReference=Object.freeze({mount});
})();
