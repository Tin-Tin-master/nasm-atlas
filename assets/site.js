(() => {
  'use strict';
  const data = window.CAMPUS_DATA;
  const {lessons, practice, resources, photo} = data;
  const dependentExamples=new Set(data.dependentExamples);
  const root = document.getElementById('main');
  const nav = document.getElementById('topnav');
  const menu = document.getElementById('menu-button');
  const dialog = document.getElementById('site-search');
  const $ = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function add(parent, tag, text, cls) {
    const node = $(tag, text, cls);
    parent.append(node);
    return node;
  }
  function anchor(parent, label, hash, cls) {
    const a = add(parent, 'a', label, cls);
    a.href = hash.startsWith('#') || hash.startsWith('https://') ? hash : '#/' + hash;
    if (hash.startsWith('https://')) {a.target='_blank';a.rel='noopener noreferrer';}
    return a;
  }
  function button(parent, label, handler, cls) {
    const b = add(parent, 'button', label, cls);
    b.type = 'button'; b.addEventListener('click',handler); return b;
  }
  function objectStore(key) {
    let state={};
    try {const stored=JSON.parse(localStorage.getItem('nasm-atlas.'+key));if(stored && typeof stored==='object' && !Array.isArray(stored))state=stored;} catch {}
    return {get:k=>state[k], set:(k,v)=>{state[k]=v;try {localStorage.setItem('nasm-atlas.'+key,JSON.stringify(state));} catch {}}};
  }
  const progress = objectStore('course.v1');
  const answers = objectStore('practice.v1');
  const session = objectStore('resume.v1');
  const modules = [...new Set(lessons.map(lesson=>lesson.module))];
  const refs = window.CAMPUS_REFERENCE;
  const concreteCount = Object.keys(refs.entries).length - Object.values(refs.entries).filter(entry=>entry.alias?.length).length + Object.keys(refs.aliases).length;
  const format = value => String(value).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const enc = encodeURIComponent;
  const routes = {home:'Գլխավոր',course:'Դասընթաց',reference:'Հրամանների տեղեկատու',directives:'Դիրեկտիվներ և նախածանցներ',registers:'Ռեգիստրներ',lab:'Քայլային լաբորատորիա',assemble:'NASM ասեմբլեր',practice:'Վարժանքներ',examples:'C և NASM',tools:'Հասցեների հաշվիչ',resources:'Աղբյուրներ'};
  function copyText(text,btn) {
    const previous=btn.textContent;
    function report(ok){btn.textContent=ok?'Պատճենվեց ✓':'Նշիր և պատճենիր';setTimeout(()=>{if(btn.isConnected)btn.textContent=previous},1300)}
    function fallback(){const t=$('textarea');t.value=text;t.style.cssText='position:fixed;left:-5000px;top:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();report(ok);btn.focus({preventScroll:true})}
    if(navigator.clipboard?.writeText){navigator.clipboard.writeText(text).then(()=>report(true),fallback)}else fallback();
  }
  function code(parent,text,lang='NASM') {
    if(!text)return;
    const box=add(parent,'div',null,'code-box');
    const head=add(box,'div',null,'code-head');
    add(head,'span',lang);
    const controls=add(head,'span',null,'code-actions');
    if(lang.startsWith('NASM')&&!dependentExamples.has(text)&&text.length<=6500&&!/^\s*(?:extern|%include|incbin)\b/im.test(text)){const mode=text.match(/^\s*(?:\[\s*)?bits\s+(16|32|64)\b/im);anchor(controls,'Տեսնել բայթերը ↗','assemble/'+(mode?mode[1]:'64')+'/'+enc(text))}
    const b=button(controls,'Պատճենել',()=>copyText(text,b));
    add(add(box,'pre'),'code',text);
  }
  function head(p,title,desc){const n=add(p,'header',null,'page-head');add(n,'h1',title);if(desc)add(n,'p',desc);return n}
  function breadcrumbs(p,title){const n=add(p,'nav',null,'crumb');n.setAttribute('aria-label','Էջի դիրքը');anchor(n,'Գլխավոր','#/');add(n,'span','/');add(n,'span',title)}
  function home() {
    const hero=add(root,'section',null,'hero');
    const fig=add(hero,'figure',null,'hero-figure');const img=add(fig,'img');img.src=data.hero;img.alt=photo.alt;img.width=1120;img.height=630;
    const inner=add(hero,'div',null,'shell hero-inner');
    add(inner,'div','x86 / x86-64   ·   NASM 3.02','hero-eyebrow');
    const title=add(inner,'h1');title.append(document.createTextNode('Ծրագրավորում'),$('br'),$('span','NASM-ով','accent-name'));
    add(inner,'p','Հասկացիր՝ ինչպես է C կոդը դառնում մեքենայական հրաման։ Սովորիր հայերեն դասերով և հետևիր ռեգիստրների փոփոխությանը քայլ առ քայլ։','hero-blurb');
    const acts=add(inner,'div',null,'hero-actions');
    const resume=lessons.find(x=>x.id===session.get('last'));
    anchor(acts,resume?'Շարունակել դասը  →':'Սկսել դասընթացը  →','course/'+enc((resume||lessons[0]).id),'btn btn-primary');
    anchor(acts,'Բացել լաբորատորիան','lab','btn btn-ghost');
    anchor(hero,photo.title,'resources/photo','hero-caption');
    const bar=add(root,'div',null,'stats-strip');const stats=add(bar,'div',null,'shell stats');
    for(const [n,t] of [[concreteCount,'հրամանի անուն'],[lessons.length,'հայերեն դաս'],[practice.examples.length,'C և NASM օրինակ'],[practice.exercises.length,'վարժանք']]){
      const stat=add(stats,'div',null,'stat');add(stat,'strong',format(n));add(stat,'span',t);
    }
    const main=add(root,'div',null,'shell');
    const section=add(main,'section',null,'home-section');
    add(add(section,'div',null,'heading-row'),'h2','Աշխատանքային գործիքներ');
    const grid=add(section,'div',null,'feature-grid');
    function card(url,label,desc,art) {
      const a=anchor(grid,'',url,'feature');
      const visual=add(a,'div',null,'feat-art art-'+art);visual.setAttribute('aria-hidden','true');
      if(art==='ref')for(const mn of ['MOV','LEA','IDIV'])add(visual,'code',mn);
      if(art==='reg'){const bit=add(visual,'div',null,'reg-bit');for(const byte of ['12','34','56','78'])add(bit,'span',byte)}
      if(art==='lab')add(visual,'div','mov eax, 7\nadd eax, 5','little-terminal').style.whiteSpace='pre';
      const body=add(a,'div',null,'feat-copy');add(add(body,'h3',label),'span','↗');add(body,'p',desc);
    }
    card('reference','Հրամանների տեղեկատու','Գտիր հրամանի իմաստը, օպերանդները, օրինակներն ու ռեժիմի սահմանափակումները։','ref');
    card('registers','Ռեգիստրների քարտեզ','Փոխիր AL-ը, AH-ը կամ EAX-ը և տես՝ RAX-ի որ բայթերն են փոխվում։','reg');
    card('lab','Քայլային լաբորատորիա','Գրիր մի քանի տող և հետևիր հրամանին, ռեգիստրներին ու դրոշներին։','lab');
    const peek=add(main,'section',null,'home-section byte-peek');
    const peekHead=add(peek,'div',null,'heading-row');add(peekHead,'h2','Հրամանից մինչև բայթեր');anchor(peekHead,'Բացել ասեմբլերը →','assemble','textlink');
    const trace=add(peek,'div',null,'trace-preview');const left=add(trace,'div',null,'trace-choices');const right=add(trace,'div',null,'trace-output');right.setAttribute('aria-live','polite');
    const samples=[['mov eax, 7',['B8','07','00','00','00'],'B8 կոդը ընտրում է EAX-ը, իսկ հաջորդ չորս բայթերը պահում են 7 թիվը՝ ցածր բայթից սկսած։'],['add eax, 5',['83','C0','05'],'Այս ձևում 05-ը մեկբայթանոց հաստատուն է, իսկ C0 բայթը ընտրում է EAX ռեգիստրը և ADD գործողությունը։'],['ret',['C3'],'Մոտակա վերադարձի այս ձևն ամբողջությամբ տեղավորվում է մեկ բայթում։ Վերադարձի հասցեն CPU-ն վերցնում է stack-ից։']];
    function selectSample(i){const [name,bytes,why]=samples[i];for(const [j,b] of [...left.children].entries())b.setAttribute('aria-pressed',String(j===i));right.replaceChildren();add(right,'div',name+' · x86-64','trace-title');const row=add(right,'div',null,'byte-row');for(const byte of bytes)add(row,'code',byte);add(right,'p',why)}
    for(const [i,s] of samples.entries())button(left,s[0],()=>selectSample(i),'trace-select');selectSample(0);
    const course=add(main,'section',null,'home-section');
    const h=add(course,'div',null,'heading-row');add(h,'h2','Դասընթացի բաժիններ');anchor(h,'Բոլոր դասերը →','course','textlink');
    const mg=add(course,'div',null,'module-grid');
    modules.forEach((name,i)=>{
      const group=lessons.filter(x=>x.module===name);const a=anchor(mg,'','course/'+enc(group[0].id),'module-card');add(a,'span',String(i+1).padStart(2,'0'),'module-no');const body=add(a,'div');add(body,'h3',name);add(body,'small',group.length+' դաս');add(a,'span','→','arr');
    });
    const more=add(main,'section',null,'home-section');add(add(more,'div',null,'heading-row'),'h2','Փորձիր ինքնուրույն');
    const tools=add(more,'div',null,'home-tools');
    for(const [path,label] of [['examples','C-ից NASM օրինակներ'],['practice','Ստուգել գիտելիքները'],['assemble','Հավաքել կոդը և տեսնել բայթերը'],['tools','Հաշվել հիշողության հասցեն'],['directives','Դիրեկտիվներ և մակրոներ']])anchor(tools,label+' →',path,'btn');
  }
  function course(p,id) {
    const active=lessons.find(l=>l.id===id);
    const done=lessons.filter(l=>progress.get(l.id)).length;
    if(!active)head(p,'NASM-ի դասընթաց','Սկսիր միջավայրի պատրաստումից և հասիր C/C++-ի հետ կապակցման, SIMD-ի ու կատարման չափման թեմաներին։');
    const grid=add(p,'div',null,'two-pane');
    const aside=add(grid,'aside',null,'side-card');add(aside,'strong','Դասերի բովանդակություն');add(aside,'div',done+' / '+lessons.length+' դաս ավարտված','secondary');
    const prog=add(aside,'div',null,'progressbar');add(prog,'b').style.width=100*done/lessons.length+'%';
    for(const [i,module] of modules.entries()){
      const det=add(aside,'details');det.open=active?module===active.module:i===0;add(det,'summary',module);
      for(const l of lessons.filter(x=>x.module===module))anchor(det,(progress.get(l.id)?'✓ ':'')+l.title,'course/'+enc(l.id),'side-link'+(l===active?' sel':''));
    }
    const article=add(grid,'article',null,'content-card');
    if(!active){
      add(article,'span',modules.length+' բաժին · '+lessons.length+' դաս','minor-label');
      add(article,'h2','Ընտրիր մեկնարկային կետը');
      for(const [i,m] of modules.entries()){
        const arr=lessons.filter(l=>l.module===m);const a=anchor(article,'','course/'+enc(arr[0].id),'resource-link');add(a,'strong',String(i+1).padStart(2,'0')+'  '+m);add(a,'span',arr.map(l=>l.title).join(' · '));
      }
      return;
    }
    session.set('last',active.id);
    add(article,'div',active.module,'minor-label');add(article,'h1',active.title,'article-title');add(article,'p',active.summary,'lede');
    for(const block of active.blocks){add(article,'h2',block.h);if(block.body)add(article,'p',block.body);if(block.code)code(article,block.code,block.lang||detectLanguage(block.code))}
    const check=add(article,'details',null,'reveal');add(check,'summary','Ինքնաստուգում · '+active.question);add(check,'p',active.answer);
    if(active.sources?.length){const row=add(article,'div',null,'source-row');for(const s of active.sources){const url=typeof s==='string'?s:s.url;if(/^https:\/\//.test(url))anchor(row,typeof s==='string'?new URL(url).hostname:s.title||new URL(url).hostname,url)}}
    const toolLinks=add(article,'div',null,'source-row');
    const toolByLesson={'hello':['lab/hello','Փորձել Barev! օրինակը լաբորատորիայում'],'bit-patterns':['registers','Բացել ռեգիստրների քարտեզը'],'register-views':['lab/bits','Փորձել սիմուլյատորում'],'addressing':['tools','Հաշվել հասցեն'],'mul-div':['lab/division','Բացել բաժանման օրինակը'],'branches':['lab/signed','Փորձել համեմատությունը'],'stack':['lab/stack','Հետևել CALL-ին և RET-ին']};
    if(toolByLesson[active.id]){const [dest,label]=toolByLesson[active.id];anchor(toolLinks,label+' →',dest,'textlink')}
    const paging=add(article,'div',null,'paging');
    const i=lessons.indexOf(active);
    button(paging,progress.get(active.id)?'✓ Դասն ավարտված է':'Նշել որպես ավարտված',()=>{progress.set(active.id,!progress.get(active.id));route(false)},'btn');
    if(i+1<lessons.length)anchor(paging,'Հաջորդ դասը →','course/'+enc(lessons[i+1].id),'btn btn-primary');else anchor(paging,'Անցնել վարժանքներին →','practice','btn btn-primary');
  }
  function detectLanguage(s){
    if(/^#include|^extern "C"/m.test(s))return 'C / C++';
    if(/^\(gdb\)|^(si(?:\s|$)|info registers|break |set disassembly-flavor)/m.test(s) && !/^gdb /m.test(s))return 'GDB';
    if(/^(sudo |nix[- ]|nasm |gdb |gcc |cc |clang |ld |readelf |objdump |nm |perf |\.\/)/m.test(s)&&!/^section /m.test(s))return 'Terminal';
    return 'NASM';
  }
  function examples(p,id) {
    const example=practice.examples.find(e=>e.id===id);
    if(!example){
      head(p,'C-ից NASM','Բացիր օրինակը, համեմատիր երկու իրականացումները և հավաքիր այն քո համակարգչում։');
      const pills=add(p,'div',null,'section-tabs'),list=add(p,'div',null,'example-list');
      const topics=[...new Set(practice.examples.map(e=>e.topic))];
      function show(t) {
        list.replaceChildren();for(const b of pills.children)b.classList.toggle('sel',b.dataset.topic===t);
        for(const e of practice.examples.filter(x=>!t||t===x.topic)){
          const a=anchor(list,'','examples/'+enc(e.id),'example-card');const box=add(a,'div');add(box,'span',e.topic,'topic-tag');add(box,'h3',e.title);add(box,'p',e.summary);add(a,'span','↗','arr');
        }
      }
      for(const topic of ['',...topics])button(pills,topic||'Բոլորը',()=>show(topic),'filter-pill').dataset.topic=topic;
      show('');return;
    }
    head(p,example.title,example.summary);
    const article=add(p,'article',null,'content-card');add(article,'div',example.topic,'minor-label');
    const pair=add(article,'div',null,'compare-grid');code(pair,example.c,'C');code(pair,example.asm,'NASM · x86-64');
    add(article,'h2','Արդյունք');add(article,'p',example.result);
    const notes=Array.isArray(example.notes)?example.notes:[example.notes];
    for(const n of notes)if(n)add(article,'p',n);
    const d=add(article,'details',null,'reveal');add(d,'summary','Ինչպես հավաքել և գործարկել');
    if(example.driver)code(d,example.driver,'main.c');
    if(example.build)code(d,Array.isArray(example.build)?example.build.join('\n'):example.build,'Terminal');
    const row=add(article,'div',null,'paging');anchor(row,'← Բոլոր օրինակները','examples','btn');const next=practice.examples[practice.examples.indexOf(example)+1];if(next)anchor(row,'Հաջորդ օրինակը →','examples/'+enc(next.id),'btn btn-primary');
  }
  function quiz(p,id) {
    const all=practice.exercises;const exercise=all.find(x=>x.id===id)||all[0];
    head(p,'Վարժանքներ','Կարդա խնդիրը, ընտրիր պատասխանը և ստուգիր պատճառաբանությունը։');
    const wrap=add(p,'div',null,'two-pane');const aside=add(wrap,'aside',null,'side-card');
    const count=add(aside,'div',null,'secondary');const prog=add(aside,'div',null,'progressbar');const fill=add(prog,'b');
    function score(){const n=all.filter(q=>answers.get(q.id)?.solved).length;count.textContent=n+' / '+all.length+' ճիշտ լուծված';fill.style.width=100*n/all.length+'%'}
    const qs=[];for(const [i,q] of all.entries()){const a=anchor(aside,'','practice/'+enc(q.id),'side-link'+(q===exercise?' sel':''));qs.push([q,a,i])}
    function renumber(){for(const [q,a,i] of qs)a.textContent=(answers.get(q.id)?.solved?'✓ ':String(i+1)+'. ')+q.title}
    score();renumber();
    const card=add(wrap,'article',null,'quiz-card');add(card,'span',exercise.topic,'minor-label');add(card,'h2',exercise.title);add(card,'p',exercise.prompt);if(exercise.code)code(card,exercise.code);
    const choices=add(card,'div',null,'rows');const status=add(card,'div');status.setAttribute('aria-live','polite');
    function renderAnswers(){
      choices.replaceChildren();status.replaceChildren();
      const state=answers.get(exercise.id)||{};const picked=state.picked;
      const locked=state.solved;
      exercise.options.forEach((option,i)=>{
        const cls=locked&&i===exercise.answer?' correct':picked===i&&!locked?' wrong':'';
        const b=button(choices,option,()=>{answers.set(exercise.id,{picked:i,solved:i===exercise.answer});renderAnswers();score();renumber()},'quiz-answer'+cls);
        b.disabled=!!locked;
      });
      if(locked)add(status,'p','✓ Ճիշտ է։ '+exercise.why,'feedback');
      else if(Number.isInteger(picked))add(status,'p','Այս տարբերակը սխալ է։ Փորձիր նորից։','feedback');
    }
    renderAnswers();const row=add(card,'div',null,'paging');button(row,'Կրկնել այս վարժանքը',()=>{answers.set(exercise.id,{});renderAnswers();score();renumber()},'btn');
    const next=all[all.indexOf(exercise)+1];if(next)anchor(row,'Հաջորդ վարժանքը →','practice/'+enc(next.id),'btn btn-primary');else anchor(row,'Վերադառնալ դասերին →','course','btn btn-primary');
  }
  function address(p){
    head(p,'Հասցեների հաշվիչ','Տես, թե ինչպես է [(base) + index × scale + displacement] արտահայտությունը դառնում 64-բիթանոց հասցե։');
    const card=add(p,'article',null,'tool-card');add(card,'h2','Զանգվածի տարրի հասցեն');
    const fields=add(card,'div',null,'field-grid');
    function field(name,val){const l=add(fields,'label',name);const f=add(l,'input');f.value=val;f.spellcheck=false;return f}
    const base=field('RDI · բազա','0x1000');const index=field('RSI · ինդեքս','3');const scale=add(add(fields,'label','Մասշտաբ'),'select');
    for(const s of [1,2,4,8])add(scale,'option',String(s)).value=s;
    scale.value='4';const disp=field('Շեղում','0');const result=add(card,'p',null,'address-out');result.setAttribute('aria-live','polite');
    const snippet=add(card,'div');const explanation=add(card,'p');
    function parse(val){const str=val.trim();if(!/^[+-]?(?:0x[\da-f]+|0b[01]+|\d+)$/i.test(str))throw Error();const sign=str.startsWith('-')?-1n:1n;return sign*BigInt(str.replace(/^[+-]/,''))}
    function update(){snippet.replaceChildren();try{
      const b=parse(base.value),i=parse(index.value),d=parse(disp.value),s=BigInt(scale.value);if(d<-(1n<<31n)||d>=(1n<<31n))throw new RangeError();
      const value=BigInt.asUintN(64,b+i*s+d);const addr='0x'+value.toString(16).toUpperCase();result.textContent=addr;
      const off=d===0n?'':d<0n?' - '+String(-d):' + '+String(d);
      code(snippet,'lea rax, [rdi + rsi*'+s+off+']');explanation.textContent='LEA-ն հաշվարկում է հասցեն։ Եթե RDI-ն վավեր զանգվածի սկիզբ է, ապա mov eax, [rax] հրամանը այդ հասցեից կկարդա 4 բայթ։';
     }catch(error){result.textContent=error instanceof RangeError?'Այս հասցեավորման շեղումը պետք է տեղավորվի signed 32 բիթում։':'Մուտքագրիր ամբողջ թիվ՝ 25, -4, 0x10 կամ 0b11։';explanation.textContent=''}}
    for(const f of [base,index,scale,disp])f.addEventListener('input',update);
    update();
  }
  function references(p,id) {
    head(p,'Աղբյուրներ և լիցենզիաներ','Հրամանի վարքը ստուգիր պրոցեսորի ձեռնարկում, գրելաձևը՝ NASM-ի, իսկ ֆունկցիայի պայմանագիրը՝ ABI-ի փաստաթղթում։');
    const card=add(p,'article',null,'content-card');for(const res of resources){const a=anchor(card,'',res.url,'resource-link');add(a,'strong',res.title+' ↗');add(a,'span',res.description)}
    const ph=add(card,'section');ph.id='photo-credit';add(ph,'h2','Շապիկի լուսանկարը');add(ph,'p',photo.title+' · '+photo.author+'։ '+photo.change);
    const r=add(ph,'div',null,'source-row');anchor(r,'Լուսանկարի սկզբնաղբյուրը',photo.source);anchor(r,photo.license,photo.licenseUrl);
    const lic=add(card,'details',null,'reveal');add(lic,'summary','Տվյալների և ծրագրերի և տառատեսակների լիցենզիաներ');add(lic,'pre',refs.license+'\n\n'+data.fontLicense+'\n\n'+(data.assemblerLicense||''),'legal');
    if(id==='photo')requestAnimationFrame(()=>ph.scrollIntoView({block:'center'}));
  }
  function parts(){try{return location.hash.replace(/^#\/?/,'').split('/').map(decodeURIComponent)}catch{return []}}
  let activeRoute='';
  let labFromAssembler;
  function visualize(source){
    labFromAssembler={source};
    location.hash='/lab';
  }
  function route(scroll=true) {
    if(activeRoute==='lab')window.CampusLab?.dispose?.();
    if(activeRoute==='assemble')window.CampusAssembler?.dispose?.();
    const [path='',arg='',more='']=parts();activeRoute=path||'home';
    if(activeRoute==='main')activeRoute='home';
    if(!Object.hasOwn(routes,activeRoute))activeRoute='missing';
    root.replaceChildren();nav.classList.remove('open');menu.setAttribute('aria-expanded','false');
    for(const a of nav.querySelectorAll('a')){const active=a.hash==='#/'+activeRoute||(activeRoute==='directives'&&a.hash==='#/reference')||(activeRoute==='assemble'&&a.hash==='#/lab');a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
    if(dialog.open)dialog.close();document.title=(routes[activeRoute]||'Էջը չի գտնվել')+' · NASM Atlas';
    if(activeRoute==='home')home();
    else{const p=add(root,'div',null,'shell route-wrap');breadcrumbs(p,routes[activeRoute]||'Էջը չի գտնվել');
      if(activeRoute==='course')course(p,arg);
      else if(activeRoute==='examples')examples(p,arg);
      else if(activeRoute==='practice')quiz(p,arg);
      else if(activeRoute==='tools')address(p);
      else if(activeRoute==='resources')references(p,arg);
      else if(activeRoute==='lab'||activeRoute==='assemble'){
        head(p,activeRoute==='lab'?'Քայլային լաբորատորիա':'NASM ասեմբլեր',activeRoute==='lab'?'Խմբագրիր օրինակը և հրաման առ հրաման հետևիր ռեգիստրներին ու դրոշներին։':'Հավաքիր կոդը NASM 3.02-ով և ուսումնասիրիր ստացված մեքենայական բայթերը։');
        const labs=add(p,'nav',null,'section-tabs');anchor(labs,'Քայլային սիմուլյատոր','lab',activeRoute==='lab'?'sel':'');anchor(labs,'NASM 3.02 · մեքենայական կոդ','assemble',activeRoute==='assemble'?'sel':'');
        const target=add(p,'div');
        if(activeRoute==='lab'){
          window.CampusLab.render(target,labFromAssembler||(arg||undefined));
          labFromAssembler=undefined;
        }else{
          const preset=['16','32','64'].includes(arg)&&more?{bits:Number(arg),source:more}:undefined;
          window.CampusAssembler.render(target,preset,visualize);
        }
      }
      else if(activeRoute==='registers')window.CampusRegisters.render(p.appendChild($('div')));
      else if(activeRoute==='reference'||activeRoute==='directives'){const n=add(p,'div');window.CampusCatalog.render(n,{kind:activeRoute==='directives'?'directives':'instructions',name:arg==='search'?'':arg,q:arg==='search'?more:'',onSelect:({name,kind})=>{const path=kind==='directives'?'directives':'reference';activeRoute=path;document.title=name+' · NASM Atlas';p.querySelector('.crumb span:last-child').textContent=routes[path];try{history.replaceState(null,'','#/'+path+'/'+enc(name))}catch{}}})}
      else{head(p,'Էջը չի գտնվել','Այս հասցեով բաժին չկա։');anchor(p,'Վերադառնալ գլխավոր էջ','#/','btn')}
    }
    if(scroll){window.scrollTo(0,0);root.focus({preventScroll:true})}
  }
  const searchInput=document.getElementById('global-input'),results=document.getElementById('global-results');
  const staticSearch=[
    ...Object.entries(routes).filter(([k])=>k!=='home').map(([k,v])=>({title:v,type:'Բաժին',path:k,terms:v+' '+k})),
    ...lessons.map(l=>({title:l.title,type:'Դաս',path:'course/'+enc(l.id),terms:l.title+' '+l.module+' '+l.summary})),
    ...practice.examples.map(e=>({title:e.title,type:'Օրինակ',path:'examples/'+enc(e.id),terms:e.title+' '+e.topic+' '+e.summary})),
    ...practice.exercises.map(q=>({title:q.title,type:'Վարժանք',path:'practice/'+enc(q.id),terms:q.title+' '+q.topic})),
    {title:'RAX, EAX, AX, AH և AL',type:'Ռեգիստր',path:'registers',terms:'register registers rax eax ax ah al rbx ebx rdi rsi rcx rsp eflags rflags xmm ռեգիստր'}];
  function resultsForQuery(){
    const q=searchInput.value.trim().toLowerCase();results.replaceChildren();
    let found=[];
    if(q){
      const items=staticSearch.filter(x=>x.terms.toLowerCase().includes(q)).sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q)));
      const ref=(window.CampusCatalog.suggest(q,6)||[]).map(s=>({title:s.name,type:s.kind==='directives'?'Դիրեկտիվ':'Հրաման',path:(s.kind==='directives'?'directives/':'reference/')+enc(s.name)}));
      found=[...ref.filter(x=>x.title.toLowerCase()===q),...items.slice(0,8),...ref.filter(x=>x.title.toLowerCase()!==q)].slice(0,14);
    }else found=staticSearch.slice(0,7);
    if(!found.length)add(results,'p','Ոչինչ չգտնվեց։ Փորձիր անվանում կամ կարճ բառ։','empty-note');
    for(const f of found){const a=anchor(results,'',f.path,'result-link');add(a,'span',f.title);add(a,'small',f.type);a.addEventListener('click',()=>dialog.close())}
  }
  function openSearch(){if(!dialog.open)dialog.showModal();searchInput.value='';resultsForQuery();searchInput.focus()}
  document.getElementById('open-search').addEventListener('click',openSearch);
  dialog.querySelector('.close-x').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close()}});
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  searchInput.addEventListener('input',resultsForQuery);
  searchInput.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=results.querySelector('a');if(a){e.preventDefault();a.click()}}if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a')?.focus()}});
  window.addEventListener('keydown',e=>{const typing=e.target.closest?.('input,textarea,select,[contenteditable="true"]');if((e.key==='/'&&!typing&&!e.altKey&&!e.ctrlKey&&!e.metaKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openSearch()}});
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
  document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();root.focus({preventScroll:true});root.scrollIntoView({block:'start'})});
  nav.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});
  window.addEventListener('hashchange',()=>route());
  route(false);
})();
