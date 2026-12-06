/* Reference UI for NASM campus. Data comes from window.CAMPUS_REFERENCE. */
(() => {
  'use strict';
  const PAGE_SIZE = 12;
  const FORM_PAGE_SIZE = 8;
  // These directive examples need an external symbol/file, an object format,
  // or a previously declared structure.
  const contextualDirectives = new Set([
    'INCBIN','DEFAULT REL / DEFAULT ABS','EXTERN / REQUIRED','COMMON',
    'ISTRUC / AT / IEND','REL / ABS','WRT','%include / %use'
  ]);
  const toSearch = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[։․,]/g, ' ').replace(/\s+/g, ' ').trim();
  const formatNumber = n => new Intl.NumberFormat('hy-AM').format(n);
  const el = (tag, cls = '', text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function button(label, cls, action) {
    const b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }
  function urlLink(label, href) {
    const a = el('a', '', label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function disclosure(label, body, cls = '') {
    const d = el('details', `nc-disclosure ${cls}`);
    d.append(el('summary', '', label), body);
    return d;
  }
  let cached;
  function index() {
    const data = window.CAMPUS_REFERENCE;
    if (!data?.entries || !Array.isArray(data.dirs)) return null;
    if (cached?.data === data) return cached;
    const instruction = [], directives = [], byName = new Map(), byDirective = new Map();
    const popular = new Map(data.popular.map((name, i) => [name, i]));
    for (const [name, obj] of Object.entries(data.entries)) {
      instruction.push({name, key:name, kind:'instructions', group:obj.category, text:toSearch(obj.search), basic:obj.ownExample || popular.has(name)});
    }
    for (const [name, a] of Object.entries(data.aliases)) {
      instruction.push({name, key:name, kind:'instructions', group:data.entries[a[0]].category, text:toSearch(a[1]), alias:true, basic:Boolean(data.common[name.toLowerCase()])});
    }
    instruction.forEach(i => byName.set(toSearch(i.name), i));
    data.dirs.forEach((obj, i) => {
      const item = {name:obj.name, key:String(i), kind:'directives', group:obj.group, text:toSearch([obj.meaning,obj.limits,obj.example,obj.group].join(' '))};
      directives.push(item);
      [obj.name, ...obj.name.split(/\s+\/\s+/)].forEach(s => byDirective.set(toSearch(s), item));
    });
    for (const i of [...instruction, ...directives]) i.norm = toSearch(i.name);
    cached = {data, instruction, directives, byName, byDirective, popular};
    return cached;
  }
  function results(ix, items, query, group = '') {
    const term = toSearch(query);
    const scored = [];
    for (const i of items) {
      if (group === 'favorite' && !i.basic || group && group !== 'favorite' && i.group !== group) continue;
      if (!term && i.alias) continue;
      let score = 0;
      if (term) {
        if (i.norm === term || (i.kind === 'directives' && ix.byDirective.get(term) === i)) score = 0;
        else if (i.norm.startsWith(term)) score = 1;
        else if (i.norm.includes(term)) score = 2;
        else if (!i.alias && i.text.includes(term)) score = 3;
        else continue;
      }
      scored.push({i, score, rank:ix.popular.get(i.name) ?? 10000});
    }
    return scored.sort((a,b) => a.score - b.score || a.rank - b.rank || a.i.name.localeCompare(b.i.name, 'en')).map(x => x.i);
  }
  // Return at most `limit` instruction/alias/directive names for the site's search.
  function suggest(query, limit = 5) {
    const ix = index();
    if (!ix || !toSearch(query) || !Number.isFinite(limit) || limit < 1) return [];
    return results(ix, [...ix.instruction,...ix.directives], query).slice(0, Math.floor(limit)).map(({name,kind}) => ({name,kind}));
  }
  function flagText(data, flag) {
    if (data.flags[flag]) return data.flags[flag];
    if (/^SM\d/.test(flag)) return 'Նշված օպերանդների չափերը պետք է համընկնեն։ Օպերանդները համարակալվում են զրոյից։';
    if (/^AR\d/.test(flag)) return 'Օպերանդի չափի կանոնը վերաբերում է նշված համարներին։';
    if (flag.startsWith('AVX512')) return 'AVX-512 ընդլայնման պահանջ՝ '+flag+'։';
    return 'NASM-ի կոդավորման նշում՝ '+flag+'։';
  }
  const operandLexicon = [
    ['reg8…reg64','Նշված լայնությամբ ընդհանուր նշանակության ռեգիստր, օրինակ՝ AL, AX, EAX, RAX։'],
    ['mem / mem32','Հիշողության հասցե, անհրաժեշտության դեպքում՝ նշված լայնությամբ։ Օրինակ՝ dword [rsi]։'],
    ['rm8…rm64','Նույն լայնության ռեգիստր կամ հիշողության օպերանդ։'],
    ['imm / imm8','Հրամանի մեջ կոդավորվող անմիջական արժեք, օրինակ՝ 7։ Թույլատրելի միջակայքը կախված է ձևից։'],
    ['xmmreg / xmmrm128','XMM ռեգիստր, կամ XMM ռեգիստր և 128-բիթանոց հիշողության միջև ընտրություն։'],
    ['ymmreg / zmmreg / kreg','YMM, ZMM վեկտորային ռեգիստր կամ K դիմակի ռեգիստր։'],
    ['|mask / |z','Վեկտորի դիմակ և դիմակի անջատված տարրերի զրոյացում, օրինակ՝ zmm0{k1}{z}։'],
    ['short / near','Հարաբերական անցման կոդավորման երկարություն, որը սահմանում է հնարավոր շեղման միջակայքը։'],
    ['reg_al / reg_cl','Հրամանի տվյալ ձևի համար պահանջվում է կոնկրետ AL կամ CL ռեգիստրը։'],
    ['fpu0 / fpureg','x87 ստեկի գագաթը՝ ST0, կամ ընտրված դիրք, օրինակ՝ ST1։'],
    ['tmmreg / bndreg','AMX մատրիցային բլոկ կամ հին Intel MPX-ի սահմանների ռեգիստր։'],
    ['xmem / ymem / zmem','Հիշողությանը դիմելու համար օգտագործվում է XMM, YMM կամ ZMM վեկտորային ինդեքս՝ VSIB հասցեավորում։'],
    ['* / ?','Ձևի ներքին նշումներ են։ Աստղանիշով աղբյուրը բաց թողնելիս կրկնվում է նախորդ օպերանդը։ Հարցականով նշված նպատակակետը որոշ ձևերում կարելի է բաց թողնել։'],
    ['|b32 / |b64','Հիշողության մեկ 32- կամ 64-բիթանոց արժեք տարածվում է վեկտորի տարրերի վրա՝ broadcast։'],
    ['|er / |sae','Թույլատրված է նշել կլորացման ռեժիմը կամ տվյալ գործողության համար ճնշել լողացող ստորակետի բացառությունների հաղորդումը։'],
    ['unity','Օպերանդը պետք է լինի հենց 1։'],
    ['LONG / NOLONG','Ձևը գործում է միայն 64-բիթանոց ռեժիմում կամ միայն այդ ռեժիմից դուրս։'],
    ['PROT / PRIV','PROT-ը պահանջում է պաշտպանված ռեժիմ։ PRIV-ը վերաբերում է կատարման արտոնությանը։'],
    ['FL','Հրամանն ազդում է պրոցեսորի դրոշների վրա։ Կոնկրետ դրոշների արժեքները նշված են հրամանի տեխնիկական ձեռնարկում։']
  ];
  function lexicon() {
    const dl = el('dl', 'nc-lexicon');
    operandLexicon.forEach(([k, v]) => dl.append(el('dt','',k), el('dd','',v)));
    return disclosure('Օպերանդների նշումների բառարան', dl);
  }
  function renderLicenses(root) {
    const db = index()?.data;
    const pre = el('pre','nc-license',db?.license || 'Աղբյուրների տվյալները չեն բեռնվել։');
    root.replaceChildren(pre);
  }
  function pager(parent, page, pages, change, label) {
    if (pages < 2) return;
    const bar = el('nav', 'nc-pager');
    bar.setAttribute('aria-label',label);
    const prev = button('←', 'nc-page-arrow', () => change(page - 1));
    const next = button('→', 'nc-page-arrow', () => change(page + 1));
    prev.setAttribute('aria-label',label+'․ նախորդ էջ'); next.setAttribute('aria-label',label+'․ հաջորդ էջ');
    prev.disabled = page === 0; next.disabled = page + 1 >= pages;
    bar.append(prev, el('span','',formatNumber(page+1)+' / '+formatNumber(pages)), next);
    parent.append(bar);
  }
  function render(root, opts = {}) {
    const ix = index();
    if (!root || typeof root.replaceChildren !== 'function') throw new TypeError('Տեղեկատուի ցուցադրման տարր չի տրվել։');
    if (!ix) { root.replaceChildren(el('p','nc-empty','Տեղեկատուի տվյալները չեն բեռնվել։')); return; }
    const db = ix.data;
    const state = {kind:opts.kind === 'directives' ? 'directives':'instructions', q:String(opts.q || ''), group:'', page:0, current:null, list:[]};
    const app = el('section','nc-catalog');
    const title = el('h1','nc-title','Հրամանների տեղեկատու');
    const intro = el('div','nc-intro');
    intro.append(title,el('p','nc-deck','Գտիր հրամանը, ուսումնասիրիր գրելաձևերը և ստուգիր՝ ինչ պայմաններում են դրանք գործում։'));
    const tabs = el('div','nc-tabs'); tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Տեղեկատուի բաժիններ');
    const instructionTab = button('Հրամաններ','nc-tab',()=>switchKind('instructions'));
    const directiveTab = button('Դիրեկտիվներ','nc-tab',()=>switchKind('directives'));
    tabs.append(instructionTab,directiveTab);
    const grid = el('div','nc-layout');
    const side = el('aside','nc-sidebar'); side.setAttribute('aria-label','Որոնում և գրառումների ցանկ');
    const label = el('label','nc-searchlabel'); label.append(el('span','nc-label','Որոնել տեղեկատուում'));
    const search = el('input','nc-input'); search.type='search'; search.placeholder='Օր․՝ MOV, xmm, բաժանում';search.autocomplete='off';search.value=state.q;label.append(search);
    const categoryButtons = el('div','nc-categories');
    const categoryBox = disclosure('Խմբեր',categoryButtons, 'nc-category-picker');
    const count = el('div','nc-count');count.setAttribute('aria-live','polite');
    const list = el('div','nc-results');
    const listNav = el('div','nc-result-pages');
    side.append(label,categoryBox,count,list,listNav);
    const detail = el('article','nc-detail');detail.tabIndex=-1;detail.setAttribute('aria-label','Ընտրված գրառում');
    grid.append(side,detail); app.append(intro,tabs,grid); root.replaceChildren(app);
    function members(){return state.kind === 'directives' ? ix.directives : ix.instruction;}
    function bySpelling(raw) {
      const n = toSearch(raw);
      if (state.kind === 'instructions') return ix.byName.get(n);
      return ix.byDirective.get(n) || (/^\d+$/.test(n) ? ix.directives[Number(n)] : undefined);
    }
    function select(item, notify = true) {
      state.current = item;
      showList(); showDetail();
      if (item && notify && typeof opts.onSelect === 'function') opts.onSelect({name:item.name,kind:item.kind});
    }
    function showCategories() {
      const groups = [...new Set(members().filter(i => !i.alias).map(i => i.group))].sort((a,b)=>a.localeCompare(b,'hy'));
      const picks=[['','Բոլոր խմբերը'],...(state.kind==='instructions'?[['favorite','Հիմնական հրամաններ']]:[]),...groups.map(g=>[g,g])];
      categoryButtons.replaceChildren();categoryBox.querySelector('summary').textContent=state.group?(picks.find(p=>p[0]===state.group)?.[1]||'Խմբեր'):'Խմբեր';
      picks.forEach(([key,text])=>{
        const opt=button(text,'nc-category',()=>{state.group=key;categoryBox.open=false;state.page=0;refresh();});
        opt.setAttribute('aria-pressed',String(state.group===key));categoryButtons.append(opt);
      });
    }
    function refresh(preselected) {
      state.list = results(ix,members(),state.q,state.group);
      const preferred = preselected || state.list[0];
      if (preferred && !state.list.includes(preferred)) state.list.unshift(preferred);
      if(preselected) state.page=Math.floor(state.list.indexOf(preselected)/PAGE_SIZE);
      showCategories(); select(preferred, false);
    }
    function switchKind(kind, requested) {
      if(state.kind===kind) return;
      state.kind=kind; state.q=''; state.group=''; state.page=0;search.value=''; categoryBox.open=false;
      styleTabs(); refresh(requested || (kind==='instructions'?ix.byName.get('mov'):ix.byDirective.get('db')));
      if(state.current && typeof opts.onSelect==='function')opts.onSelect({name:state.current.name,kind:state.current.kind});
    }
    function styleTabs(){instructionTab.setAttribute('aria-pressed',String(state.kind==='instructions'));directiveTab.setAttribute('aria-pressed',String(state.kind==='directives'));}
    search.addEventListener('input',()=>{state.q=search.value;state.page=0;refresh();});
    function showList() {
      count.textContent=formatNumber(state.list.length)+' գրառում';list.replaceChildren();listNav.replaceChildren();
      const subset=state.list.slice(state.page*PAGE_SIZE,(state.page+1)*PAGE_SIZE);
      for(const entry of subset){
        const b=button('', 'nc-result',()=>{select(entry); if(window.matchMedia('(max-width: 730px)').matches) detail.scrollIntoView({block:'start'});});
        b.append(el('span','nc-result-name',entry.name),el('span','nc-result-cue','↗'));b.lastChild.setAttribute('aria-hidden','true');
        if(entry===state.current)b.setAttribute('aria-current','true');list.append(b);
      }
      if(!subset.length)list.append(el('p','nc-no-list','Արդյունք չկա։'));
      pager(listNav,state.page,Math.ceil(state.list.length/PAGE_SIZE),p=>{state.page=p;select(state.list[p*PAGE_SIZE],false);},'Գրառումների էջեր');
    }
    function example(parent, code, bits, titleText='Օրինակ', assemblerBits=bits) {
      const box=el('section','nc-example');const bar=el('div','nc-example-head');bar.append(el('h3','',titleText));
      if(bits)bar.append(el('code','nc-bits','BITS '+bits));
      const pre=el('pre');pre.append(el('code','',code));box.append(bar,pre);
      if (assemblerBits && !/^\s*(?:[\w.$]+:\s*)?incbin\b/im.test(code)) {
        const actions=el('div','nc-example-actions');
        const a=el('a','nc-assemble-link','Բացել ասեմբլերում →');
        a.href='#/assemble/'+assemblerBits+'/'+encodeURIComponent(code);actions.append(a);box.append(actions);
      }
      parent.append(box);
    }
    function sourceList(obj, directive) {
      const links=el('div','nc-sources');
      if(directive){links.append(urlLink('NASM-ի պաշտոնական ձեռնարկ ↗',obj.url||'https://www.nasm.us/docs.html'));}
      else {
        obj.sources.forEach(id=>{links.append(urlLink((db.groupnames[id]||'NASM')+' · §'+id.replace('section-','')+' ↗','https://www.nasm.us/doc/nasmaf.html#'+id));});
        (obj.urls?.length?obj.urls:['https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html']).forEach((url, i, a)=>{
          const brand = url.includes('intel')?'Intel':url.includes('amd')?'AMD':'';
          links.append(urlLink((brand?brand+'․ ':'')+'տեխնիկական ձեռնարկ'+(a.length>1?' '+(i+1):'')+' ↗',url));});
      }
      return disclosure('Աղբյուրներ',links);
    }
    function formTable(entry,obj) {
      const sec=el('section','nc-forms');const head=el('div','nc-subhead');head.append(el('h3','','Օպերանդների ձևեր'),el('span','nc-count-pill',formatNumber(obj.rows.length)));sec.append(head);
      const tableWrap=el('div','nc-form-wrap');const tip=el('p','nc-flag-explain');tip.hidden=true;tip.setAttribute('role','status');
      const table=el('table','nc-table');const tr=el('tr');tr.append(el('th','','Գրելաձև'),el('th','','Պայմաններ և նշումներ'));const thead=el('thead');thead.append(tr);const tb=el('tbody');table.append(thead,tb);tableWrap.append(table);
      const pn=el('div','nc-form-pages');sec.append(tableWrap,tip,pn,lexicon());
      let pg=0;
      const draw=()=>{tb.replaceChildren();pn.replaceChildren();tip.hidden=true;
        for(const [ops,flags] of obj.rows.slice(pg*FORM_PAGE_SIZE,(pg+1)*FORM_PAGE_SIZE)){
          const row=el('tr');const name=el('td');name.append(el('code','',entry.name+(ops?' '+ops:'')));const cond=el('td');const flagWrap=el('div','nc-flags');
          if(!flags)flagWrap.textContent='—';else for(const fl of flags.split(',').filter(Boolean)){
            const b=button(fl,'nc-flag',()=>{tip.hidden=false;tip.textContent=fl+' — '+flagText(db,fl);});b.title=flagText(db,fl);flagWrap.append(b);
          }cond.append(flagWrap);row.append(name,cond);tb.append(row);
        }
        pager(pn,pg,Math.ceil(obj.rows.length/FORM_PAGE_SIZE),next=>{pg=next;draw();},'Օպերանդների ձևերի էջեր');
      };draw();return sec;
    }
    function jumpTo(entry){
      if (!entry) return;
      const pos=state.list.indexOf(entry);
      if(pos<0){state.q=entry.name;state.group='';search.value=state.q;refresh(entry);}
      else {state.page=Math.floor(pos/PAGE_SIZE);select(entry,false);}
      if(typeof opts.onSelect==='function')opts.onSelect({name:entry.name,kind:entry.kind});
    }
    function showDetail(){
      detail.replaceChildren();const entry=state.current;
      if(!entry){detail.append(el('h2','','Գրառում չի գտնվել'),el('p','nc-description','Փորձիր հրամանի կարճ անուն կամ փոխիր ընտրված խումբը։'));return;}
      const isDir=state.kind==='directives';const a=db.aliases[entry.name];const family=a?a[0]:entry.name;
      const obj=isDir?db.dirs[Number(entry.key)]:db.entries[family];const custom=isDir?null:db.common[entry.name.toLowerCase()];
      const meta=el('div','nc-meta');meta.append(el('span','nc-group-name',entry.group),el('span','nc-version','NASM 3.02'));
      const name=el('h2','nc-name',entry.name);
      const meaning = custom?.meaning || (!isDir && a ? [db.condtext[family],a[1]].filter(Boolean).join(' '):obj.meaning);
      detail.append(meta,name,el('p','nc-description',meaning));
      if(a && !isDir){detail.append(button(family+' ընտանիք','nc-family-link',()=>jumpTo(ix.byName.get(toSearch(family)))));}
      const code=custom?.example || (!isDir && a?a[2]:obj.example);
      const bits=isDir?null:(custom?.example?(entry.name==='JCXZ'?32:64):a?.[3] || (obj.ownExample?(entry.name==='JCXZ'?32:64):obj.bits));
      if(code){
        const explicitMode=isDir && code.match(/^\s*bits\s+(16|32|64)\s*$/im);
        const assembleMode=isDir?(contextualDirectives.has(entry.name)?null:Number(explicitMode?.[1]||64)):bits;
        example(detail,code,bits,isDir?'Գրելաձևի օրինակ':'Օրինակ',assembleMode);
      }
      const limits=custom?.limits||obj.limits;
      if(limits){const sec=el('section','nc-rule');sec.append(el('h3','','Ինչ հաշվի առնել'),el('p','',limits));detail.append(sec);}
      if(isDir){detail.append(sourceList(obj,true));return;}
      if(obj.alias?.length && !a){const pool=el('div','nc-aliases');obj.alias.forEach(n=>pool.append(button(n,'nc-alias',()=>jumpTo(ix.byName.get(toSearch(n))))));detail.append(disclosure('Պայմանի գրելաձևեր · '+obj.alias.length,pool));}
      if(obj.checked && obj.checked!==code && !a){const body=el('div','nc-extra');example(body,obj.checked,obj.bits,'Ասեմբլացմամբ ստուգված գրելաձև');detail.append(disclosure('Լրացուցիչ օրինակ',body));}
      if(obj.pseudo){const d=ix.byDirective.get(entry.norm);if(d){detail.append(button('Տեսնել դիրեկտիվի էջը →','nc-family-link',()=>switchKind('directives',d)));}}
      detail.append(formTable(entry,obj));
      if(obj.isa?.length){const list=el('ul','nc-extra');obj.isa.forEach(v=>list.append(el('li','',v)));detail.append(disclosure('Ընդլայնումներն ըստ տարբերակների',list));}
      if(obj.supp)detail.append(disclosure('Տեխնիկական բնօրինակը',el('p','nc-extra',obj.supp)));
      detail.append(sourceList(obj,false));
    }
    styleTabs(); const requested=opts.name?bySpelling(opts.name):null;
    refresh(requested || (!state.q && (state.kind==='instructions'?ix.byName.get('mov'):ix.byDirective.get('db'))));
  }
  window.CampusCatalog=Object.freeze({render,suggest,renderLicenses});
})();
