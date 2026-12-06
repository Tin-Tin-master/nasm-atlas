(() => {
  'use strict';

  const samples = {
    integers: {label:'Գումարում', bits:64, source:'; Երկու հաստատունների գումար\nmov eax, 7\nadd eax, 5\nret'},
    branch: {label:'Պիտակ և ցիկլ', bits:64, source:'xor eax, eax\nmov ecx, 4\n\nsum_next:\n    add eax, ecx\n    dec ecx\n    jnz sum_next\nret'},
    bytes: {label:'Տվյալների դասավորություն', bits:64, source:"; DW-ն բառի ցածր բայթը տեղադրում է առաջինը։\ndb 'N', 'A', 'S', 'M'\ndw 0x1234\ndd 0x01020304"},
    macro: {label:'Մակրո և կրկնություն', bits:32, source:'%macro twice 1\n    add %1, %1\n%endmacro\n\nmov eax, 3\ntwice eax\ntimes 3 nop'},
    mode16: {label:'16-բիթանոց օրինակ', bits:16, source:'mov ax, 0x1234\nxchg ax, bx\ninc bx\nret'}
  };
  const template=`
    <div class="na-toolbar">
      <label class="na-field">Օրինակ<select class="na-example" aria-label="Ընտրել հավաքման օրինակ"></select></label>
      <label class="na-field"><span>Կոդի ռեժիմ</span><select class="na-mode" aria-label="Կոդի ռեժիմ">
        <option value="16">BITS 16</option><option value="32">BITS 32</option><option value="64">BITS 64</option>
      </select></label>
    </div>
    <div class="na-grid">
      <section class="na-input" aria-label="Հավաքվող կոդ">
        <div class="na-pane-title"><span>main.asm</span><span>NASM</span></div>
        <div class="na-codewrap"><div class="na-nums" aria-hidden="true"><div></div></div>
          <textarea class="na-code" aria-label="Խմբագրել NASM կոդը" spellcheck="false" autocapitalize="off" autocorrect="off" wrap="off"></textarea></div>
        <div class="na-input-footer"><button type="button" class="na-build"><span aria-hidden="true">▶</span> Հավաքել</button>
          <button type="button" class="na-visualize">Բացել CPU-ում →</button>
          <span class="na-shortcut"><kbd>Ctrl</kbd> + <kbd>Enter</kbd></span></div>
      </section>
      <div class="na-reference"></div>
      <section class="na-output" aria-label="Հավաքման արդյունք">
        <div class="na-pane-title"><span>main.bin</span><span class="na-count">—</span></div>
        <div class="na-empty">Հավաքիր ծրագիրը՝ մեքենայական բայթերը տեսնելու համար։</div>
        <div class="na-tablewrap" hidden><table class="na-table">
          <thead><tr><th scope="col">Շեղում</th><th scope="col">HEX</th><th scope="col">BIN</th></tr></thead><tbody></tbody>
        </table></div>
        <div class="na-output-footer" hidden>
          <div class="na-page" hidden><button type="button" class="na-prev" aria-label="Բայթերի նախորդ էջ">←</button><span class="na-range"></span><button type="button" class="na-next" aria-label="Բայթերի հաջորդ էջ">→</button></div>
          <button type="button" class="na-save">Ներբեռնել .bin ↓</button></div>
      </section>
    </div>
    <div class="na-status" role="status" aria-live="polite"><span aria-hidden="true"></span><div></div></div>
    <section class="na-diags" aria-label="NASM-ի հաղորդագրություններ" hidden>
      <h3>NASM-ի հաղորդագրությունը</h3><pre></pre>
    </section>
    <p class="na-note">Արդյունքը հարթ երկուական ֆայլ է (<code>-f bin</code>)։ Ամեն տողը ցույց է տալիս մեկ բայթի շեղումը և նույն արժեքը երկու հաշվարկային համակարգերում։ Ընտրված <code>BITS</code>-ը սկզբնական ռեժիմն է․ կոդում գրված <code>BITS</code> հրահանգը փոխում է այն հաջորդ տողերի համար։</p>`;
  const instances = new WeakMap();
  let current=null;
  let draft;
  const pageSize=16;
  function render(root, preset, visualize) {
    if(!root||typeof root.replaceChildren!=='function')return;
    instances.get(root)?.();
    const host=document.createElement('div');host.className='nasm-assembler';host.innerHTML=template;root.replaceChildren(host);
    const get=key=>host.querySelector('.na-'+key);
    const code=get('code'),mode=get('mode'),picker=get('example'),status=get('status'),diags=get('diags');
    const table=get('table'),build=get('build'),tbody=table.querySelector('tbody'),nums=get('nums').firstElementChild;
    const abort=new AbortController();
    const on=(el,event,handler)=>el.addEventListener(event,handler,{signal:abort.signal});
    const reference=window.CampusInlineReference.mount(get('reference'),{editor:code});
    let buffer=null,page=0,ticket=0,busy=false;
    for(const [id,sample] of Object.entries(samples))picker.add(new Option(sample.label,id));
    picker.add(new Option('Քո կոդը','custom'));
    function note(msg,kind='ready'){status.dataset.kind=kind;status.lastElementChild.textContent=msg;}
    function lineNumbers(){
      const lineCount=code.value.split('\n').length;
      const first=Math.max(0,Math.floor(code.scrollTop/25)-1);
      const last=Math.min(lineCount,first+Math.ceil((code.clientHeight||340)/25)+3);
      nums.textContent=Array.from({length:Math.max(0,last-first)},(_,i)=>String(first+i+1).padStart(2,'0')).join('\n');
      nums.style.transform='translateY('+(first*25-code.scrollTop)+'px)';
    }
    function clearOutput(message) {
      buffer=null;page=0;tbody.replaceChildren();get('count').textContent='—';
      get('empty').textContent=message;get('empty').hidden=false;get('tablewrap').hidden=true;
      get('output-footer').hidden=true;diags.hidden=true;diags.querySelector('pre').textContent='';
    }
    function updateTable() {
      const n=buffer.length, start=page*pageSize, end=Math.min(start+pageSize,n), fragment=document.createDocumentFragment();
      const width=Math.max(4,(Math.max(0,n-1)).toString(16).length);
      for(let i=start;i<end;i++){
        const row=document.createElement('tr'), cells=['0x'+i.toString(16).toUpperCase().padStart(width,'0'),buffer[i].toString(16).toUpperCase().padStart(2,'0'),buffer[i].toString(2).padStart(8,'0')];
        cells.forEach((value,j)=>{const cell=document.createElement(j?'td':'th');if(!j)cell.scope='row';cell.textContent=value;row.append(cell);});
        fragment.append(row);
      }
      tbody.replaceChildren(fragment);
      get('count').textContent=n.toLocaleString('hy-AM')+' բայթ';
      get('empty').hidden=!!n;
      if(!n)get('empty').textContent='Այս կոդը հավաքվել է առանց ելքային բայթերի։';
      get('tablewrap').hidden=!n;get('output-footer').hidden=!n;
      get('page').hidden=n<=pageSize;get('prev').disabled=page===0;get('next').disabled=end===n;
      get('range').textContent=(start+1)+'–'+end+' / '+n;
    }
    function changed() {
      ticket++;busy=false;build.disabled=false;host.removeAttribute('aria-busy');
      get('visualize').disabled=mode.value!=='64'||!code.value.trim()||typeof visualize!=='function';
      get('visualize').title=mode.value==='64'?'Քո կոդը բացել քայլային սիմուլյատորում':'Քայլային սիմուլյատորն աշխատում է 64-բիթանոց ռեժիմում։';
      clearOutput('Կոդը կամ ռեժիմը փոխվել է։ Հավաքիր ծրագիրը՝ նոր բայթերը տեսնելու համար։');
      note('Պատրաստ է հավաքման։');lineNumbers();
    }
    function load(p) {
      const sample=typeof p==='string'?samples[p]:p;
      if(!sample||typeof sample.source!=='string')return;
      picker.value=typeof p==='string'?p:'custom';mode.value=[16,32,64].includes(Number(sample.bits))?String(sample.bits):'64';
      code.value=sample.source;code.scrollTop=0;code.scrollLeft=0;changed();reference.sync?.();
    }
    async function assemble() {
      if(busy)return;
      const id=++ticket;busy=true;build.disabled=true;host.setAttribute('aria-busy','true');
      clearOutput('Ընթացքի մեջ է…');note('Կոդը հավաքվում է…','working');
      try {
        if(typeof window.NasmAssembler?.assemble!=='function')throw Error('Այս էջում NASM շարժիչը չի բեռնվել։');
        const result=await window.NasmAssembler.assemble(code.value,{bits:Number(mode.value)});
        if(id!==ticket||!host.isConnected)return;
        if(!result||typeof result.ok!=='boolean')throw Error('Հավաքիչը արդյունք չվերադարձրեց։');
        const text=String(result.diagnostics||'').trim();
        if(text){diags.hidden=false;diags.querySelector('pre').textContent=text;}
        if(!result.ok) {
          get('empty').textContent='Հավաքումը կանգ է առել։ Ստուգիր NASM-ի հաղորդագրությունը։';
          if(!text){diags.hidden=false;diags.querySelector('pre').textContent='Հավաքիչը պատճառի մասին մանրամասն չի վերադարձրել։';}
          note('Հավաքման սխալ','error');return;
        }
        if(!result.bytes||typeof result.bytes.length!=='number')throw Error('Հավաքիչը բայթերի զանգված չվերադարձրեց։');
        buffer=result.bytes;page=0;updateTable();note(text?'Հավաքվել է հաղորդագրություններով։':'Հավաքումը հաջողվեց։',text?'warning':'success');
      } catch(error) {
        if(id!==ticket||!host.isConnected)return;
        get('empty').textContent='Ելքային բայթեր չկան։';note('Հավաքումը չավարտվեց։','error');
        diags.hidden=false;diags.querySelector('pre').textContent=error instanceof Error?error.message:String(error);
      } finally {
        if(id===ticket){busy=false;build.disabled=false;host.removeAttribute('aria-busy');}
      }
    }
    function save() {
      if(!buffer?.length)return;
      const url=URL.createObjectURL(new Blob([buffer],{type:'application/octet-stream'}));
      const link=document.createElement('a');link.href=url;link.download='main.bin';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
    }
    function remember(){draft={source:code.value,bits:Number(mode.value),selection:picker.value};}
    on(code,'input',()=>{picker.value='custom';remember();changed();});on(code,'scroll',lineNumbers);
    on(mode,'change',()=>{remember();changed();});
    on(picker,'change',()=>{if(picker.value==='custom'){remember();code.focus();return;}load(picker.value);remember();});
    on(get('visualize'),'click',()=>{remember();visualize(code.value);});
    on(build,'click',assemble);on(get('save'),'click',save);
    on(get('prev'),'click',()=>{if(buffer&&page>0){page--;updateTable();}});
    on(get('next'),'click',()=>{if(buffer&&(page+1)*pageSize<buffer.length){page++;updateTable();}});
    on(host,'keydown',e=>{if(!e.defaultPrevented&&!get('reference').contains(e.target)&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();assemble();}});
    if(/Mac|iPad|iPhone/.test(navigator.platform))get('shortcut').firstElementChild.textContent='⌘';
    const cleanup=()=>{ticket++;abort.abort();reference.dispose();instances.delete(root);if(current===cleanup)current=null;};
    instances.set(root,cleanup);current=cleanup;
    load(preset||draft||'integers');if(!preset&&draft)picker.value=draft.selection;
    if(typeof window.NasmAssembler?.assemble==='function')assemble();
    return {load,dispose:cleanup};
  }
  window.CampusAssembler={render,dispose:root=>root?instances.get(root)?.():current?.()};
})();
