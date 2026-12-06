(function () {
  'use strict';
  const labels = [
    ['rax','eax','ax','al','ah','Ամբողջաթիվ ֆունկցիայի սովորական վերադարձի ռեգիստր։ MUL և DIV հրամանների մի շարք ձևերն օգտագործում են այն ինքնաբերաբար։'],
    ['rbx','ebx','bx','bl','bh','System V ABI-ով կանչվող ֆունկցիան պահպանում է RBX-ի սկզբնական արժեքը։'],
    ['rcx','ecx','cx','cl','ch','Հաշվիչ և ֆունկցիայի 4-րդ ամբողջաթիվ արգումենտ։ Տեղաշարժի փոփոխական քանակը վերցվում է CL-ից։'],
    ['rdx','edx','dx','dl','dh','Ֆունկցիայի 3-րդ ամբողջաթիվ արգումենտ։ 64-բիթանոց DIV-ից հետո RDX-ում մնում է մնացորդը։'],
    ['rsi','esi','si','sil','','Աղբյուրի հասցե՝ MOVS տողային հրամաններում։ System V ֆունկցիայի 2-րդ ամբողջաթիվ արգումենտ։'],
    ['rdi','edi','di','dil','','Նպատակակետի հասցե՝ MOVS տողային հրամաններում։ System V ֆունկցիայի 1-ին ամբողջաթիվ արգումենտ։'],
    ['rbp','ebp','bp','bpl','','Կարող է ծառայել որպես ֆունկցիայի stack frame-ի հենակետ։ System V-ով պահպանվող ռեգիստր է։'],
    ['rsp','esp','sp','spl','','Պահում է stack-ի գագաթի հասցեն։ PUSH, POP և CALL հրամանները կարող են փոխել այն, նույնիսկ երբ RSP անունը կոդում գրված չէ։'],
    ['r8','r8d','r8w','r8b','','System V ֆունկցիայի 5-րդ ամբողջաթիվ արգումենտ։ Կանչվող ֆունկցիան կարող է փոխել այն։'],
    ['r9','r9d','r9w','r9b','','System V ֆունկցիայի 6-րդ ամբողջաթիվ արգումենտ։ Կանչվող ֆունկցիան կարող է փոխել այն։'],
    ['r10','r10d','r10w','r10b','','Ժամանակավոր ռեգիստր։ Linux x86-64 syscall-ի 4-րդ արգումենտը փոխանցվում է R10-ով։'],
    ['r11','r11d','r11w','r11b','','Ժամանակավոր ռեգիստր։ Linux x86-64 SYSCALL հրամանը փոխում է դրա արժեքը։'],
    ...[12,13,14,15].map(n=>['r'+n,'r'+n+'d','r'+n+'w','r'+n+'b','','System V ABI-ով կանչվող ֆունկցիան պահպանում է այս ռեգիստրի սկզբնական արժեքը։'])
  ];
  const aliases = new Map(), role = new Map(), parts = new Map();
  for (const row of labels) {
    role.set(row[0], row[5]);
    parts.set(row[0], row.slice(0,5).filter(Boolean));
    row.slice(0,5).forEach((name, i) => {
      if (name) aliases.set(name, {base:row[0], width:[64,32,16,8,8][i], offset:i===4 ? 8 : 0});
    });
  }
  const flags = {
    CF:'Փոխանցում կամ պարտք unsigned թվաբանության մեջ։ ADC և SBB հրամանները նաև կարդում են նախորդ CF-ը։',
    ZF:'1 է, երբ ստուգվող արդյունքը զրո է։ CMP-ից հետո ZF=1 նշանակում է, որ համեմատվող թվերը հավասար են։',
    SF:'Թվաբանական կամ տրամաբանական արդյունքի ավագ բիթը։',
    OF:'Նշում է signed թվաբանության արտահոսքը, երբ մաթեմատիկական արդյունքը չի տեղավորվում օպերանդի լայնության մեջ։',
    PF:'Նշում է արդյունքի ստորին բայթի զույգ պարիտետը․ 1-երի զույգ քանակի դեպքում PF=1։',
    AF:'8-բիթանոց արժեքի կրտսեր կիսաբայթից փոխանցում կամ պարտք՝ 3-րդ ու 4-րդ բիթերի միջև։'
  };
  let instance = 0;
  const h = (tag, cls, content) => {
    const node = document.createElement(tag);
    if (cls) node.className=cls;
    if (content !== undefined) node.textContent=content;
    return node;
  };
  const lookup = (o, key) => {
    if (!o) return undefined;
    for (const variant of [key,key.toUpperCase(),key.toLowerCase()]) {
      if (o instanceof Map) { if (o.has(variant)) return o.get(variant); }
      else if (Object.hasOwn(o,variant)) return o[variant];
    }
    return undefined;
  };
  const word = value => {
    try { return value == null ? null : BigInt(value); } catch (_) { return null; }
  };
  function extracted(value,width,offset=0) {
    const n=word(value);
    return n === null ? null : BigInt.asUintN(width,n >> BigInt(offset));
  }
  function num(value, width=64, padded=false) {
    const n=extracted(value,width);
    if (n===null) return '—';
    const s=n.toString(16).toUpperCase();
    return '0x'+(padded ? s.padStart(width/4,'0') : s);
  }
  function short(value) {
    const s=num(value);
    return s.length>10 ? s.slice(0,4)+'…'+s.slice(-4) : s;
  }
  const sig = n => n==null ? '?' : String(Number(n));
  const normalized = item => {
    const a = typeof item==='string' ? {alias:item} : item;
    if (!a || typeof a.alias!=='string') return null;
    const id=a.alias.toLowerCase();
    if (aliases.has(id)) return {...a,alias:id,...aliases.get(id)};
    if (Object.hasOwn(flags,id.toUpperCase())) return {...a,alias:id.toUpperCase(),base:id.toUpperCase(),width:1,offset:0};
    return null;
  };
  function access(list=[]) {
    return Array.from(list || [], normalized).filter(Boolean);
  }
  const mode = (r,w) => r && w ? 'both' : r ? 'read' : w ? 'write' : 'none';
  const symbol = {none:'', read:'R', write:'W', both:'RW'};
  const armode={none:'',read:'կարդացվել է',write:'գրվել է',both:'կարդացվել և գրվել է'};
  const matching = (list, key) => list.filter(a=>a.alias===key || a.base===key);
  const instruction = inst => typeof inst==='string' ? {text:inst} : inst;
  const labelOf = item => item.implicit ? 'հրամանն ինքն է ընտրում' : 'օպերանդում նշված';

  function mount(root) {
    const uid='camp-cpu-'+(++instance);
    const controller=new AbortController(), opts={signal:controller.signal};
    const cpu=h('section','cp-view');
    cpu.setAttribute('aria-labelledby',uid+'-name');
    cpu.innerHTML=`
      <header class="cp-head"><div><span class="cp-chipicon" aria-hidden="true">▦</span><h2 id="${uid}-name">Պրոցեսոր</h2></div><span class="cp-model">x86-64</span></header>
      <div class="cp-die">
        <div class="cp-lanes">
          <section class="cp-lane cp-source"><h3><span class="cp-key cp-r">R</span> Կարդալ</h3><div class="cp-tags"></div></section>
          <div class="cp-exec-wrap"><div class="cp-exec"><span>Կատարում</span><b>—</b></div></div>
          <section class="cp-lane cp-dest"><h3><span class="cp-key cp-w">W</span> Գրել</h3><div class="cp-tags"></div></section>
        </div>
        <div class="cp-instr"><span></span><code></code></div>
        <div class="cp-spine" aria-hidden="true"></div>
        <section class="cp-bank"><h3>Ռեգիստրների բանկ</h3><div class="cp-grid" aria-label="Ընդհանուր նշանակության ռեգիստրներ"></div></section>
        <div class="cp-spine cp-short" aria-hidden="true"></div>
        <section class="cp-flags"><h3>Դրոշներ <span>RFLAGS</span></h3><div class="cp-flagrow"></div></section>
      </div>
      <div class="cp-note" hidden></div>
      <div class="cp-status" role="status" aria-live="polite"></div>
      <div id="${uid}-tip" class="cp-tip" role="tooltip" hidden></div>`;
    root.replaceChildren(cpu);
    const select=s=>cpu.querySelector(s), grid=select('.cp-grid'), flagrow=select('.cp-flagrow');
    const tooltip=select('.cp-tip'), bank=new Map(), flagCells=new Map();
    const source=select('.cp-source .cp-tags'), destination=select('.cp-dest .cp-tags');
    let snap={}, last=null, reads=[],writes=[],active=null,pinned=false,delay=null, disposed=false;
    function cell(name,isFlag){
      const btn=h('button',isFlag?'cp-flag':'cp-reg');
      btn.type='button';btn.dataset.cpFocus=name;
      const mark=h('span','cp-rw','');mark.setAttribute('aria-hidden','true');
      const label=h('b','',name.toUpperCase());
      const value=h('code','cp-val','—');
      btn.append(label,mark,value);
      (isFlag ? flagrow : grid).append(btn);
      (isFlag ? flagCells : bank).set(name,{btn,mark,value});
    }
    labels.forEach(row=>cell(row[0],false));Object.keys(flags).forEach(k=>cell(k,true));
    function reframe() {
      if(!active || tooltip.hidden) return;
      const c=cpu.getBoundingClientRect(), t=active.getBoundingClientRect();
      const topInWidget=t.top-c.top, below=t.bottom-c.top+5;
      const roomAbove=t.top >= tooltip.offsetHeight+10;
      const placeAbove=roomAbove && (t.bottom+8+tooltip.offsetHeight > window.innerHeight || topInWidget>tooltip.offsetHeight+10);
      const available=Math.max(0,c.width-tooltip.offsetWidth-5);
      tooltip.style.left=Math.max(4,Math.min(available,t.left-c.left+t.width/2-tooltip.offsetWidth/2))+'px';
      tooltip.style.top=(placeAbove ? topInWidget-tooltip.offsetHeight-5 : below)+'px';
    }
    function textLine(type, item, key) {
      let value=item[type==='read' ? 'before' : 'after'];
      const isFlag=Object.hasOwn(flags,item.alias);
      if (value===undefined) {
        if (type==='read') value=undefined;
        else value=isFlag ? lookup(snap.flags,item.alias) : extracted(lookup(snap.regs,item.base),item.width,item.offset);
      }
      const bitRange=isFlag?'':(' · '+(item.offset+item.width-1)+'–'+item.offset+' բիթ');
      const displayed=value===undefined?'':(' = '+(isFlag?sig(value):num(value,item.width)));
      const row=h('p','cp-access');
      if (type==='write' && item.upperOnly) { row.textContent='Զրոյացրեց '+item.base.toUpperCase()+'-ի 63–32 բիթերը։ '+item.alias.toUpperCase()+'-ի ստորին 32 բիթերը պահպանվեցին։'; return row; }
      row.append(h('strong','',type==='read'?'Կարդաց':'Գրեց'),document.createTextNode(' '+item.alias.toUpperCase()+displayed+bitRange+' · '+labelOf(item)));
      return row;
    }
    function populateTip(btn) {
      const key=btn.dataset.cpFocus, meta=aliases.get(key), isFlag=Object.hasOwn(flags,key);
      if (!meta && !isFlag) return;
      const title=h('h4','',key.toUpperCase());
      const val=h('code','',isFlag?' = '+sig(lookup(snap.flags,key)):' = '+num(extracted(lookup(snap.regs,meta.base),meta.width,meta.offset),meta.width,true));
      title.append(val);
      tooltip.replaceChildren(title,h('p','',isFlag?flags[key]:role.get(meta.base)));
      if (meta) {
        const views=meta.width===64 ? parts.get(key).slice(1).map(a=>a.toUpperCase()).join(' · ') : 'բիթեր '+(meta.offset+meta.width-1)+'–'+meta.offset;
        tooltip.append(h('p','cp-tip-parts',meta.width===64?'Մասեր՝ '+views:meta.base.toUpperCase()+'-ի '+views));
      }
      const r=matching(reads,key), w=matching(writes,key);
      for (const item of r) tooltip.append(textLine('read',item,key));
      for (const item of w) tooltip.append(textLine('write',item,key));
      if (meta && w.some(i=>i.width===32 && !i.upperOnly)) tooltip.append(h('p','cp-tip-rule','32-բիթանոց գրառումը զրոյացնում է վերին 32 բիթը։'));
      if (!r.length && !w.length) tooltip.append(h('p','cp-tip-parts',last?'Այս քայլում չի օգտագործվել։':'Քայլ կատարելուց հետո այստեղ կերևա ռեգիստրի մասնակցությունը։'));
    }
    function close() {
      clearTimeout(delay);pinned=false;
      if(active)active.removeAttribute('aria-describedby');
      active=null;tooltip.hidden=true;
    }
    function show(btn,freeze=false){
      if (!btn || disposed) return;
      if (active && active!==btn) active.removeAttribute('aria-describedby');
      clearTimeout(delay);active=btn;pinned=freeze;
      populateTip(btn);tooltip.hidden=false;
      btn.setAttribute('aria-describedby',uid+'-tip');
      reframe();
    }
    const hit=ev=>ev.target.closest && ev.target.closest('[data-cp-focus]');
    cpu.addEventListener('pointerover',ev=>{
      const btn=hit(ev);if(ev.pointerType!=='touch' && btn && !pinned && btn!==active)show(btn);
      if(tooltip.contains(ev.target))clearTimeout(delay);
    },opts);
    cpu.addEventListener('pointerout',ev=>{
      if (pinned || (!hit(ev) && !tooltip.contains(ev.target))) return;
      if (ev.relatedTarget && ((active && active.contains(ev.relatedTarget)) || tooltip.contains(ev.relatedTarget)))return;
      if (active && document.activeElement===active) return;
      clearTimeout(delay);delay=setTimeout(close,120);
    },opts);
    cpu.addEventListener('focusin',ev=>{const btn=hit(ev);if(btn)show(btn);},opts);
    cpu.addEventListener('focusout',ev=>{if (!pinned && hit(ev))close();},opts);
    cpu.addEventListener('click',ev=>{const btn=hit(ev);if(btn){if(pinned && active===btn)close();else show(btn,true);}},opts);
    document.addEventListener('pointerdown',ev=>{
      if (active && !tooltip.contains(ev.target) && !active.contains(ev.target) && !hit(ev))close();
    },opts);
    document.addEventListener('keydown',ev=>{if(ev.key==='Escape' && active)close();},opts);
    window.addEventListener('resize',reframe,opts);
    window.addEventListener('scroll',reframe,{...opts,capture:true,passive:true});
    function tags(target, list) {
      target.replaceChildren();
      const unique=new Set();
      for (const item of list) {
        if (!aliases.has(item.alias) || unique.has(item.alias)) continue;
        unique.add(item.alias);
        const b=h('button','cp-tag',item.alias.toUpperCase());
        b.type='button';b.dataset.cpFocus=item.alias;
        b.setAttribute('aria-label',item.alias.toUpperCase()+' · '+labelOf(item));
        if(item.implicit){const mark=h('span','cp-implicit','*');mark.setAttribute('aria-hidden','true');b.append(mark);}
        target.append(b);
      }
      if (!target.children.length) target.append(h('span','cp-empty','—'));
    }
    function update(value) {
      if (disposed) return;
      const old=active; let sourceName=null, oldGroup=null;
      if (old) {sourceName=old.dataset.cpFocus;oldGroup=old.parentElement;}
      snap=value||{};last=instruction(snap.last);
      const next=instruction(snap.next);
      const current=last||next;
      reads=access(last?.reads).concat(access(last?.flagReads||last?.flagsRead).map(x=>({...x,implicit:true})));
      writes=access(last?.writes).concat(access(last?.flagWrites||last?.flagsWritten).map(x=>({...x,implicit:true})));
      const opcode=current?.op || (current?.text||'').trim().split(/\s+/)[0];
      select('.cp-exec b').textContent=opcode ? opcode.toUpperCase() : '—';
      select('.cp-instr span').textContent=current ? (last?'Քայլ':'Հաջորդ')+(current.line != null?' · տող '+current.line:'') : 'Հրաման';
      select('.cp-instr code').textContent=current?.text || '—';
      tags(source,reads);tags(destination,writes);
      for (const [k,c] of [...bank,...flagCells]){
        const f=flagCells.has(k);
        const m=mode(matching(reads,k).length,matching(writes,k).length);
        const v=f?sig(lookup(snap.flags,k)):short(lookup(snap.regs,k));
        c.btn.dataset.mode=m;c.mark.textContent=symbol[m];c.value.textContent=v;
        const full=f?v:num(lookup(snap.regs,k));
        c.btn.setAttribute('aria-label',k.toUpperCase()+' = '+full+(armode[m]?' · '+armode[m]:''));
      }
      const extras=[];
      if (reads.concat(writes).some(a=>a.implicit && aliases.has(a.alias))) extras.push('* Հրամանն ինքն է ընտրում նշված ռեգիստրը։');
      const stackReads=last?.stackReads || last?.memoryReads || last?.memory?.reads || [];
      const stackWrites=last?.stackWrites || last?.memoryWrites || last?.memory?.writes || [];
      if (stackReads.length||stackWrites.length) extras.push('Հիշողություն · ընթերցում՝ '+stackReads.length+' · գրառում՝ '+stackWrites.length+'։');
      if (last?.branch?.kind==='conditional') extras.push(last.branch.taken?'Անցման պայմանը կատարվեց։':'Անցման պայմանը չկատարվեց։');
      if (last?.note) extras.push(last.note);
      const note=select('.cp-note');note.textContent=extras.join(' ');note.hidden=!extras.length;
      const status=select('.cp-status');status.textContent=last ? 'Կատարվել է '+(last.text||'')+'։' : '';
      if (old) {
        if (cpu.contains(old)) {populateTip(old);reframe();}
        else if ((oldGroup===source || oldGroup===destination) && sourceName) {
          const replacement=Array.from(oldGroup.children).find(node=>node.dataset.cpFocus===sourceName);
          if(replacement)show(replacement,pinned);else close();
        } else close();
      }
    }
    update({});
    return {update,dispose(){disposed=true;close();controller.abort();if(cpu.parentNode===root)cpu.remove();}};
  }
  window.CampusCPU={mount};
})();
