(() => {
  'use strict';

  const aliases = new Map();
  function register(alias, base, width, offset = 0) {
    aliases.set(alias, {type:'reg', name:alias, base, width, offset});
  }
  for (const letter of ['a','b','c','d']) {
    const base='r'+letter+'x';
    register(base,base,64);
    register('e'+letter+'x',base,32);
    register(letter+'x',base,16);
    register(letter+'l',base,8);
    register(letter+'h',base,8,8);
  }
  for (const short of ['si','di','bp','sp']) {
    const base='r'+short;
    register(base,base,64);
    register('e'+short,base,32);
    register(short,base,16);
    register(short+'l',base,8);
  }
  for (let i=8;i<=15;i++) {
    const base='r'+i;
    register(base,base,64);
    register(base+'d',base,32);
    register(base+'w',base,16);
    register(base+'b',base,8);
  }
  const allFlags = ['CF','ZF','SF','OF','PF','AF'];
  const conditionFlags = {
    o:['OF'],no:['OF'],b:['CF'],ae:['CF'],e:['ZF'],ne:['ZF'],
    be:['CF','ZF'],a:['CF','ZF'],s:['SF'],ns:['SF'],p:['PF'],np:['PF'],
    l:['SF','OF'],ge:['SF','OF'],le:['ZF','SF','OF'],g:['ZF','SF','OF']
  };
  const accumulators = {8:'al',16:'ax',32:'eax',64:'rax'};
  const highHalves = {8:'ah',16:'dx',32:'edx',64:'rdx'};
  const extensions = {
    cbw:['al','ax'],cwde:['ax','eax'],cdqe:['eax','rax'],
    cwd:['ax','dx'],cdq:['eax','edx'],cqo:['rax','rdx']
  };

  function snapshot(st) {
    if (st.traceSnapshot) return st;
    const sp=st.regs.rsp, pushAddress=BigInt.asUintN(64,sp-8n);
    return {
      traceSnapshot:true, regs:{...st.regs}, flags:{...st.flags},
      pc:st.pc, steps:st.steps, done:st.done, error:st.error, note:st.note,
      lastSyscall:st.lastSyscall ?? null,
      stackSize:st.stack.size, stackHead:st.stack.get(sp),
      stackPushSlot:st.stack.get(pushAddress)
    };
  }
  function aliasData(a) {
    if (typeof a==='string') return aliases.get(a);
    return a?.type==='reg' ? a : undefined;
  }
  function value(st,a) {
    if (a?.type==='imm') return a.val;
    const r=aliasData(a);
    return BigInt.asUintN(r.width,st.regs[r.base] >> BigInt(r.offset));
  }
  function conditionIsTrue(flags,code) {
    const {OF,CF,ZF,SF,PF}=flags;
    switch(code) {
      case 'o': return !!OF; case 'no': return !OF;
      case 'b': return !!CF; case 'ae': return !CF;
      case 'e': return !!ZF; case 'ne': return !ZF;
      case 'be': return !!CF || !!ZF; case 'a': return !CF && !ZF;
      case 's': return !!SF; case 'ns': return !SF;
      case 'p': return !!PF; case 'np': return !PF;
      case 'l': return SF!==OF; case 'ge': return SF===OF;
      case 'le': return !!ZF || SF!==OF; case 'g': return !ZF && SF===OF;
    }
  }

  // The lab's pc and call return slots are instruction indices, never machine RIPs.
  // Entries describe architectural operands in this model, including same-value writes.
  function describe(ins,previous,current) {
    if (!ins || !previous || !current || current.error || previous.error ||
        previous.done || current.steps!==previous.steps+1) return null;
    const before=snapshot(previous), after=snapshot(current);
    const {op,args,c}=ins, [a,b,k]=args;
    const t={
      op,text:ins.source, line:ins.line+1, reads:[],writes:[],flagReads:[],flagWrites:[],
      stackReads:[],stackWrites:[],implicitReads:[],implicitWrites:[],condition:null,branch:null,
      pcBefore:before.pc,pcAfter:after.pc,note:''
    };
    function effect(list,arg,implicit,extra) {
      const r=aliasData(arg);
      if (!r || list.some(e=>e.alias===r.name && e.implicit===implicit)) return;
      const e={
        alias:r.name,base:r.base,width:r.width,offset:r.offset,implicit,
        before:value(before,r.name),after:value(after,r.name),
        baseBefore:before.regs[r.base],baseAfter:after.regs[r.base],...extra
      };
      list.push(e);
      if (implicit) (list===t.reads?t.implicitReads:t.implicitWrites).push(e);
      return e;
    }
    const read=(r,implicit=false)=>effect(t.reads,r,implicit);
    function write(arg,implicit=false,mode='value') {
      const r=aliasData(arg);
      if (!r) return;
      const ranges=[];
      if (mode!=='upper-only') ranges.push({offset:r.offset,width:r.width,kind:'value'});
      if (r.width===32) ranges.push({offset:32,width:32,kind:'zero'});
      return effect(t.writes,r,implicit,{ranges,upperOnly:mode==='upper-only',zeroUpper:r.width===32});
    }
    function flags(list,names) {
      for (const name of names) {
        list.push({
          alias:name,base:'rflags',implicit:true,before:before.flags[name],after:after.flags[name],
          undefinedAfter:after.flags[name]===null
        });
      }
    }
    const rf=(...names)=>flags(t.flagReads,names);
    const wf=(...names)=>flags(t.flagWrites,names);
    function flow(kind,taken,target) {
      t.branch={kind,taken,target,from:before.pc,to:after.pc};
    }
    function pushSlot() {
      read('rsp',true); write('rsp',true);
      const address=BigInt.asUintN(64,before.regs.rsp-8n);
      t.stackWrites.push({
        address, width:64, implicit:true,before:before.stackPushSlot??null,
        after:after.stackHead??null, value:after.stackHead??null
      });
    }
    function popSlot() {
      read('rsp',true);
      const inc=write('rsp',true);
      // POP RSP first advances RSP, then overwrites it with the popped data.
      if (op==='pop' && a.base==='rsp') {
        const advanced=BigInt.asUintN(64,before.regs.rsp+8n);
        inc.after=advanced;inc.baseAfter=advanced;inc.intermediate=true;
      }
      const address=before.regs.rsp;
      t.stackReads.push({
        address,width:64,implicit:true,before:before.stackHead??null,
        after:null,value:before.stackHead??null,released:true
      });
    }
    if (c) {
      const [family,code]=c;
      const taken=conditionIsTrue(before.flags,code);
      rf(...conditionFlags[code]);
      t.condition={family,code,result:taken};
      if (family==='j') flow('conditional',taken,a.target);
      if (family==='set') write(a);
      if (family==='cmov') {
        // CMOV obtains the source operand, then tests the condition for transfer.
        read(b);
        if (taken) write(a);
        else if (a.width===32) {
          write(a,false,'upper-only');
          t.note='Պայմանը կեղծ է․ նպատակակետի ստորին 32 բիթը պահպանվում է, վերին 32-ը զրոյանում է։';
        } else {
          t.note='Պայմանը կեղծ է․ աղբյուրը չի տեղափոխվում նպատակակետ։';
        }
      }
      return t;
    }
    switch(op) {
      case 'mov': case 'movsx': case 'movzx': case 'movsxd':
        read(b);write(a);break;
      case 'lea':
        write(a);
        if (b?.type==='address') {
          t.address={expression:b.name,value:b.val};
          t.note='Հաշվարկված հասցեն՝ 0x'+b.val.toString(16).toUpperCase()+'։ Հիշողության բայթերը չեն կարդացվել։';
        }
        break;
      case 'xchg':
        read(a);read(b);write(a);write(b);break;
      case 'adc':case 'sbb':
        rf('CF');
        // fall through
      case 'add':case 'sub':case 'and':case 'or':case 'xor':
        read(a);read(b);write(a);wf(...allFlags);break;
      case 'cmp':case 'test':
        read(a);read(b);wf(...allFlags);break;
      case 'inc':case 'dec':
        read(a);write(a);wf('OF','SF','ZF','AF','PF');break;
      case 'neg':
        read(a);write(a);wf(...allFlags);break;
      case 'not':
        read(a);write(a);break;
      case 'shl':case 'sal':case 'shr':case 'sar': {
        read(a);read(b);
        const count=value(before,b)&(a.width===64?63n:31n);
        if (count!==0n) {write(a);wf(...allFlags);}
        else if (a.width===32) {
          write(a,false,'upper-only');
          t.note='Արդյունավետ տեղաշարժը 0 է․ ստորին 32 բիթն ու դրոշները պահպանվում են, վերին 32 բիթը զրոյանում է։';
        }
        break;
      }
      case 'mul':case 'imul':
        if (args.length===1) {
          read(a);read(accumulators[a.width],true);
          if (a.width===8) write('ax',true);
          else {write(accumulators[a.width],true);write(highHalves[a.width],true);}
        } else {
          if (args.length===2) read(a);
          read(b);read(k);write(a);
        }
        wf(...allFlags);break;
      case 'div':case 'idiv':
        read(a);
        if (a.width===8) read('ax',true);
        else {read(highHalves[a.width],true);read(accumulators[a.width],true);}
        write(accumulators[a.width],true);write(highHalves[a.width],true);
        wf(...allFlags);break;
      case 'cbw':case 'cwde':case 'cdqe':case 'cwd':case 'cdq':case 'cqo': {
        const [s,d]=extensions[op];read(s,true);write(d,true);break;
      }
      case 'clc':case 'stc': wf('CF');break;
      case 'cmc': rf('CF');wf('CF');break;
      case 'jmp':flow('jump',true,a.target);break;
      case 'jrcxz':case 'jecxz': {
        const source=op==='jrcxz'?'rcx':'ecx';
        read(source,true);flow('conditional',value(before,source)===0n,a.target);break;
      }
      case 'loop':case 'loope':case 'loopz':case 'loopne':case 'loopnz': {
        read('rcx',true);write('rcx',true);
        if (op!=='loop') rf('ZF');
        const wanted=op==='loope'||op==='loopz';
        const taken=after.regs.rcx!==0n && (op==='loop'||!!before.flags.ZF===wanted);
        flow('conditional',taken,a.target);break;
      }
      case 'push': read(a);pushSlot();break;
      case 'pop': popSlot();write(a);break;
      case 'call': pushSlot();flow('call',true,a.target);break;
      case 'ret':
        if (before.stackSize===0 && before.regs.rsp===0x1000n) {
          flow('return-external',true,null);
          t.note='Լաբորատորիայի ավարտի RET․ մոդելավորված stack-ում վերադարձի բջիջ չկա։';
        } else {popSlot();flow('return',true,after.pc);}
        break;
      case 'syscall': {
        read('rax',true);read('rdi',true);
        if (before.regs.rax===60n) {
          flow('exit',true,null);
          const status=Number(before.regs.rdi&255n);
          t.syscall={number:60,exitCode:status};
          t.note='Linux exit(60) · ավարտի կոդը '+status+' է։ Կանչը չի վերադառնում։';
        } else if (before.regs.rax===1n && after.lastSyscall?.number===1) {
          const call=after.lastSyscall;
          read('rsi',true);read('rdx',true);
          write('rax',true);write('rcx',true);write('r11',true);
          rf(...allFlags);
          t.syscall={number:1,fd:call.fd,address:call.address,count:call.count,result:call.result};
          if (call.result>0n) t.dataRead={address:call.address,length:call.result};
          const count=call.result<0n ? 'վերադարձրել է '+call.result+' սխալի արժեքը' : 'գրել է '+call.result+' բայթ';
          t.note='write(fd='+call.fd+') · '+count+'։ RCX-ում հաջորդ հրամանի մոդելային ինդեքսն է, R11-ում՝ մոդելավորված RFLAGS-ը։';
        }
        break;
      }
      case 'nop': break;
    }
    return t;
  }
  window.CampusTrace=Object.freeze({snapshot,describe,effects:describe});
})();
