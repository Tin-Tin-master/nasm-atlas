(() => {
  'use strict';

  const NAMES = ['rax','rbx','rcx','rdx','rsi','rdi','rbp','rsp','r8','r9','r10','r11','r12','r13','r14','r15'];
  const SHORT = ['a','b','c','d'];
  const REGS = new Map();
  function alias(name, base, width, offset = 0) {
    REGS.set(name, {type:'reg', name, base, width, offset});
  }
  NAMES.forEach((r, i) => {
    alias(r, r, 64);
    if (i < 4) {
      const letter = SHORT[i];
      alias('e'+letter+'x',r,32); alias(letter+'x',r,16);
      alias(letter+'l',r,8); alias(letter+'h',r,8,8);
    } else if (i < 8) {
      const name = r.slice(1);
      alias('e'+name,r,32); alias(name,r,16); alias(name+'l',r,8);
    } else {
      alias(r+'d',r,32); alias(r+'w',r,16); alias(r+'b',r,8);
    }
  });
  const flags = ['CF','ZF','SF','OF','PF','AF'];
  const flagNames = {
    CF:'Առանց նշանի գումարման փոխանցում կամ հանման փոխառություն', ZF:'Արդյունքը զրո է', SF:'Արդյունքի նշանի բիթ',
    OF:'Նշանով թվի գերլցում', PF:'Ստորին բայթի մեկ բիթերի քանակը զույգ է', AF:'Փոխանցում կամ փոխառություն 3-րդ բիթից'
  };
  const presets = {
    sum:{title:'Գումար՝ 1-ից 5',source:'; Գումարը կկուտակվի RAX-ում։\nxor eax, eax\nmov ecx, 5\n\nnext_number:\n    add eax, ecx\n    dec ecx\n    jnz next_number'},
    division:{title:'Բաժանում և մնացորդ',source:'; −17 / 5. քանորդը RAX-ում, մնացորդը՝ RDX-ում։\nmov rax, -17\ncqo\nmov ecx, 5\nidiv rcx'},
    signed:{title:'Նշանով և առանց նշանի',source:'; Նույն բիթերը՝ երկու մեկնաբանությամբ։\nmov al, -1\ncmp al, 1\n\nsetl bl    ; signed.   −1 < 1\nsetb dl    ; unsigned. 255 < 1'},
    bits:{title:'Ռեգիստրի մասերը',source:'mov rax, 0x1122334455667788\nmov al, 0xAA   ; փոխում է ցածր բայթը\nmov ah, 0xBB   ; փոխում է հաջորդ բայթը\nmov ax, 0xCCDD\nmov eax, 1     ; վերևի 32 բիթերը դառնում են զրո'},
    stack:{title:'Կանչ և վերադարձ',source:'mov eax, 6\ncall square\njmp done\n\nsquare:\n    imul eax, eax\n    ret\n\ndone:'}
  };
  const basic = new Set(('mov movzx movsx movsxd xchg add adc sub sbb cmp and or xor test inc dec neg not shl sal shr sar mul imul div idiv cbw cwde cdqe cwd cdq cqo clc stc cmc jmp jrcxz jecxz loop loope loopz loopne loopnz nop push pop call ret syscall').split(' '));
  const conditions = {
    o:'o', no:'no', b:'b', c:'b', nae:'b', ae:'ae', nb:'ae', nc:'ae', z:'e', e:'e',
    nz:'ne', ne:'ne', be:'be', na:'be', a:'a', nbe:'a', s:'s', ns:'ns', p:'p',
    pe:'p', np:'np', po:'np', l:'l', nge:'l', ge:'ge', nl:'ge', le:'le', ng:'le',
    g:'g', nle:'g'
  };
  function cc(op) {
    for (const prefix of ['cmov','set','j']) {
      if (op.startsWith(prefix) && Object.hasOwn(conditions,op.slice(prefix.length))) {
        return [prefix,conditions[op.slice(prefix.length)]];
      }
    }
    return null;
  }
  function fail(message) { throw new Error(message); }
  const u = (value, n) => BigInt.asUintN(n, value);
  const s = (value, n) => BigInt.asIntN(n, value);
  const mask = n => (1n << BigInt(n))-1n;
  function literal(raw) {
    const clean = raw.replaceAll('_','');
    if (/^'[^']'$/.test(raw) && raw.codePointAt(1) < 128) return BigInt(raw.codePointAt(1));
    const match = /^([+-]?)([0-9][0-9a-fxboqhdy]*)$/i.exec(clean);
    if (!match) return null;
    let val = match[2].toLowerCase();
    if (/^0[xbo]/.test(val)) {
      if (!/^0(?:x[\da-f]+|b[01]+|o[0-7]+)$/.test(val)) return null;
    } else if (/^[0-9][0-9a-f]*h$/.test(val)) val = '0x'+val.slice(0,-1);
    else if (/^[01]+[by]$/.test(val)) val = '0b'+val.slice(0,-1);
    else if (/^[0-7]+[qo]$/.test(val)) val = '0o'+val.slice(0,-1);
    else if (/^\d+d?$/.test(val)) val = val.replace(/d$/,'');
    else return null;
    return (match[1]==='-'?-1n:1n)*BigInt(val);
  }
  function state() {
    const regs = Object.fromEntries(NAMES.map(r => [r,0n])); regs.rsp=0x1000n;
    return {regs,flags:Object.fromEntries(flags.map(f=>[f,0])), pc:0, steps:0, done:false,
      stack:new Map(), note:'', last:null, error:null, touched:new Set()};
  }
  function read(st, arg) {
    return arg.type==='imm' ? arg.val : u(st.regs[arg.base] >> BigInt(arg.offset),arg.width);
  }
  function write(st, arg, val) {
    const n=arg.width, off=BigInt(arg.offset), piece=u(val,n);
    st.regs[arg.base]=n>=32 ? piece : (st.regs[arg.base] & ~(mask(n)<<off)) | (piece<<off);
    st.touched.add(arg.base);
  }
  const reg = name => REGS.get(name);
  const conditionError = 'Նախորդ հրամանից հետո այս պայմանին պետք եկող դրոշն անորոշ է։';
  function testCC(st, condition) {
    const f=k=>{ if(st.flags[k]===null) fail(conditionError); return !!st.flags[k]; };
    switch(condition) {
      case 'o':return f('OF'); case 'no':return !f('OF'); case 'b':return f('CF'); case 'ae':return !f('CF');
      case 'e':return f('ZF'); case 'ne':return !f('ZF'); case 'be':return f('CF')||f('ZF'); case 'a':return !f('CF')&&!f('ZF');
      case 's':return f('SF'); case 'ns':return !f('SF'); case 'p':return f('PF'); case 'np':return !f('PF');
      case 'l':return f('SF')!==f('OF'); case 'ge':return f('SF')===f('OF');
      case 'le':return f('ZF')||f('SF')!==f('OF'); case 'g':return !f('ZF')&&f('SF')===f('OF');
    }
  }
  function pzs(st, res, n) {
    const v=u(res,n); let byte=Number(v&255n), odd=0;
    while(byte) {odd^=1; byte&=byte-1;}
    st.flags.PF=1-odd; st.flags.ZF=Number(v===0n); st.flags.SF=Number((v>>BigInt(n-1))&1n);
  }
  function arith(st,n,x,y,sub,carry=0n) {
    x=u(x,n); y=u(y,n);
    const wide=sub?x-y-carry:x+y+carry, signed=sub?s(x,n)-s(y,n)-carry:s(x,n)+s(y,n)+carry;
    const v=u(wide,n);
    st.flags.OF=Number(signed!==s(v,n)); st.flags.CF=Number(wide<0n||wide>mask(n));
    st.flags.AF=Number(((x^y^v)&16n)!==0n); pzs(st,v,n);
    return v;
  }
  const noargs = new Set('cbw cwde cdqe cwd cdq cqo clc stc cmc nop ret syscall'.split(' '));
  const unary = new Set('inc dec neg not mul idiv div push pop'.split(' '));
  const branches = new Set('jmp call jrcxz jecxz loop loope loopz loopne loopnz'.split(' '));
  const shifts = new Set('shl sal shr sar'.split(' '));
  const acc={8:'al',16:'ax',32:'eax',64:'rax'}, hi={8:'ah',16:'dx',32:'edx',64:'rdx'};
  function compile(source) {
    if(source.length>32000) fail('Ծրագիրը պետք է տեղավորվի 32 000 նիշում։');
    const code=[], labels=new Map(); let scope='';
    const ident=/^(?:[A-Za-z_][\w.$]*|\.[\w.$]+)$/;
    function local(name){return name.startsWith('.')?scope+name:name;}
    const lines=source.split(/\r?\n/);
    for(let i=0;i<lines.length;i++) {
      let line=lines[i].replace(/'(?:[^']*)'|;.*/g, part=>part.startsWith(';')?'':part).trim();
      if (!line) continue;
      try {
        const l=/^([A-Za-z_.][\w.$]*):/.exec(line);
        if(l) {
          if(!l[1].startsWith('.')) scope=l[1];
          else if(!scope) fail('Տեղային պիտակից առաջ նշիր հիմնական պիտակ։');
          const key=local(l[1]); if(labels.has(key)) fail('Այս պիտակն արդեն հայտարարված է՝ '+l[1]);
          labels.set(key,code.length); line=line.slice(l[0].length).trim(); if(!line) continue;
        }
        if(/^(?:bits\s+64|section\s+\.text|segment\s+\.text|default\s+rel|global\s+[A-Za-z_][\w.$]*)$/i.test(line)) continue;
        const parts=/^(\S+)(?:\s+(.+))?$/.exec(line);
        const op=parts[1].toLowerCase(), c=cc(op);
        if(!basic.has(op)&&!c) fail('Այս լաբորատորիայում հասանելի չէ՝ '+parts[1]+'։ Աջակցվող հրամանները նշված են ներքևում։');
        const raw=[];
        if(parts[2]) {
          let quoted=false, field='';
          for(const ch of parts[2]) {
            if(ch==="'") quoted=!quoted;
            if(ch===','&&!quoted) {raw.push(field.trim());field='';}
            else field+=ch;
          }
          raw.push(field.trim());
          if(quoted||raw.some(v=>!v)) fail('Ստուգիր չակերտներն ու օպերանդները բաժանող ստորակետերը։');
        }
        const args=[];
        const branch=branches.has(op)||c?.[0]==='j';
        for(const a of raw) {
          if(branch) {
            if(!ident.test(a)) fail('Անցման համար օգտագործիր պիտակի անուն։');
            args.push({type:'label',name:local(a)}); continue;
          }
          let rr=REGS.get(a.toLowerCase());
          if(rr) {args.push(rr);continue;}
          const val=literal(a);
          if(val!==null) {args.push({type:'imm',val});continue;}
          fail('Չճանաչված օպերանդ՝ '+a+'։ Լաբորատորիան ընդունում է ռեգիստրներ և թվային հաստատուններ։');
        }
        const count=branch?1:noargs.has(op)?0:unary.has(op)||c?.[0]==='set'?1:2;
        if(op==='imul' ? args.length<1||args.length>3 : args.length!==count) fail('Ստուգիր '+op.toUpperCase()+' հրամանի օպերանդների քանակը։');
        validate(op,args,c,branch);
        code.push({op,args,c,line:i,source:line});
      } catch(e){e.line=i;throw e;}
    }
    for(const ins of code) {
      for(const a of ins.args) if(a.type==='label') {
        if(!labels.has(a.name)){const e=new Error('Պիտակը չի գտնվել՝ '+a.name);e.line=ins.line;throw e;}
        a.target=labels.get(a.name);
      }
    }
    if(!code.length) fail('Գրիր առնվազն մեկ հրաման։');
    return code;
  }
  function validate(op,args,c,branch) {
    if(branch||!args.length) return;
    const [a,b,k]=args;
    function need(ok,message){if(!ok) fail(message);}
    const isreg=x=>x?.type==='reg', isimm=x=>x?.type==='imm';
    const same=(a,b)=>need(a.width===b.width,'Ռեգիստրների չափերը պետք է համընկնեն։');
    const needsRex = x=>isreg(x)&&(x.width===64 || /^(?:r(?:8|9|1[0-5])|[sb]pl|[sd]il)/.test(x.name));
    need(!args.some(x=>x.offset===8)||!args.some(needsRex),'AH/BH/CH/DH-ը չեն համատեղվում REX նախածանց պահանջող օպերանդի հետ։');
    if(op==='push' && isimm(a)) {
      need(a.val>=-(1n<<31n)&&a.val<(1n<<31n),'PUSH-ի թվային օպերանդը պետք է տեղավորվի signed 32 բիթում։');return;
    }
    need(isreg(a),'Առաջին օպերանդի համար նշիր ռեգիստր։');
    if(op==='push'||op==='pop') {need(a.width===64,'Լաբորատորիայի ստեկն ընդունում է 64-բիթանոց ռեգիստրներ։');return;}
    if(c?.[0]==='set') {need(a.width===8,'SETcc-ի նպատակակետն այստեղ 8-բիթանոց ռեգիստր է։');return;}
    if(!b) return;
    if(['movsx','movzx','movsxd'].includes(op)) {
      need(isreg(b)&&a.width>b.width&&(op==='movsxd'?a.width===64&&b.width===32:b.width<=16),
        'Ընդլայնման համար ընտրիր աջակցվող փոքր աղբյուր և մեծ նպատակակետ։');return;
    }
    if(shifts.has(op)) {
      need(isreg(b)?b.name==='cl':b.val>=0n&&b.val<=255n,'Տեղաշարժի քանակը CL է կամ 0…255 հաստատուն։');return;
    }
    if(c?.[0]==='cmov') need(isreg(b)&&a.width>=16,'CMOVcc-ի այս ձևին պետք են առնվազն 16-բիթանոց ռեգիստրներ։');
    if(op==='xchg') need(isreg(b),'XCHG-ի երկու օպերանդներն այստեղ ռեգիստրներ են։');
    if(op==='imul') {
      need(a.width>=16,'IMUL-ի բազմաօպերանդ ձևն ունի առնվազն 16 բիթ լայնություն։');
      if(k) need(isreg(b)&&isimm(k),'IMUL-ի երեք օպերանդները՝ ռեգիստր, ռեգիստր, հաստատուն։');
    }
    if(isreg(b)) same(a,b);
    for(const x of args.slice(1)) if(isimm(x)){
      if(a.width===64&&op!=='mov') need(x.val>=-(1n<<31n)&&x.val<(1n<<31n),'Այս ձևի հաստատունը կոդավորվում է որպես նշանով 32-բիթանոց թիվ։');
      else need(x.val>=-(1n<<BigInt(a.width-1))&&x.val<=mask(a.width),'Տրված հաստատունը չի տեղավորվում օպերանդի չափում։');
    }
  }
  function stackPush(st,v){
    const p=u(st.regs.rsp-8n,64); st.stack.set(p,u(v,64)); write(st,reg('rsp'),p);
  }
  function stackPop(st){
    const p=st.regs.rsp;
    if(!st.stack.has(p)) fail('RSP-ն չի ցույց տալիս այս ծրագրի ստեկում պահված արժեք։');
    const v=st.stack.get(p); st.stack.delete(p);write(st,reg('rsp'),p+8n);return v;
  }
  function step(st,code) {
    if(st.done||st.error) return;
    if(st.steps>=10000) fail('Կատարվել է 10 000 քայլ։ Ստուգիր ցիկլի ավարտի պայմանը և վերագործարկիր։');
    const {op,args,c,line}=code[st.pc]; const [a,b,k]=args;
    const n=a?.width, x=a&&a.type!=='label'?read(st,a):0n, y=b?read(st,b):0n;
    let next=st.pc+1; st.touched=new Set();
    if(c) {
      const yes=testCC(st,c[1]);
      if(c[0]==='j') {if(yes) next=a.target;}
      else if(c[0]==='set') write(st,a,yes?1n:0n);
      else if(yes) write(st,a,y);
      else if(a.width===32) write(st,a,x); // A 32-bit CMOV zero-extends even when the move is skipped.
    } else switch(op) {
      case 'mov':case 'movzx':write(st,a,y);break;
      case 'movsx':case 'movsxd':write(st,a,s(y,b.width));break;
      case 'xchg':write(st,a,y);write(st,b,x);break;
      case 'add':case 'adc':case 'sub':case 'sbb':case 'cmp': {
        const carry=(op==='adc'||op==='sbb')?BigInt(testCC(st,'b')):0n;
        const val=arith(st,n,x,y,['sub','sbb','cmp'].includes(op),carry);if(op!=='cmp')write(st,a,val);break;
      }
      case 'test':case 'and':case 'or':case 'xor':{
        const val=op==='xor'?x^y:op==='or'?x|y:x&y;
        pzs(st,val,n); st.flags.CF=0;st.flags.OF=0;st.flags.AF=null;if(op!=='test')write(st,a,val);break;
      }
      case 'inc':case 'dec':{
        const cf=st.flags.CF;write(st,a,arith(st,n,x,1n,op==='dec'));st.flags.CF=cf;break;
      }
      case 'neg':write(st,a,arith(st,n,0n,x,true));break;
      case 'not':write(st,a,~x);break;
      case 'shl':case 'sal':case 'shr':case 'sar':{
        const count=Number(y & (n===64?63n:31n));if(!count)break;
        const sh=BigInt(count), left=op==='shl'||op==='sal';
        const val=u(left?x<<sh:op==='sar'?s(x,n)>>sh:x>>sh,n);
        st.flags.CF=count>=n&&op!=='sar'?null:Number((left?x>>BigInt(n-count):s(x,n)>>BigInt(count-1))&1n);
        st.flags.OF=count!==1?null:left?Number(val>>BigInt(n-1))^st.flags.CF:op==='shr'?Number(x>>BigInt(n-1)):0;
        st.flags.AF=null;pzs(st,val,n);write(st,a,val);break;
      }
      case 'mul':case 'imul':{
        const signed=op==='imul', ext=v=>signed?s(v,n):u(v,n);
        const one=args.length===1, factor1=one?read(st,reg(acc[n])):k?y:x, factor2=one?x:k?k.val:y;
        const prod=ext(factor1)*ext(factor2);
        if(one) {
          if(n===8)write(st,reg('ax'),prod);
          else {write(st,reg(acc[n]),prod);write(st,reg(hi[n]),prod>>BigInt(n));}
        } else write(st,a,prod);
        flags.forEach(f=>st.flags[f]=null);st.flags.CF=st.flags.OF=Number(prod!==ext(prod));break;
      }
      case 'div':case 'idiv':{
        if(!x)fail('Բաժանարարը զրո է (#DE)։');
        const bits=n===8?read(st,reg('ax')):(read(st,reg(hi[n]))<<BigInt(n))|read(st,reg(acc[n]));
        const signed=op==='idiv', dividend=signed?s(bits,2*n):bits, divisor=signed?s(x,n):x, q=dividend/divisor;
        if(q!==(signed?s(q,n):u(q,n))) fail('Քանորդը չի տեղավորվում նպատակային ռեգիստրում (#DE)։');
        write(st,reg(acc[n]),q);write(st,reg(hi[n]),dividend%divisor);flags.forEach(f=>st.flags[f]=null);break;
      }
      case 'cbw':case 'cwde':case 'cdqe':case 'cwd':case 'cdq':case 'cqo':{
        const [from,to]=({cbw:['al','ax'],cwde:['ax','eax'],cdqe:['eax','rax'],cwd:['ax','dx'],cdq:['eax','edx'],cqo:['rax','rdx']})[op];
        const src=reg(from), value=s(read(st,src),src.width);
        write(st,reg(to),['cwd','cdq','cqo'].includes(op)?value<0n?-1n:0n:value);break;
      }
      case 'clc':st.flags.CF=0;break;
      case 'stc':st.flags.CF=1;break;
      case 'cmc':st.flags.CF=Number(!testCC(st,'b'));break;
      case 'jmp':next=a.target;break;
      case 'jrcxz':case 'jecxz':if(!read(st,reg(op==='jrcxz'?'rcx':'ecx')))next=a.target;break;
      case 'loop':case 'loope':case 'loopz':case 'loopne':case 'loopnz':{
        const left=u(st.regs.rcx-1n,64);
        const take=left!==0n&&(op==='loop'||testCC(st,op==='loope'||op==='loopz'?'e':'ne'));
        write(st,reg('rcx'),left);if(take)next=a.target;break;
      }
      case 'push':stackPush(st,x);break;
      case 'pop':write(st,a,stackPop(st));break;
      case 'call':stackPush(st,BigInt(next));next=a.target;break;
      case 'ret':{
        if(!st.stack.size && st.regs.rsp===0x1000n) {next=code.length;st.note='RET · վերադարձ կանչողին';break;}
        const target=st.stack.get(st.regs.rsp);
        if(target===undefined||target>BigInt(code.length))fail('Ստեկի գագաթին վերադարձի վավեր հասցե չկա։');
        next=Number(stackPop(st));break;
      }
      case 'syscall':{
        if(st.regs.rax!==60n)fail('Լաբորատորիան մոդելավորում է միայն Linux x86-64 exit(60) համակարգային կանչը։');
        next=code.length;st.note='exit('+Number(st.regs.rdi&255n)+')';break;
      }
    }
    st.last=line;st.pc=next;st.steps++;st.done=next>=code.length;
  }
  const markup = `
  <div class="nl-work">
    <section class="nl-editor-pane" aria-label="Կոդի խմբագրիչ">
      <div class="nl-panehead"><span class="nl-file"><span class="nl-file-icon" aria-hidden="true">⌘</span> main.asm</span><span class="nl-platform">x86-64</span></div>
      <div class="nl-examples"><label>Օրինակ <select class="nl-preset" aria-label="Պատրաստի օրինակ"></select></label></div>
      <div class="nl-codebox">
        <div class="nl-highlight" aria-hidden="true"></div>
        <div class="nl-gutter" aria-hidden="true"><div></div></div>
        <textarea class="nl-editor" maxlength="32000" aria-label="NASM կոդ" spellcheck="false" autocorrect="off" autocapitalize="off" wrap="off"></textarea>
      </div>
      <div class="nl-actions">
        <button class="nl-step" type="button"><span aria-hidden="true">▸│</span> Մեկ քայլ</button>
        <button class="nl-run" type="button"><span aria-hidden="true">▶</span> Կատարել</button>
        <button class="nl-reset" type="button"><span aria-hidden="true">↺</span> Սկզբից</button>
      </div>
    </section>
    <section class="nl-state" aria-label="CPU-ի վիճակ">
      <div class="nl-panehead"><span>Ռեգիստրներ</span><select class="nl-format" aria-label="Թվերի ցուցադրման ձև"><option value="hex">HEX · 16-ական</option><option value="unsigned">DEC · առանց նշանի</option><option value="signed">DEC · նշանով</option></select></div>
      <div class="nl-reglist"></div>
      <button type="button" class="nl-more" aria-expanded="false">Բոլոր 16 ռեգիստրները ↓</button>
      <div class="nl-flaghead">Դրոշներ <span>RFLAGS</span></div>
      <div class="nl-flags"></div>
      <div class="nl-stack" hidden></div>
    </section>
  </div>
  <div class="nl-status" role="status" aria-live="polite"><span class="nl-dot" aria-hidden="true"></span><span class="nl-status-text"></span></div>
  <details class="nl-support"><summary>Լաբորատորիայի հրամաններն ու պայմանները</summary>
    <p>Կատարումը սկսվում է առաջին հրամանից։ Սկզբում բոլոր դիտարկվող դրոշները և ընդհանուր ռեգիստրները զրո են՝ բացի RSP-ից (0x1000)։ Ձախ գծանշումը ցույց է տալիս հաջորդ հրամանը, իսկ ռեգիստրի ընդգծումը՝ վերջին քայլի գրառումը։ Դրոշի հարցականը նշանակում է, որ հրամանից հետո դրա արժեքն անորոշ է։</p>
    <p><b>Տվյալներ և թվաբանություն</b><br><code>MOV MOVZX MOVSX MOVSXD XCHG ADD ADC SUB SBB INC DEC NEG MUL IMUL DIV IDIV CBW CWDE CDQE CWD CDQ CQO</code></p>
    <p><b>Բիթեր և պայմաններ</b><br><code>AND OR XOR NOT SHL SAL SHR SAR CMP TEST CLC STC CMC Jcc SETcc CMOVcc</code>։ <code>cc</code>-ի փոխարեն դիր պայմանի վերջածանցը, օրինակ՝ <code>je</code>, <code>setl</code> կամ <code>cmova</code>։</p>
    <p><b>Անցումներ և ստեկ</b><br><code>JMP JRCXZ JECXZ LOOP LOOPE LOOPZ LOOPNE LOOPNZ PUSH POP CALL RET NOP</code>։ Ստեկի բջիջը 8 բայթ է։ CALL-ի վերադարձի արժեքն այստեղ հրամանի ինդեքս է։ Ծրագիրը կարող է ավարտվել վերջին հրամանով, արտաքին RET-ով կամ Linux x86-64 <code>exit(60)</code>-ով։</p>
    <p>Օպերանդների համար կարող ես օգտագործել ռեգիստրներ, անմիջական թվեր և անցման պիտակներ, ներառյալ NASM-ի տեղային պիտակները։ Օրինակ՝ <code>mov al, 0b1010</code>։ Հիշողության ընդհանուր հասցեավորումը, SIMD հրամանները և այլ համակարգային կանչերը հասանելի են տեղական NASM միջավայրում։ Մեկ փորձը սահմանափակված է 10 000 կատարված հրամանով։</p>
    <p class="nl-keytip"><kbd>F10</kbd> մեկ քայլ · <kbd>Ctrl</kbd> + <kbd>Enter</kbd> կատարել (macOS-ում՝ <kbd>⌘</kbd> + <kbd>Enter</kbd>)</p>
  </details>`;
  function fmt(value, mode) {
    if(mode==='hex')return '0x'+value.toString(16).toUpperCase().padStart(2,'0');
    return (mode==='signed'?s(value,64):value).toString();
  }
  const mounts=new WeakMap();
  let active=null;
  function render(root,preset='sum') {
    if(!root || typeof root.replaceChildren!=='function') return;
    mounts.get(root)?.();
    const shell=document.createElement('div');shell.className='nasm-lab';shell.innerHTML=markup;
    root.replaceChildren(shell);
    const $=cls=>shell.querySelector('.nl-'+cls);
    const edit=$('editor'), gutter=$('gutter').firstElementChild, highlight=$('highlight'), choice=$('preset');
    const sourceNames=Object.entries(presets);
    for (const [key,ex] of sourceNames) choice.add(new Option(ex.title,key));
    choice.add(new Option('Քո կոդը','custom'));
    const fmtPick=$('format'), stepBtn=$('step'), runBtn=$('run'), resetBtn=$('reset'), more=$('more'), status=$('status');
    const disposeCtrl=new AbortController(), signal=disposeCtrl.signal;
    const on=(elem,event,fn)=>elem.addEventListener(event,fn,{signal});
    let program=null, st=state(), faultLine=null, expand=false, changed=false, frame=0, generation=0, running=false;
    const regRows=new Map();
    NAMES.forEach(name=>{
      const el=document.createElement('div');el.className='nl-regrow';el.innerHTML='<span></span><code></code>';
      el.firstElementChild.textContent=name.toUpperCase();$('reglist').append(el);regRows.set(name,el);
    });
    const flagEls=new Map();
    flags.forEach(name=>{
      const el=document.createElement('span');el.className='nl-flag';el.title=flagNames[name];
      el.innerHTML='<b></b><i></i>';el.firstElementChild.textContent=name;$('flags').append(el);flagEls.set(name,el);
    });
    function cancel(){generation++;running=false;if(frame)cancelAnimationFrame(frame);frame=0;}
    function redrawLines() {
      const total=edit.value.split('\n').length;gutter.replaceChildren();
      const frag=document.createDocumentFragment();
      for(let i=0;i<total;i++){const row=document.createElement('div');row.textContent=String(i+1).padStart(2,'0');frag.append(row);}
      gutter.append(frag);
    }
    function lineIndex() {
      if(st.error) return faultLine;
      if(!program) return null;
      return !st.done?program[st.pc]?.line??null:null;
    }
    function align() {
      const idx=lineIndex();
      const height=parseFloat(getComputedStyle(edit).lineHeight), pad=parseFloat(getComputedStyle(edit).paddingTop);
      gutter.style.transform='translateY(-'+edit.scrollTop+'px)';
      let y=idx===null?-10000:pad+idx*height-edit.scrollTop;
      highlight.style.transform='translateY('+y+'px)';highlight.classList.toggle('nl-badline',!!st.error);
      const prev=gutter.querySelector('.nl-current');if(prev)prev.classList.remove('nl-current');
      if(idx!==null)gutter.children[idx]?.classList.add('nl-current');
    }
    function scrollToLine() {
      const idx=lineIndex();if(idx===null)return;
      const height=parseFloat(getComputedStyle(edit).lineHeight), pad=parseFloat(getComputedStyle(edit).paddingTop);
      const y=pad+idx*height;
      if(y<edit.scrollTop+pad||y+height>edit.scrollTop+edit.clientHeight-4)edit.scrollTop=Math.max(0,y-edit.clientHeight/2);
      align();
    }
    function update() {
      const visible=new Set(['rax','rbx','rcx','rdx']);
      if(program)for(const ins of program)for(const a of ins.args)if(a.type==='reg')visible.add(a.base);
      if(program?.some(ins=>['push','pop','call','ret'].includes(ins.op)))visible.add('rsp');
      st.touched.forEach(r=>visible.add(r));
      for(const [name,el] of regRows) {
        el.hidden=!expand&&!visible.has(name);
        el.classList.toggle('nl-written',st.touched.has(name));el.lastElementChild.textContent=fmt(st.regs[name],fmtPick.value);
        el.lastElementChild.title='HEX '+fmt(st.regs[name],'hex')+' · unsigned '+st.regs[name]+' · signed '+s(st.regs[name],64);
      }
      more.setAttribute('aria-expanded',String(expand));more.textContent=expand?'Ցույց տալ կիրառվողները ↑':'Բոլոր 16 ռեգիստրները ↓';
      for(const [name,el] of flagEls){
        const v=st.flags[name];el.lastElementChild.textContent=v===null?'?':String(v);el.dataset.bit=v===null?'u':String(v);
        el.setAttribute('aria-label',name+' · '+(v===null?'անորոշ':v)+' · '+flagNames[name]);
      }
      const stack=$('stack');stack.hidden=!st.stack.size;
      if(st.stack.size){
        const v=st.stack.get(st.regs.rsp);
        stack.textContent='Ստեկի գագաթ • [RSP] = '+(v===undefined?'?':fmt(v,fmtPick.value));
      }
      stepBtn.disabled=runBtn.disabled=running||st.done||!!st.error;
      status.classList.toggle('nl-error',!!st.error);status.classList.toggle('nl-finished',st.done);
      let msg;
      if(st.error) msg=(faultLine!==null?'Տող '+(faultLine+1)+' · ':'')+st.error;
      else if(st.done)msg='Ավարտված · '+st.steps+' քայլ'+(st.note?' · '+st.note:'');
      else if(running)msg='Կատարվում է · '+st.steps+' քայլ';
      else if(program)msg=(st.steps?'Կատարված քայլեր՝ '+st.steps:'Պատրաստ է')+' · Հաջորդը՝ տող '+(program[st.pc].line+1)+' · '+program[st.pc].op.toUpperCase();
      else msg=changed?'Կոդը խմբագրված է · Սկսիր առաջին քայլից։':'Պատրաստ է';
      $('status-text').textContent=msg;align();
    }
    function init(eager=true) {
      cancel();st=state();program=null;faultLine=null;
      if(eager)try{program=compile(edit.value);}catch(e){st.error=e.message;faultLine=e.line??null;}
      update();
    }
    function perform(all) {
      if(st.done||st.error||running)return;
      if(!program){init();if(st.error)return;}
      if(!all){
        try {step(st,program);}catch(e){st.error=e.message;faultLine=program[st.pc]?.line??null;}
        update();scrollToLine();return;
      }
      running=true;update();const token=++generation;
      function slice(){
        if(token!==generation||!shell.isConnected){cancel();return;}
        try {for(let i=0;i<300&&!st.done;i++) step(st,program);}
        catch(e){st.error=e.message;faultLine=program[st.pc]?.line??null;}
        if(st.done||st.error){running=false;frame=0;update();scrollToLine();}
        else {update();frame=requestAnimationFrame(slice);}
      }
      slice();
    }
    function load(value) {
      changed=false;
      if(typeof value==='object' && value && typeof value.source==='string'){edit.value=value.source;choice.value='custom';}
      else if(typeof value==='string'&&Object.hasOwn(presets,value)){edit.value=presets[value].source;choice.value=value;}
      else if(typeof value==='string'){edit.value=value;choice.value='custom';}
      else{edit.value=presets.sum.source;choice.value='sum';}
      edit.scrollTop=0;edit.scrollLeft=0;redrawLines();init();
    }
    on(edit,'input',()=>{changed=true;choice.value='custom';redrawLines();init(false);});
    on(edit,'scroll',align);
    on(choice,'change',()=>{if(choice.value==='custom'){edit.focus();return;}load(choice.value);});
    on(stepBtn,'click',()=>perform(false));on(runBtn,'click',()=>perform(true));
    on(resetBtn,'click',()=>{init();scrollToLine();});
    on(fmtPick,'change',update);on(more,'click',()=>{expand=!expand;update();});
    on(shell,'keydown',e=>{
      if(e.key==='F10'||(e.key==='Enter'&&(e.ctrlKey||e.metaKey))){e.preventDefault();perform(e.key==='Enter');}
    });
    const cleanup=()=>{cancel();disposeCtrl.abort();mounts.delete(root);if(active===cleanup)active=null;};
    mounts.set(root,cleanup);active=cleanup;
    load(preset);
    return {dispose:cleanup,load};
  }
  window.CampusLab={render,dispose:root=>root?mounts.get(root)?.():active?.()};
})();
