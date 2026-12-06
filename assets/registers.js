(function () {
  'use strict';

  const families = [
    ['RAX', 'EAX', 'AX', 'AL', 'AH', 'Ամբողջաթիվ արդյունք', 'System V ABI-ով ֆունկցիան սովորաբար RAX-ով է վերադարձնում ամբողջ թիվը կամ հասցեն։ 64-բիթանոց DIV-ը քանորդը գրում է RAX-ում։'],
    ['RBX', 'EBX', 'BX', 'BL', 'BH', 'Պահպանվող ռեգիստր', 'Եթե ֆունկցիան փոխում է RBX-ը, կանչողին վերադառնալուց առաջ վերականգնում է սկզբնական արժեքը։'],
    ['RCX', 'ECX', 'CX', 'CL', 'CH', 'Հաշվիչ', '64-բիթանոց հասցեավորմամբ REP-ն օգտագործում է RCX-ը որպես հաշվիչ։ SHL EAX, CL հրամանում CL-ն է որոշում տեղաշարժի չափը։'],
    ['RDX', 'EDX', 'DX', 'DL', 'DH', 'Բաժանում և բազմապատկում', 'DIV RCX հրամանը կարդում է RDX:RAX բաժանելին և մնացորդը գրում RDX-ում։ System V ֆունկցիան այստեղ ստանում է երրորդ ամբողջաթիվ արգումենտը։'],
    ['RSI', 'ESI', 'SI', 'SIL', '', 'Աղբյուրի ցուցիչ', '64-բիթանոց հասցեավորմամբ MOVSB-ն աղբյուրի բայթը կարդում է [RSI]-ից։ System V ֆունկցիան այստեղ ստանում է երկրորդ ամբողջաթիվ արգումենտը։'],
    ['RDI', 'EDI', 'DI', 'DIL', '', 'Նպատակակետի ցուցիչ', '64-բիթանոց հասցեավորմամբ MOVSB-ը բայթ է գրում [RDI]-ում։ System V ֆունկցիան այստեղ ստանում է առաջին ամբողջաթիվ արգումենտը։'],
    ['RBP', 'EBP', 'BP', 'BPL', '', 'Stack frame-ի հենակետ', 'Ֆունկցիան կարող է RBP-ն ընտրել որպես իր stack frame-ի հենակետ։ System V ֆունկցիան վերականգնում է RBP-ն, եթե փոխել է արժեքը։'],
    ['RSP', 'ESP', 'SP', 'SPL', '', 'Stack-ի գագաթ', 'PUSH, POP, CALL և RET հրամաններն օգտվում են RSP-ից։ Գործարկվող ծրագրում դրա փոփոխությունը փոխում է stack-ի հասցեն։'],
    ['R8', 'R8D', 'R8W', 'R8B', '', 'Հինգերորդ արգումենտ', 'System V ֆունկցիան այստեղ ստանում է հինգերորդ ամբողջաթիվ արգումենտը։ Կանչվող ֆունկցիան կարող է օգտագործել այն իր հաշվարկում։'],
    ['R9', 'R9D', 'R9W', 'R9B', '', 'Վեցերորդ արգումենտ', 'System V ֆունկցիան այստեղ ստանում է վեցերորդ ամբողջաթիվ արգումենտը։ Կանչվող ֆունկցիան կարող է փոխել R9-ը։'],
    ['R10', 'R10D', 'R10W', 'R10B', '', 'Ժամանակավոր արժեք', 'Linux x86-64 SYSCALL-ի չորրորդ արգումենտը դրվում է R10-ում։ Սովորական System V ֆունկցիայի չորրորդ ամբողջաթիվ արգումենտը փոխանցվում է RCX-ով։'],
    ['R11', 'R11D', 'R11W', 'R11B', '', 'Ժամանակավոր արժեք', 'SYSCALL-ը R11-ն օգտագործում է RFLAGS-ի նախնական արժեքի համար։ Այդ հրամանից հետո նախկին R11-ի արժեքը կորում է։'],
    ...[12, 13, 14, 15].map(n => ['R' + n, 'R' + n + 'D', 'R' + n + 'W', 'R' + n + 'B', '', 'Պահպանվող ռեգիստր', 'Եթե System V ֆունկցիան փոխում է R' + n + '-ը, վերադարձից առաջ վերականգնում է այն։ Հարմար է մեկ այլ ֆունկցիայի կանչից հետո պետք եկող արժեքի համար։'])
  ];

  const parts = [
    {width: 64, shift: 0},
    {width: 32, shift: 0},
    {width: 16, shift: 0},
    {width: 8, shift: 0},
    {width: 8, shift: 8}
  ];
  const initial = 0x1122334455667788n;
  const state = {
    family: 0,
    part: 3,
    values: families.map((_, index) => index === 0 ? initial : 0n)
  };
  const maxValue = width => (1n << BigInt(width)) - 1n;
  const hex = (value, width) => value.toString(16).toUpperCase().padStart(width / 4, '0');

  function readPart(value, part) {
    return (value >> BigInt(part.shift)) & maxValue(part.width);
  }

  function changePart(value, part, next) {
    if (part.width >= 32) return next;
    const shift = BigInt(part.shift);
    return (value & ~(maxValue(part.width) << shift)) | (next << shift);
  }

  function parseHex(input, width) {
    let value = input.trim();
    if (value.startsWith('0x') || value.startsWith('0X')) value = value.slice(2);
    else if (/h$/i.test(value)) value = value.slice(0, -1);
    if (!/^[a-f\d]+(?:_[a-f\d]+)*$/i.test(value)) throw Error('Մուտքագրիր 16-ական թիվ՝ 0–9 և A–F նշաններով։ Օրինակ՝ 0x2A։');
    const n = BigInt('0x' + value.replace(/_/g, ''));
    if (n > maxValue(width)) throw Error('Արժեքը չի տեղավորվում ' + width + ' բիթում։ Առավելագույնը 0x' + hex(maxValue(width), width) + ' է։');
    return n;
  }

  function render(root) {
    root.innerHTML = `
      <article class="rg-atlas" aria-labelledby="rg-heading">
        <header class="rg-title">
          <h1 id="rg-heading">Ռեգիստրներ</h1>
          <p>Ընտրիր x86-64 ռեգիստր, փոխիր նրա մի մասը և հետևիր՝ որ բայթերն են փոխվում։</p>
        </header>
        <section class="rg-panel" aria-labelledby="rg-family-title">
          <h2 id="rg-family-title">Ընդհանուր նշանակության ռեգիստրներ</h2>
          <div class="rg-picker" role="group" aria-label="Ընտրիր ռեգիստր"></div>
        </section>
        <section class="rg-panel rg-detail" aria-labelledby="rg-name">
          <div class="rg-reg-title"><h2 id="rg-name"></h2><span class="rg-role"></span></div>
          <p class="rg-purpose"></p>
          <h3>Բայթերի դասավորություն</h3>
          <div class="rg-bytegrid" aria-label="64 բիթ՝ ավագ բայթից դեպի կրտսեր բայթ"></div>
          <div class="rg-aliases" role="group" aria-label="Ընտրիր ռեգիստրի հասանելի մասը"></div>
          <div class="rg-results">
            <div><span>16-ական</span><output class="rg-hex"></output></div>
            <div><span>10-ական · unsigned</span><output class="rg-unsigned"></output></div>
            <div><span>10-ական · signed</span><output class="rg-signed"></output></div>
          </div>
          <form class="rg-edit" novalidate>
            <label for="rg-input">Նոր արժեք <span>· 16-ական</span></label>
            <div class="rg-edit-line">
              <span class="rg-mov"></span>
              <input id="rg-input" name="value" type="text" spellcheck="false" autocomplete="off" autocapitalize="characters" aria-describedby="rg-help rg-message" maxlength="96" required>
              <button class="rg-write" type="submit">Գրել</button>
            </div>
            <p id="rg-help" class="rg-rule"></p>
            <p id="rg-message" class="rg-message" role="status" aria-live="polite"></p>
          </form>
        </section>
        <section class="rg-facts" aria-labelledby="rg-other-title">
          <h2 id="rg-other-title">Ռեժիմներ և հատուկ ռեգիստրներ</h2>
          <details><summary>Ո՞ր անուններն են հասանելի 16, 32 և 64 բիթերում</summary>
            <p><b>BITS 16.</b> Առաջնային անուններն են AX, BX, CX, DX, SI, DI, BP, SP։ 386-ից սկսած՝ 16-բիթանոց կոդում կարելի է օգտագործել նաև EAX և մյուս 32-բիթանոց ձևերը։</p>
            <p><b>BITS 32.</b> Հասանելի են առաջին ութ ընտանիքների 32- և 16-բիթանոց մասերը, ինչպես նաև AL/AH, BL/BH, CL/CH, DL/DH։</p>
            <p><b>BITS 64.</b> Հասանելի են վերևի բոլոր 16 ընտանիքները և SIL, DIL, BPL, SPL անունները։ AH, BH, CH, DH հնարավոր չէ համադրել նույն հրամանում REX նախածանց պահանջող ռեգիստրի հետ։ Օրինակ՝ <code>mov al, r8b</code> հավաքվում է, իսկ <code>mov ah, r8b</code>՝ սխալ է։ Intel APX ընդլայնումն ավելացնում է R16–R31 ընտանիքները։</p>
          </details>
          <details><summary>RIP և RFLAGS · անցումներ և համեմատություններ</summary>
            <p><b>RIP</b>-ը ծրագրի կատարման դիրքի ցուցիչն է։ <code>lea rax, [rel data_item]</code> հրամանով հասցեն հաշվվում է հաջորդ հրամանի RIP-ի նկատմամբ։</p>
            <p><code>cmp eax, ebx</code> հրամանը դրոշները կարգավորում է EAX − EBX հաշվարկի հիման վրա։ <b>ZF</b>-ը 1 է հավասարության դեպքում, <b>CF</b>-ը ցույց է տալիս unsigned պարտքը, <b>OF</b>-ը՝ signed overflow-ը, <b>SF</b>-ը՝ արդյունքի նշանի բիթը։ Համեմատությունից հետո <code>jb</code>-ն օգտագործիր unsigned «փոքր»-ի համար, <code>jl</code>-ը՝ signed «փոքր»-ի համար։</p>
          </details>
          <details><summary>XMM, YMM և ZMM · լողացող կետ և վեկտորներ</summary>
            <p>Նույն համարով XMM-ը կազմում է YMM-ի ստորին 128 բիթը, իսկ YMM-ը՝ ZMM-ի ստորին 256 բիթը։ XMM-ը տեղավորում է 4 հատ 32-բիթանոց float։ <code>addps xmm0, xmm1</code>-ը զույգ առ զույգ գումարում է չորս արժեք։ <code>addsd xmm0, xmm1</code>-ը գումարում է մեկ զույգ double։</p>
            <p>YMM-ն օգտագործելու համար անհրաժեշտ է AVX աջակցություն։ ZMM-ին և K0–K7 դիմակներին կհանդիպես AVX-512 հրամաններում։ Կոնկրետ ձևերը կախված են CPU-ի ընդլայնումներից և ՕՀ-ի միացրած վեկտորային վիճակից։</p>
          </details>
          <details><summary>Համակարգային և մասնագիտացված խմբեր</summary>
            <p><b>ST0–ST7</b>՝ x87-ի 80-բիթանոց stack, <b>MM0–MM7</b>՝ դրա հետ ռեգիստրային տարածքը կիսող MMX արժեքներ, <b>MXCSR</b>՝ SIMD լողացող կետի կարգավորումներ և վիճակ։ <b>TMM0–TMM7</b>-ն Intel AMX-ի մատրիցային բլոկներն են։</p>
            <p><b>FS/GS</b> սեգմենտների հիմքերը գործածվում են նաև 64-բիթանոց հասցեավորման մեջ։ <b>CR0, CR2, CR3, CR4, CR8</b>-ը կառավարում կամ նկարագրում են պրոցեսորի համակարգային վիճակը։ Դրանց անմիջական ընթերցումն ու գրառումը արտոնյալ գործողություններ են։ <b>DR0–DR3, DR6, DR7</b> խմբում են սարքային breakpoint-ների հասցեները և կարգավորումները։</p>
          </details>
        </section>
      </article>`;
    const byClass = name => root.querySelector('.rg-' + name);
    const picker = byClass('picker');
    picker.innerHTML = families.map((r, i) =>
      '<button type="button" data-family="' + i + '" aria-pressed="false">' + r[0] + '</button>').join('');
    const aliases = byClass('aliases');
    const input = root.querySelector('#rg-input');
    const message = byClass('message');

    function indicate(text, isError) {
      input.setAttribute('aria-invalid', String(isError));
      message.textContent = text;
      message.classList.toggle('rg-error', isError);
    }

    function refreshValue(previous) {
      const f = families[state.family];
      const part = parts[state.part];
      const value = state.values[state.family];
      const slice = readPart(value, part);
      const bytes = [];
      for (let index = 7; index >= 0; index--) {
        const low = index * 8;
        const byte = (value >> BigInt(low)) & 255n;
        const selected = low >= part.shift && low < part.shift + part.width;
        const changed = previous !== undefined && ((previous >> BigInt(low)) & 255n) !== byte;
        const label = 'Բիթեր ' + (low + 7) + '–' + low + ', արժեք ' + hex(byte, 8);
        bytes.push('<div class="rg-byte' + (selected ? ' rg-selected' : '') + (changed ? ' rg-changed' : '') + '" aria-label="' + label + '"><small>' + (low + 7) + '–' + low + '</small><b>' + hex(byte, 8) + '</b></div>');
      }
      byClass('bytegrid').innerHTML = bytes.join('');
      byClass('hex').textContent = '0x' + hex(slice, part.width);
      byClass('unsigned').textContent = slice.toString();
      byClass('signed').textContent = BigInt.asIntN(part.width, slice).toString();
      byClass('mov').textContent = 'mov ' + f[state.part].toLowerCase() + ',';
      byClass('rule').textContent = part.width === 64 ? '64-բիթանոց գրառումը փոխարինում է բոլոր ութ բայթերը։'
        : part.width === 32 ? '32-բիթանոց գրառումը վերին 32 բիթը զրոյացնում է։ Սա 64-բիթանոց ռեժիմի կանոն է։'
        : 'Գրառումը փոխում է միայն ' + (part.shift + part.width - 1) + '–' + part.shift + ' բիթերը։ Մյուս բիթերը պահպանում են իրենց արժեքը։';
    }

    function selectPart(index, resetInput) {
      state.part = index;
      Array.from(aliases.children).forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset.part) === index)));
      if (resetInput) input.value = '';
      input.placeholder = index === 0 ? '0x1122334455667788' : index === 1 ? '0x12345678' : index === 2 ? '0xABCD' : '0xAA';
      indicate('', false);
      refreshValue();
    }

    function selectFamily(index) {
      state.family = index;
      const f = families[index];
      Array.from(picker.children).forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset.family) === index)));
      root.querySelector('#rg-name').textContent = f[0];
      byClass('role').textContent = f[5];
      byClass('purpose').textContent = f[6];
      aliases.innerHTML = parts.map((part, i) => {
        if (!f[i]) return '';
        const high = i === 4 ? ' · ավագ' : '';
        return '<button type="button" data-part="' + i + '" aria-pressed="false"><b>' + f[i] + '</b><small>' + part.width + ' բիթ' + high + '</small></button>';
      }).join('');
      selectPart(f[state.part] ? state.part : 3, true);
    }
    picker.addEventListener('click', ev => {
      const btn = ev.target.closest('button[data-family]');
      if (btn) selectFamily(Number(btn.dataset.family));
    });
    aliases.addEventListener('click', ev => {
      const btn = ev.target.closest('button[data-part]');
      if (btn) selectPart(Number(btn.dataset.part), true);
    });
    input.addEventListener('input', () => indicate('', false));
    byClass('edit').addEventListener('submit', ev => {
      ev.preventDefault();
      const p = parts[state.part];
      let next;
      try { next = parseHex(input.value, p.width); }
      catch (error) { indicate(error.message, true); input.focus(); return; }
      const previous = state.values[state.family];
      const value = changePart(previous, p, next);
      state.values[state.family] = value;
      refreshValue(previous);
      const family = families[state.family];
      indicate(family[0] + ' = 0x' + hex(value, 64), false);
    });
    selectFamily(state.family);
  }

  window.CampusRegisters = {render};
})();
