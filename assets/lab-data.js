(() => {
  'use strict';

  const BASE = 0x10000n;
  const MAX_SOURCE = 32000, MAX_DATA = 65536, MAX_DEPTH = 128;
  const NAME = /^[a-z_.?@][\w.$?@]*$/i;
  const storage = new Map([['db',1],['dw',2],['dd',4],['dq',8]]);
  const quotes = new Set(["'",'"','`']);
  const encoder = new TextEncoder();
  const sectionsOf = new WeakMap();
  function error(line, message) {
    const e = new Error(message);
    e.line = line;
    throw e;
  }
  function stripComment(line) {
    let quote = '';
    for (let i=0; i<line.length; i++) {
      const c=line[i];
      if (quote) {
        if (quote==='`' && c==='\\') i++;
        else if (c===quote) quote='';
      } else if (quotes.has(c)) quote=c;
      else if (c===';') return line.slice(0,i);
    }
    return line;
  }
  function splitValues(s, line) {
    let quote='', start=0;
    const result=[];
    for (let i=0;i<s.length;i++) {
      const c=s[i];
      if (quote) {
        if (quote==='`' && c==='\\') i++;
        else if (c===quote) quote='';
      } else if (quotes.has(c)) quote=c;
      else if (c===',') {result.push(s.slice(start,i).trim());start=i+1;}
    }
    if(quote)error(line,'Տվյալների տողի փակող չակերտը բացակայում է։');
    result.push(s.slice(start).trim());
    if(result.some(x=>!x))error(line,'Տվյալների ցանկում բացակայում է արժեքը։ Ստուգիր ստորակետերը։');
    return result;
  }
  function number(s) {
    if (s.length>192) return undefined;
    const t=s.toLowerCase().replaceAll('_','');
    let radix=10, digits=t;
    const p=/^0([xhbqodty])([a-f0-9]+)$/.exec(t);
    const sf=/^([0-9][a-f0-9]*)([hqxoybdt])$/.exec(t);
    if(p) {radix=({x:16,h:16,b:2,y:2,o:8,q:8,d:10,t:10})[p[1]];digits=p[2];}
    else if(sf) {radix=({x:16,h:16,b:2,y:2,o:8,q:8,d:10,t:10})[sf[2]];digits=sf[1];}
    const valid={2:/^[01]+$/,8:/^[0-7]+$/,10:/^\d+$/,16:/^[0-9a-f]+$/};
    if(!valid[radix] || !valid[radix].test(digits))return undefined;
    return BigInt(({2:'0b',8:'0o',10:'',16:'0x'})[radix]+digits);
  }
  function literalBytes(s,line) {
    const q=s[0], out=[], buffer=[];
    const flush=()=>{ if(buffer.length){for(const byte of encoder.encode(buffer.join('')))out.push(byte);buffer.length=0;} };
    for(let i=1;i<s.length;i++){
      const c=s[i];
      if(c===q){
        if(i!==s.length-1)error(line,'Տողային արժեքից հետո դիր ստորակետ կամ ավարտիր տողը։');
        flush();return Uint8Array.from(out);
      }
      if(q!=='`' || c!=='\\'){buffer.push(c);continue;}
      const e=s[++i];
      if(e===undefined)break;
      const simple={a:7,b:8,t:9,n:10,v:11,f:12,r:13,e:27,"'":39,'"':34,'`':96,'\\':92};
      flush();
      if(Object.hasOwn(simple,e)){out.push(simple[e]);continue;}
      if(/[0-7]/.test(e)){
        let digits=e;
        while(digits.length<3 && /[0-7]/.test(s[i+1]||' '))digits+=s[++i];
        out.push(parseInt(digits,8)&255);continue;
      }
      if(e==='x'||e==='u'||e==='U'){
        const max=e==='x'?2:e==='u'?4:8;
        const hex=new RegExp('^[0-9a-fA-F]{'+(e==='x'?'1,2':String(max))+'}').exec(s.slice(i+1));
        if(!hex)error(line,'Սխալ 16-ական escape՝ տվյալների տողում։');
        const n=parseInt(hex[0],16);i+=hex[0].length;
        if(e==='x'){out.push(n);continue;}
        if(n>0x10ffff || (n>=0xd800 && n<=0xdfff))error(line,'Unicode կոդակետը վավեր չէ։');
        out.push(...encoder.encode(String.fromCodePoint(n)));continue;
      }
      error(line,'Այս backtick տողում չճանաչված escape կա՝ \\'+e+'։');
    }
    error(line,'Տվյալների տողի փակող չակերտը բացակայում է։');
  }
  // Each expression term is either an integer or an identifier; signed first term is allowed.
  function terms(expr, line) {
    const input=expr.trim(); const out=[];
    let i=0, sign=1n;
    const white=()=>{while(i<input.length && /\s/.test(input[i]))i++;};
    if(!input)error(line,'Թվային արտահայտությունը դատարկ է։');
    if(input[i]==='+'||input[i]==='-'){if(input[i++]==='-')sign=-1n;white();}
    while(i<input.length) {
      const start=i;
      while(i<input.length && (/[\w.$?@]/.test(input[i])))i++;
      if(i===start)error(line,'Աջակցվում են թիվ, պիտակ, $, $$ և գումարում կամ հանում։');
      const raw=input.slice(start,i);
      const n=number(raw);
      if(n===undefined && !NAME.test(raw) && raw!=='$' && raw!=='$$')error(line,'Չճանաչված թիվ կամ պիտակ՝ '+raw+'։');
      out.push({raw,n,sign});
      white(); if(i===input.length)break;
      if(input[i]!=='+' && input[i]!=='-')error(line,'Թվերի և պիտակների միջև սպասվում է + կամ −։');
      sign=input[i++]==='-'?-1n:1n;
      white();if(i===input.length)error(line,'Արտահայտության վերջին օպերանդը բացակայում է։');
    }
    if(!out.length)error(line,'Արտահայտության օպերանդը բացակայում է։');
    return out;
  }
  const qualify=(name,scope)=>name.startsWith('.') && scope ? scope+name : name;

  function lookup(symbols, token, scope='') {
    if(!(symbols instanceof Map) || typeof token!=='string')return undefined;
    try {
      const tt=terms(token,0);
      if(!tt.some(t=>t.n===undefined))return undefined;
      let result=0n;
      const reloc=sectionsOf.get(symbols), coefficients=new Map();
      for(const t of tt){
        const name=qualify(t.raw,scope);
        const value=t.n===undefined?symbols.get(name):t.n;
        if(t.n===undefined && reloc?.has(name)){
          const s=reloc.get(name);
          coefficients.set(s,(coefficients.get(s)||0n)+t.sign);
        }
        if(value===undefined)return undefined;
        result+=t.sign*value;
      }
      const nonzero=[...coefficients.values()].filter(x=>x!==0n);
      if(nonzero.length>1 || (nonzero.length===1 && nonzero[0]!==1n))return undefined;
      return result;
    } catch(_){return undefined;}
  }
  function resolveLEA(operand,symbols,scope=''){
    if(typeof operand!=='string')return undefined;
    const b=/^\s*\[\s*(?:(?:rel|abs)\s+)?([^\[\]]+)\]\s*$/i.exec(operand);
    return b?lookup(symbols,b[1],scope):undefined;
  }

  function parse(source) {
    if(typeof source!=='string'||source.length>MAX_SOURCE)error(0,'Ծրագիրը պետք է տեղավորվի 32 000 նիշում։');
    const rows=source.split(/\r\n|\n|\r/), lines=rows.map(()=>null);
    const globals=new Set(), dataLabels=new Set(), symbols=new Map(), defs=new Map(), declared=new Set();
    const dataSections=new Map(), locations=[], scopes=[], equations=[];
    let section='.text', scope='', length=0;
    function sectionData(s){
      if(!dataSections.has(s))dataSections.set(s,{length:0,start:0,records:[]});
      return dataSections.get(s);
    }
    function addName(raw,line,kind,expr){
      if(raw.startsWith('.')&&!scope)error(line,'Տեղային պիտակից առաջ նշիր հիմնական պիտակը։');
      const name=qualify(raw,scope);
      if(declared.has(name))error(line,'Այս անունն արդեն սահմանված է՝ '+name+'։');
      declared.add(name);
      if(kind!=='equ' && !raw.startsWith('.'))scope=raw;
      if(kind==='text')return;
      if(kind==='data'){const pos=sectionData(section).length;defs.set(name,{kind,section,pos,line});dataLabels.add(name);}
      else {
        const pos=dataSections.has(section)?dataSections.get(section).length:0;
        const def={kind,section,pos,line,scope,terms:terms(expr,line)};
        defs.set(name,def);equations.push(name);
      }
    }
    function emit(width,args,line){
      const sec=sectionData(section);
      for(const item of splitValues(args,line)){
        const offset=sec.length;
        const content=quotes.has(item[0])?literalBytes(item,line):null;
        const bytes=content?Math.ceil(content.length/width)*width:width;
        if(length+bytes>MAX_DATA)error(line,'Լաբորատորիայի տվյալները կարող են զբաղեցնել մինչև 65 536 բայթ։');
        if(bytes)sec.records.push({offset,width,content,terms:content?null:terms(item,line),scope,line});
        sec.length+=bytes;length+=bytes;
      }
    }
    for(let i=0;i<rows.length;i++){
      let s=stripComment(rows[i]).trim();
      scopes.push(scope);
      if(!s)continue;
      const directive=/^\[\s*(.*?)\s*\]$/.exec(s)?.[1]||s;
      const sec=/^(?:section|segment)\s+(\S+)(?:\s+(.+))?$/i.exec(directive);
      if(sec){
        const name=sec[1];
        if(name!=='.text' && name!=='.data' && name!=='.rodata' && name!=='.note.GNU-stack')error(i,'Այս լաբորատորիան աջակցում է .text, .data և .rodata բաժինները։');
        if(sec[2] && name!=='.note.GNU-stack')error(i,'Այս լաբորատորիայում բաժինը նշիր առանց լրացուցիչ հատկանիշների։');
        section=name;if(name==='.data'||name==='.rodata')sectionData(name);
        continue;
      }
      if(/^bits\s+64$/i.test(directive)||/^default\s+(rel|abs)$/i.test(directive))continue;
      const global=/^global\s+(.+)$/i.exec(directive);
      if(global){
        const names=splitValues(global[1],i);
        for(const name of names){if(!NAME.test(name))error(i,'GLOBAL-ի համար նշիր վավեր սիմվոլի անուն։');globals.add(name);}
        continue;
      }
      const label=/^([a-z_.?@][\w.$?@]*):\s*/i.exec(s);
      let raw=label?label[1]:null;
      if(label)s=s.slice(label[0].length).trim();
      const noColon=!raw && /^([a-z_.?@][\w.$?@]*)\s+(?=(?:equ|db|dw|dd|dq)\b)/i.exec(s);
      if(noColon){raw=noColon[1];s=s.slice(noColon[0].length).trim();}
      if(raw && /^equ\b/i.test(s)){
        addName(raw,i,'equ',s.slice(3));continue;
      }
      if(section==='.note.GNU-stack')error(i,'Այս բաժնում ուսումնական մոդելը հրամաններ կամ տվյալներ չի ընդունում։');
      if(section==='.text'){
        if(raw)addName(raw,i,'text');
        scopes[i]=scope;lines[i]=stripComment(rows[i]);continue;
      }
      if(raw)addName(raw,i,'data');
      scopes[i]=scope;
      if(!s)continue;
      const op=/^(\S+)(?:\s+([\s\S]+))?$/.exec(s);
      const width=storage.get(op[1].toLowerCase());
      if(!width)error(i,'Տվյալների բաժնում օգտագործիր DB, DW, DD, DQ կամ EQU։ Չճանաչված է՝ '+op[1]+'։');
      locations[i]=sectionData(section).length;
      emit(width,op[2]||'',i);
    }
    let baseOffset=0;
    for(const sec of dataSections.values()){sec.start=baseOffset;baseOffset+=sec.length;}
    for(const [name,def] of defs)if(def.kind==='data'){
      symbols.set(name,BASE+BigInt(dataSections.get(def.section).start+def.pos));
    }
    const visiting=new Set(), relocation=new Map();
    for (const [name,d] of defs) if (d.kind==='data') relocation.set(name,d.section);
    function evaluate(parts,location,level) {
      let value=0n;
      const sectionTerms=new Map();
      for(const t of parts){
        let relative=null;
        let part=t.n;
        if(part===undefined){
          if(t.raw==='$'||t.raw==='$$'){
            const sec=dataSections.get(location.section);
            if(!sec)error(location.line,'Լաբորատորիայում $ կամ $$ հասցեները հաշվվում են .data և .rodata բաժիններում։');
            relative=location.section;
            part=BASE+BigInt(sec.start+(t.raw==='$'?location.pos:0));
          }else{
            const name=qualify(t.raw,location.scope);
            if(!defs.has(name))error(location.line,'Անհայտ տվյալ կամ հաստատուն՝ '+name+'։');
            if(visiting.has(name))error(location.line,'EQU սահմանումները շղթայով վերադառնում են '+name+' անունին։');
            part=resolveName(name,level+1);relative=relocation.get(name);
          }
        }
        value+=t.sign*part;
        if(relative)sectionTerms.set(relative,(sectionTerms.get(relative)||0n)+t.sign);
      }
      const deps=[...sectionTerms].filter(([,count])=>count!==0n);
      if(deps.length>1 || (deps.length===1 && deps[0][1]!==1n))error(location.line,'Այս արտահայտության հասցեները չեն կազմում մեկ բաժնում հաշվվող վավեր շեղում։');
      return {value,relative:deps[0]?.[0]};
    }
    function resolveName(name,level){
      if(symbols.has(name))return symbols.get(name);
      const def=defs.get(name);
      if(level>=MAX_DEPTH)error(def.line,'EQU սահմանումների կախվածությունը չափազանց խորն է։');
      visiting.add(name);
      const {value,relative}=evaluate(def.terms,def,level);
      if(relative)relocation.set(name,relative);
      visiting.delete(name);symbols.set(name,value);return value;
    }
    for(const name of equations)resolveName(name,0);
    const data=new Uint8Array(length);
    for(const [s,sec] of dataSections){
      for(const rec of sec.records){
        const at=sec.start+rec.offset;
        if(rec.content){data.set(rec.content,at);continue;}
        const location={section:s,pos:locations[rec.line],scope:rec.scope,line:rec.line};
        let n=BigInt.asUintN(8*rec.width,evaluate(rec.terms,location,0).value);
        for(let i=0;i<rec.width;i++){data[at+i]=Number(n&255n);n>>=8n;}
      }
    }
    function readBytes(address,count){
      if(typeof address!=='bigint'||typeof count!=='bigint'||count<0n)return null;
      if(count===0n)return data.subarray(0,0);
      const offset=address-BASE;
      if(offset<0n||offset+count>BigInt(data.length))return null;
      return data.subarray(Number(offset),Number(offset+count));
    }
    sectionsOf.set(symbols,relocation);
    return {base:BASE,data,bytes:data,lines,text:lines.map(x=>x??'').join('\n'),symbols,dataLabels,globals,scopes,readBytes};
  }
  window.CampusLabData={parse,prepare:parse,stripComment,lookup,resolveLEA};
})();
