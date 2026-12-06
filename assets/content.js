window.CAMPUS_DATA = {
  "dependentExamples": [
    "# NixOS\nnix-shell -p nasm binutils gcc gdb\n\n# Ubuntu\nsudo apt update\nsudo apt install nasm binutils gcc gdb",
    "#include \u003cstdio.h>\nextern long twice(long x);\n\nint main(void) {\n    printf(\"%ld\\n\", twice(21));\n    return 0;\n}",
    "#include \u003cstdio.h>\nunsigned ext_count = 42;\nunsigned read_external(void);\n\nint main(void) {\n    printf(\"%u\\n\", read_external());\n    ext_count = 7;\n    printf(\"%u\\n\", read_external());\n    return 0;\n}",
    "#include \u003cstdio.h>\nunsigned sum_mac(unsigned a, unsigned b);\nint main(void) {\n    printf(\"%u\\n\", sum_mac(12, 30));\n    return 0;\n}",
    "#include \u003cstdio.h>\nunsigned sum_win(unsigned a, unsigned b);\nint main(void) {\n    printf(\"%u\\n\", sum_win(20, 22));\n    return 0;\n}\n\n// x64 Developer Command Prompt\n// nasm -f win64 sum_win.asm -o sum_win.obj\n// cl /nologo main_win.c sum_win.obj /Fe:demo.exe\n// demo.exe",
    "; ֆունկցիայի ներսում դեռ ոչինչ չենք դրել stack-ում\nsub rsp, 8\ncall fourth\nadd rsp, 8",
    "bits 32\nsection .text\nglobal _start\nextern sum32\n\n_start:\n    and esp, -16\n    sub esp, 8          ; 8 բայթի արգումենտների համար հավասարեցում\n    push dword 22       ; b\n    push dword 20       ; a\n    call sum32\n    add esp, 16         ; արգումենտները և 8 բայթ լրացումը\n    mov ebx, eax        ; exit status\n    mov eax, 1          ; Linux i386 SYS_exit\n    int 0x80",
    "bits 64\ndefault rel\nsection .bss\nalignb 8\ncounter: resq 1\n\nsection .text\nglobal next_ticket\nnext_ticket:\n    mov eax, 1\n    lock xadd qword [counter], rax\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\ndefault rel\nsection .text\nglobal read_external:function\nextern ext_count\n\nread_external:\n    mov rax, [rel ext_count wrt ..got]\n    mov eax, [rax]\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal add32\n\nadd32:\nmov eax, edi       ; a\nadd eax, esi       ; a + b\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal add4f\n\nadd4f:\nmovups xmm0, [rdi]\nmovups xmm1, [rsi]\naddps xmm0, xmm1\nmovups [rdx], xmm0\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal add_x87\n\nadd_x87:\n    fld qword [rdi]     ; ST0 = *a\n    fadd qword [rsi]    ; ST0 = *a + *b\n    fstp qword [rdx]    ; *out = (double)ST0, ապա pop\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal apply_two\n\napply_two:\npush rbx\npush r12\npush r13\nmov r12, rdx       ; f\nmov r13, rsi       ; y\ncall r12           ; RDI արդեն x է\nmov rbx, rax       ; f(x)\nmov rdi, r13\ncall r12           ; f(y)\nadd rax, rbx\npop r13\npop r12\npop rbx\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal copy_overlap\n\ncopy_overlap:\n    mov rax, rdi       ; վերադարձվող dst\n    mov rcx, rdx       ; REP-ի հաշվիչը\n    test rcx, rcx\n    jz .done\n    cmp rdi, rsi\n    jbe .forward\n    lea rdi, [rdi + rcx - 1]\n    lea rsi, [rsi + rcx - 1]\n    std                ; RSI/RDI՝ դեպի փոքր հասցեներ\n    rep movsb\n    cld                ; ABI-ն պահանջում է DF = 0\n    ret\n.forward:\n    rep movsb\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal cstr_len\n\ncstr_len:\n    xor eax, eax\n.loop:\n    cmp byte [rdi + rax], 0\n    je .done\n    inc rax\n    jmp .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal element_u32\n\nelement_u32:\nmov eax, [rdi + rsi*4]\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal first_index\n\nfirst_index:\n    xor eax, eax       ; lo = 0, hi = RSI\n.loop:\n    cmp rax, rsi\n    jae .done\n    mov rcx, rsi\n    sub rcx, rax\n    shr rcx, 1\n    add rcx, rax       ; mid = lo + (hi - lo) / 2\n    cmp dword [rdi + rcx*4], edx\n    jl .right          ; a[mid] և x նշանով են\n    mov rsi, rcx\n    jmp .loop\n.right:\n    lea rax, [rcx + 1]\n    jmp .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal larger_i64\n\nlarger_i64:\nmov rax, rdi       ; արդյունքն առայժմ a է\ncmp rdi, rsi\ncmovl rax, rsi     ; եթե a \u003c b (signed), ընտրիր b\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal lerp64\n\nlerp64:\nsubsd xmm1, xmm0   ; b - a\nmulsd xmm1, xmm2   ; (b - a) * t\naddsd xmm0, xmm1   ; արդյունքը վերադարձվում է XMM0-ի ստորին մասում\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal ones64\n\nones64:\n    xor eax, eax\n    test rdi, rdi\n    jz .done\n.loop:\n    lea rdx, [rdi - 1]\n    inc eax\n    and rdi, rdx\n    jnz .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal quot_rem\n\nquot_rem:\nmov rcx, rdx       ; պահիր r հասցեն\nmov rax, rdi       ; բաժանելիի ստորին կես\nxor edx, edx       ; բաժանելիի վերին կես = 0\ndiv rsi            ; RAX = քանորդ, RDX = մնացորդ\nmov [rcx], rdx\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal raw_write\n\nraw_write:\nmov eax, 1         ; x86-64 Linux համակարգում SYS_write = 1\nsyscall            ; RDI = fd, RSI = p, RDX = n\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "bits 64\nsection .text\nglobal sum_u32\n\nsum_u32:\n    xor eax, eax       ; total = 0\n    test rsi, rsi\n    jz .done\n.loop:\n    mov edx, [rdi]     ; RDX-ը ստանում է uint32_t-ի արժեքը\n    add rax, rdx\n    add rdi, 4\n    dec rsi\n    jnz .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "extern twice\nglobal triple\nsection .text\ntriple:\n    push rbx\n    mov rbx, rdi\n    call twice\n    add rax, rbx\n    pop rbx\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "gdb ./hello\nset disassembly-flavor intel\nbreak _start\nrun\ndisassemble /r _start\ndisplay/i $pc",
    "global twice\nsection .text\ntwice:\n    lea rax, [rdi + rdi]\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
    "nasm -f bin widths.asm -o widths.bin\nod -An -tx1 -v widths.bin\n# 67 66 8b 06  | 8b 06 | 67 8b 06 | 8b 06 | 48 8b 06",
    "nasm -f elf32 sum32.asm -o sum32.o\nnasm -f elf32 start32.asm -o start32.o\nld -m elf_i386 -o demo32 start32.o sum32.o\n./demo32\necho $?                 # 42\nobjdump -d -Mintel demo32",
    "nasm -f elf64 -g -F dwarf exit7.asm -o exit7.o\nld -o exit7 exit7.o\n./exit7\necho $?",
    "nasm -f elf64 -g -F dwarf hello.asm -o hello.o\nld -o hello hello.o\n./hello",
    "nasm -f elf64 -g -F dwarf twice.asm -o twice.o\ngcc -g main.c twice.o -o demo\n./demo",
    "nasm -f elf64 addr.asm -o addr.o\nreadelf -rW addr.o\nobjdump -dr -M intel addr.o",
    "nasm -f elf64 getter.asm -o getter.o\nreadelf -Wr getter.o\ncc -shared getter.o -o libgetter.so\ncc gotmain.c -L. -lgetter -Wl,--export-dynamic -Wl,-rpath,'$ORIGIN' -o gotdemo\n./gotdemo               # առանձին տողերում՝ 42 և 7",
    "nasm -f elf64 triple.asm -o triple.o\ngcc main.c triple.o twice.o -o demo",
    "nasm -f macho64 sum_mac.asm -o sum_mac.o\nfile sum_mac.o\nnm sum_mac.o             # ... T _sum_mac\nclang -arch x86_64 main_mac.c sum_mac.o -o demo\n./demo                   # 42",
    "perf stat -r 7 -e cycles,instructions,branches ./bench_scalar\nperf stat -r 7 -e cycles,instructions,branches ./bench_simd",
    "readelf -h hello\nreadelf -lW hello\nnm -n hello\nobjdump -d -M intel hello",
    "readelf -h hello.o\nreadelf -S hello.o\nreadelf -s hello.o",
    "section .text\n_start:\n    mov eax, 1\n    mov edi, 1\n    lea rsi, [rel msg]\n    mov edx, len\n    syscall\n\n    mov eax, 60\n    xor edi, edi\n    syscall",
    "section .text\nmov dword [rel count], 0x12345678\nmovzx eax, byte [rel count]   ; EAX = 0x78",
    "si 3\ninfo registers rax rdi rsi rdx rip\nx/13cb $rsi\nsi\np/d $rdx\ncontinue"
  ],
  "lessons": [
    {
      "id": "first-build",
      "title": "Առաջին ELF ծրագիրը NixOS-ում կամ Ubuntu-ում",
      "module": "Առաջին ծրագրից մինչև բայթեր",
      "summary": "Տեղադրիր գործիքները և հասիր առաջին ստուգելի արդյունքին՝ 7 վերադարձնող ծրագրին։",
      "blocks": [
        {
          "h": "Գործիքները",
          "body": "NixOS-ում բացիր ժամանակավոր միջավայր։ Ubuntu-ում նույն գործիքները տեղադրում ես apt-ով։ Երկու դեպքում էլ հաջորդ քայլերն ընդհանուր են։",
          "code": "# NixOS\nnix-shell -p nasm binutils gcc gdb\n\n# Ubuntu\nsudo apt update\nsudo apt install nasm binutils gcc gdb"
        },
        {
          "h": "Ծրագիրը",
          "body": "Պահիր սա exit7.asm անունով։ _start-ը ծրագրի մուտքի կետն է։ Linux x86-64-ում 60-ը exit համակարգային կանչի համարն է, իսկ EDI-ում ավարտի կոդն է։",
          "code": "global _start\nsection .text\n_start:\n    mov eax, 60\n    mov edi, 7\n    syscall"
        },
        {
          "h": "Հավաքում և գործարկում",
          "body": "NASM-ը ստեղծում է օբյեկտային ֆայլը, ld-ն՝ գործարկվողը։ Ծրագիրը ոչինչ չի տպում։ Shell-ը վերջին ավարտի կոդը պահում է $? փոփոխականում։",
          "code": "nasm -f elf64 -g -F dwarf exit7.asm -o exit7.o\nld -o exit7 exit7.o\n./exit7\necho $?"
        }
      ],
      "question": "Ի՞նչ կտեսնես, եթե mov edi, 7-ը դարձնես mov edi, 12, կրկին հավաքես ու գործարկես։",
      "answer": "echo $? հրամանը ցույց կտա 12։ Անհրաժեշտ է նորից և՛ հավաքել .o ֆայլը, և՛ կապակցել գործարկվող ծրագիրը։"
    },
    {
      "id": "hello",
      "title": "Բայթերը հասցնել տերմինալին",
      "module": "Առաջին ծրագրից մինչև բայթեր",
      "summary": "Գրի՛ր ամբողջական Hello ծրագիր՝ տվյալների հասցեով ու երկարությամբ։",
      "blocks": [
        {
          "h": "Պիտակը և երկարությունը",
          "body": "Պահիր երկու բլոկները նույն hello.asm ֆայլում։ db-ն առանձնացնում ու սկզբնարժեքավորում է բայթերը։ 10-ը նոր տողի բայթն է։ $ - msg արտահայտությունը NASM-ը հաշվում է հավաքման ժամանակ։",
          "code": "global _start\nsection .rodata\nmsg: db \"Hello, NASM!\", 10\nlen equ $ - msg"
        },
        {
          "h": "write և exit",
          "body": "write-ի համարը 1 է։ RDI-ն ֆայլի նկարագրիչն է՝ 1 նշանակում է ստանդարտ ելք, RSI-ն՝ բայթերի հասցեն, RDX-ը՝ դրանց քանակը։ Երկրորդ syscall-ն ավարտում է ծրագիրը։",
          "code": "section .text\n_start:\n    mov eax, 1\n    mov edi, 1\n    lea rsi, [rel msg]\n    mov edx, len\n    syscall\n\n    mov eax, 60\n    xor edi, edi\n    syscall"
        },
        {
          "h": "Ստուգում",
          "body": "Այստեղ write-ից վերադարձած արժեքն անտեսում ենք մեկ կարճ տողի ցուցադրության համար։ Հետագա դասում կտեսնես՝ ինչպես արձագանքել մասնակի գրառմանը։",
          "code": "nasm -f elf64 -g -F dwarf hello.asm -o hello.o\nld -o hello hello.o\n./hello"
        }
      ],
      "question": "write-ին ինչո՞ւ չենք փոխանցում զրոյով ավարտվող C տողի երկարությունը որոնող հրաման։",
      "answer": "Linux write-ը ստանում է բայթերի քանակը երրորդ արգումենտով։ Տվյալում նույնիսկ միջանկյալ զրոյական բայթ կարող է լինել, և այդ բայթն էլ կգրվի։"
    },
    {
      "id": "bit-patterns",
      "title": "Մեկ բայթ, տարբեր մեկնաբանություններ",
      "module": "Առաջին ծրագրից մինչև բայթեր",
      "summary": "Սովորիր թղթի վրա որոշել նույն բիթերի unsigned և signed արժեքները։",
      "blocks": [
        {
          "h": "Երկուսի լրացում",
          "body": "0xFD բայթը երկուականով 11111101 է։ Unsigned ընթերցմամբ դա 253 է։ 8-բիթանոց signed ընթերցմամբ վերին բիթը 1 է, ուստի արժեքը 253−256=−3 է։",
          "code": "mov al, 0xFD\nmovzx ecx, al\nmovsx edx, al"
        },
        {
          "h": "Լայնացման հետևանքը",
          "body": "Օրինակից հետո ECX=0x000000FD, EDX=0xFFFFFFFD։ Վերջինը 32-բիթանոց −3 է։ Քանի որ գրել ենք EDX-ում, ամբողջ RDX-ը 0x00000000FFFFFFFD է։ 64-բիթանոց −3-ի համար լայնացրու ուղիղ RDX։",
          "code": "movsx rdx, al"
        }
      ],
      "question": "Ինչպե՞ս կընդլայնես AL=0x80-ը, որ ստանաս 64-բիթանոց −128։",
      "answer": "Օգտագործիր movsx rax, al։ Կստացվի 0xFFFFFFFFFFFFFF80։ movzx eax, al տարբերակը կտար 128։"
    },
    {
      "id": "register-views",
      "title": "Ռեգիստրի մասերը և մասամբ գրելը",
      "module": "Առաջին ծրագրից մինչև բայթեր",
      "summary": "Հաշվիր՝ նույն ռեգիստրում որ բիթերն են պահպանվում տարբեր չափի գրառումից հետո։",
      "blocks": [
        {
          "h": "Մեծից դեպի փոքր",
          "body": "RAX-ը 64 բիթ է, EAX-ը՝ ստորին 32, AX-ը՝ ստորին 16, AL-ը՝ ստորին 8։ AH-ը 8–15-րդ բիթերն են։ Պարզ MOV-ով AL-ին կամ AX-ին գրելուց մնացած բիթերը պահպանվում են։",
          "code": "mov rax, 0x1122334455667788\nmov al, 0xAA\nmov ax, 0xBBBB"
        },
        {
          "h": "32 բիթի առանձնահատկությունը",
          "body": "Վերջին տողից հետո նախորդ վերին 32 բիթերը զրոյանում են։ Այդ կանոնն է պատճառը, որ պարզ xor eax,eax-ը զրոյացնում է ամբողջ RAX-ը։ XOR-ը նաև փոխում է դրոշները։",
          "code": "mov eax, 0x12345678\n; RAX = 0x0000000012345678"
        }
      ],
      "question": "Առաջին բլոկի երեք հրամաններից հետո որքա՞ն է RAX-ը։",
      "answer": "0x112233445566BBBB։ Վերջին գրառումը փոխեց AX-ը, այսինքն՝ ստորին երկու բայթերը։"
    },
    {
      "id": "data-sections",
      "title": "Որտե՞ղ են ապրում տվյալները",
      "module": "Առաջին ծրագրից մինչև բայթեր",
      "summary": "Կապիր C-ի const և սկզբնարժեքավորված կամ զրոյացված գլոբալ փոփոխականները ELF բաժինների հետ։",
      "blocks": [
        {
          "h": "Կարդալու և փոխելու տվյալներ",
          "body": "Այս հայտարարություններում title-ը ունի երեք բայթ՝ A, B, 0։ count-ը զբաղեցնում է չորս բայթ, իսկ buffer-ի համար պահվում է 64 բայթ։ Այս պատկերը վերաբերում է ներկայացված ELF ծրագրին։",
          "code": "section .rodata\ntitle: db \"AB\", 0\nsection .data\ncount: dd 3\nsection .bss\nbuffer: resb 64"
        },
        {
          "h": "Նույն հասցե, տարբեր չափ",
          "body": "Little-endian համակարգում 0x12345678 թիվը պահվում է 78 56 34 12 բայթերով։ Բայթ կարդալիս ստանում ես միայն ամենացածր հասցեի արժեքը։",
          "code": "section .text\nmov dword [rel count], 0x12345678\nmovzx eax, byte [rel count]   ; EAX = 0x78"
        }
      ],
      "question": "Ինչո՞ւ mov [rel count], 1 գրելիս NASM-ը կարող է պահանջել հստակեցնել չափը։",
      "answer": "Անմիջական 1 թիվը կարող է տեղավորվել մի քանի չափում։ Օգտագործիր mov dword [rel count], 1։ Պիտակի մոտ գրված dd-ն հետագա հրամանին C-ի տիպ չի փոխանցում։"
    },
    {
      "id": "addressing",
      "title": "Զանգվածի հասցեն և տարրի արժեքը",
      "module": "Հասցեավորում և ամբողջաթիվ հաշվարկ",
      "summary": "C-ի a[i]-ից անցիր բազային հասցե + ինդեքս × տարրի չափ արտահայտությանը։",
      "blocks": [
        {
          "h": "Մեկ տարրը հասցեավորել",
          "body": "Թող RDI-ն մատնանշի int32_t զանգվածի սկիզբը, RSI-ն լինի 2։ Արտահայտությունը հաշվում է երրորդ տարրի հասցեն։ LEA-ն վերադարձնում է հասցեն, MOV-ը կարդում է այնտեղ պահված չորս բայթը։",
          "code": "lea rax, [rdi + rsi*4]\nmov ecx, [rax]\n; կամ՝ mov ecx, [rdi + rsi*4]"
        },
        {
          "h": "Թույլատրելի բազմապատկիչները",
          "body": "Հասցեի ինդեքսի մասշտաբը կարող է լինել 1, 2, 4 կամ 8։ Եթե կառուցվածքի չափը 12 բայթ է, նախ հաշվիր 3i, հետո կիրառիր 4 մասշտաբը։ Օրինակն ընդունում է վավեր՝ սահմաններում եղած ինդեքս։",
          "code": "lea rax, [rsi + rsi*2]\nlea rdx, [rdi + rax*4]"
        }
      ],
      "question": "Թող RDI=0x1000, RSI=3, իսկ տարրը 8 բայթ լինի։ Ո՞ր հասցեն է պետք։",
      "answer": "0x1018։ Քանի որ 3×8=24=0x18, կարող ես կարդալ mov rax, [rdi+rsi*8] հրամանով։"
    },
    {
      "id": "integer-flags",
      "title": "Գումարում, փոխանցում և արտահոսք",
      "module": "Հասցեավորում և ամբողջաթիվ հաշվարկ",
      "summary": "Տարբերիր CF-ն ու OF-ը նույն գումարման երկու փորձով։",
      "blocks": [
        {
          "h": "Unsigned փոխանցում",
          "body": "0xFF + 1 թվաբանական գումարը 256 է։ Ստորին բայթը 0 է, իսկ 9-րդ բիթը դառնում է CF=1։ Նույն բիթերը signed իմաստով −1+1 են, հետևաբար OF=0։",
          "code": "mov al, 0xFF\nadd al, 1\nsetc cl\nseto dl"
        },
        {
          "h": "Signed արտահոսք",
          "body": "127+1 արդյունքը դուրս է signed byte-ի −128…127 միջակայքից։ AL-ը դառնում է 0x80, OF=1, CF=0։ Երկար ամբողջ թվերի գումարման ժամանակ ստորին մասում ADD-ի փոխանցումը վերին մասին տալու համար օգտագործիր ADC։",
          "code": "mov al, 127\nadd al, 1\n; առանձին օրինակ՝ RDX:RAX += RDI:RSI\nadd rax, rsi\nadc rdx, rdi"
        }
      ],
      "question": "0x80−1 հանման դեպքում 8 բիթում ո՞ր դրոշը կնշի signed սխալը։",
      "answer": "OF=1․ −128−1 արժեքը չի տեղավորվում signed byte-ում։ Unsigned 128−1 գործողության համար պարտք չկա, ուստի CF=0։"
    },
    {
      "id": "mul-div",
      "title": "Բազմապատկում և բաժանում՝ թաքնված օպերանդներով",
      "module": "Հասցեավորում և ամբողջաթիվ հաշվարկ",
      "summary": "Համեմատիր սահմանված լայնությամբ արդյունքն ու երկու ռեգիստրում ստացվող լայն արդյունքը։",
      "blocks": [
        {
          "h": "IMUL-ի երկու դերը",
          "body": "Երկու բացահայտ օպերանդով ձևը պահում է արդյունքի ստորին մասը։ Մեկ բացահայտ 64-բիթանոց օպերանդով signed IMUL-ը լրիվ 128-բիթանոց արտադրյալը պահում է RDX:RAX զույգում։ Մեկ օպերանդով MUL-ը unsigned տարբերակն է։",
          "code": "mov eax, 6\nmov ecx, 7\nimul rax, rcx         ; RAX = 42\nmov eax, 6\nimul rcx              ; RDX:RAX = 0:42"
        },
        {
          "h": "IDIV-ի բաժանելին",
          "body": "64-բիթանոց IDIV-ը բաժանում է RDX:RAX զույգը։ Բացասական RAX-ից ճիշտ բաժանելի կազմելու համար CQO-ն տարածում է դրա նշանը RDX-ում։ Քանորդը կլորացվում է դեպի զրո։",
          "code": "mov rax, -17\ncqo\nmov ecx, 5\nidiv rcx              ; RAX = -3, RDX = -2"
        },
        {
          "h": "Unsigned տարբերակը",
          "body": "Եթե ամբողջ դրական բաժանելին RAX-ում է, DIV-ից առաջ զրոյացրու RDX-ը։ Երկու տեսակի բաժանման դեպքում զրոյով բաժանումը կամ նշանակված ռեգիստրում չտեղավորվող քանորդն առաջացնում է բացառություն։",
          "code": "mov eax, 17\nxor edx, edx\nmov ecx, 5\ndiv rcx               ; RAX = 3, RDX = 2"
        }
      ],
      "question": "32-բիթանոց signed IDIV ECX-ից առաջ ո՞ր հրամանն է պատրաստում EDX:EAX-ը։",
      "answer": "CDQ-ն EAX-ի նշանը տարածում է EDX-ում։ CQO-ն նույն աշխատանքն անում է 64-բիթանոց RAX-ի համար։"
    },
    {
      "id": "bit-masks",
      "title": "Դիմակներ, տեղաշարժեր և մեկ բիթի ստուգում",
      "module": "Հասցեավորում և ամբողջաթիվ հաշվարկ",
      "summary": "Հանիր մեկ բիթային դաշտ և ցուցադրիր թիվը փոփոխելու ու միայն ստուգելու տարբերությունը։",
      "blocks": [
        {
          "h": "Անջատիչի վիճակ",
          "body": "Բիթերը համարակալիր զրոյից։ 1\u003c\u003c3 դիմակն ընտրում է 3-րդ բիթը։ TEST-ից հետո ZF=0 է, եթե այդ բիթը դրված էր։ OR-ը դնում է բիթը, AND-ը հակադարձ դիմակով մաքրում է այն։",
          "code": "test eax, 1 \u003c\u003c 3\nsetnz cl\nor eax, 1 \u003c\u003c 3\nand eax, ~(1 \u003c\u003c 3)"
        },
        {
          "h": "Չորս բիթանոց դաշտ",
          "body": "0xABCD թվից 4–7-րդ բիթերը վերցնելու համար թիվը չորսով տեղաշարժիր աջ ու թող միայն ամենաստորին չորս բիթը։ Ամեն քայլից հետո գրիր միջանկյալ թվային արժեքը։",
          "code": "mov eax, 0xABCD\nshr eax, 4\nand eax, 0xF          ; EAX = 0xC"
        }
      ],
      "question": "Ինչպե՞ս կշրջես միայն 3-րդ բիթը՝ մնացածը պահելով։",
      "answer": "xor eax, 1 \u003c\u003c 3։ XOR 1-ը բիթը հակադարձում է, XOR 0-ը պահպանում է նախկին արժեքը։"
    },
    {
      "id": "branches",
      "title": "Նույն CMP-ը, տարբեր ցատկեր",
      "module": "Հասցեավորում և ամբողջաթիվ հաշվարկ",
      "summary": "Կարդա C-ի համեմատությունը՝ նախ որոշելով, թե օպերանդները signed են, թե unsigned։",
      "blocks": [
        {
          "h": "CMP-ից մինչև Jcc",
          "body": "CMP-ը հաշվարկում է ձախից աջի հանման դրոշները և պահպանում երկու արժեքները։ Հավասարությունը ստուգվում է ZF-ով՝ JE/JNE։ Signed փոքր լինելու համար JL-ն է, unsigned փոքր լինելու համար՝ JB-ն։",
          "code": "mov eax, -1\ncmp eax, 1\nsetl dl              ; DL = 1\nsetb cl              ; CL = 0"
        },
        {
          "h": "C-ի պայմանական արտահայտություն",
          "body": "Թող EDI-ն և ESI-ն signed int արժեքներ լինեն։ Այս հատվածը EAX-ում պահում է մեծը։ CMOVL-ից առաջ MOV-ը չի փոխում CMP-ի դրոշները։",
          "code": "cmp edi, esi\nmov eax, edi\ncmovl eax, esi"
        }
      ],
      "question": "Եթե EDI=0xFFFFFFFF և ESI=1 թվերը unsigned են, մեծը ընտրելու համար CMOVL-ը ինչո՞վ փոխես։",
      "answer": "CMOVB-ով։ Այն երկրորդ արժեքն է ընտրում միայն այն դեպքում, երբ առաջինը unsigned իմաստով փոքր է։ Այստեղ EAX-ում կմնա 0xFFFFFFFF։"
    },
    {
      "id": "array-loop",
      "title": "Ցիկլ զանգվածի վրայով",
      "module": "Ցիկլեր, stack և ֆունկցիաներ",
      "summary": "Գրի՛ր unsigned 32-բիթանոց տարրերի գումար և առանձին ստուգիր դատարկ զանգվածը։",
      "blocks": [
        {
          "h": "Մուտքի պայմանը",
          "body": "Ֆունկցիան ստանում է զանգվածի հասցեն RDI-ում և տարրերի քանակը RSI-ում։ Արդյունքը 64-բիթանոց գումարն է՝ մոդուլով 2⁶⁴։ Եթե քանակը զրո է, ոչ մի տարր չենք կարդում։",
          "code": "global sum_u32\nsection .text\nsum_u32:\n    xor eax, eax\n    test rsi, rsi\n    jz .done\n.next:\n    mov ecx, [rdi]\n    add rax, rcx\n    add rdi, 4\n    dec rsi\n    jnz .next\n.done:\n    ret"
        },
        {
          "h": "Թղթի վրա անցկացրու երեք քայլ",
          "body": "[3, 7, 2] զանգվածի համար RAX-ը հաջորդաբար դառնում է 3, 10, 12։ MOV ECX-ը տարրը զրոյով լայնացնում է մինչև 64 բիթ։ Նույն կոդում signed int32_t-ի համար բեռնման տողը փոխիր movsxd rcx, dword [rdi]։"
        }
      ],
      "question": "Ինչո՞ւ ցուցիչին գումարում ենք 4, իսկ քանակից հանում 1։",
      "answer": "Ցուցիչը բայթային հասցե է, և մեկ տարրը 4 բայթ է։ Քանակն արդեն չափված է տարրերով։"
    },
    {
      "id": "stack",
      "title": "Stack, CALL և RET",
      "module": "Ցիկլեր, stack և ֆունկցիաներ",
      "summary": "Հետագծիր stack-ի գագաթը ֆունկցիա մտնելիս ու դուրս գալիս։",
      "blocks": [
        {
          "h": "Երկու պահված արժեք",
          "body": "64-բիթանոց PUSH-ը նախ RSP-ից հանում է 8 և պահում արժեքը նոր հասցեում։ POP-ը վերցնում է գագաթի արժեքը և հետո գումարում 8։ Վերջին տեղադրած արժեքն առաջինն է դուրս գալիս։",
          "code": "push rax\npush rbx\npop rcx              ; RCX = հին RBX\npop rdx              ; RDX = հին RAX"
        },
        {
          "h": "Վերադարձի հասցեն",
          "body": "Մոտ CALL-ը stack-ում պահում է իր հաջորդ հրամանի հասցեն։ Ֆունկցիայի վերջում RSP-ը պետք է նորից ցույց տա հենց այդ հասցեն։ Եթե պահել ես RBX-ը, վերականգնիր մինչև RET-ը։",
          "code": "global plus_two\nsection .text\nplus_two:\n    push rbx\n    mov rbx, rdi\n    lea rax, [rbx + 2]\n    pop rbx\n    ret"
        }
      ],
      "question": "Ինչպե՞ս կարելի է կրճատել plus_two ֆունկցիան՝ պահելով նույն արդյունքը։",
      "answer": "Օգտագործիր lea rax, [rdi+2] և ret։ Այդպես RBX չես փոխում, և այն պահելու ու վերականգնելու կարիք չկա։"
    },
    {
      "id": "sysv-abi",
      "title": "Ֆունկցիաների համաձայնությունը՝ System V AMD64",
      "module": "Ցիկլեր, stack և ֆունկցիաներ",
      "summary": "Տարբերակիր ֆունկցիայի կանչին փոխանցվող արժեքներն ու նրանց պահպանման կանոնները։",
      "blocks": [
        {
          "h": "Վեց ամբողջաթիվ արգումենտ",
          "body": "Linux x86-64 սովորական ֆունկցիայում առաջին վեց պարզ ամբողջ թվերն ու ցուցիչները հերթով գնում են RDI, RSI, RDX, RCX, R8, R9։ Ամբողջաթիվ արդյունքը սովորաբար RAX-ում է։ Linux syscall-ի 4-րդ արգումենտը, սակայն, R10-ում է։",
          "code": "; long fourth(long a, long b, long c, long d)\nglobal fourth\nsection .text\nfourth:\n    mov rax, rcx\n    ret"
        },
        {
          "h": "Կանչի սահմանը",
          "body": "RBX, RBP և R12–R15-ը փոխելու դեպքում ֆունկցիան վերականգնում է հին արժեքները։ Սովորական CALL-ից անմիջապես առաջ RSP-ը 16-ի բազմապատիկ է։ Ֆունկցիայի մուտքում վերադարձի հասցեն արդեն նվազեցրել է RSP-ը 8-ով։",
          "code": "; ֆունկցիայի ներսում դեռ ոչինչ չենք դրել stack-ում\nsub rsp, 8\ncall fourth\nadd rsp, 8"
        }
      ],
      "question": "Եթե long արժեքը պահել ես R10-ում և կանչում ես ուրիշ C ֆունկցիա, երաշխավորվա՞ծ է դրա պահպանումը։",
      "answer": "Ոչ։ R10-ը ժամանակավոր ռեգիստր է, որը կարող է փոփոխվել կանչի ընթացքում։ Անհրաժեշտ արժեքը նախ պահիր stack-ում կամ պահպանվող ռեգիստրում։"
    },
    {
      "id": "link-c",
      "title": "Միացրու NASM ֆունկցիան C-ին",
      "module": "Ցիկլեր, stack և ֆունկցիաներ",
      "summary": "Տուր C կոմպիլյատորին ֆունկցիայի հայտարարությունը և կազմիր երկլեզու ծրագիր։",
      "blocks": [
        {
          "h": "NASM կողմը՝ twice.asm",
          "body": "C-ի long twice(long) ֆունկցիան ստանում է արգումենտը RDI-ով։ Օրինակը Linux x86-64-ի LP64 տվյալային մոդելի համար է։ Վերջին section տողը ELF linker-ին հայտնում է, որ այս մոդուլին գործարկվող stack պետք չէ։",
          "code": "global twice\nsection .text\ntwice:\n    lea rax, [rdi + rdi]\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits"
        },
        {
          "h": "C կողմը՝ main.c",
          "body": "Հայտարարությունը պետք է համապատասխանի փոխանցվող և վերադարձվող տեսակներին։ C++ ֆայլում նույն հայտարարությունը գրիր extern \"C\" կապակցմամբ, որպեսզի անունը պահպանվի C-ին համապատասխան ձևով։",
          "code": "#include \u003cstdio.h>\nextern long twice(long x);\n\nint main(void) {\n    printf(\"%ld\\n\", twice(21));\n    return 0;\n}"
        },
        {
          "h": "Կապակցում",
          "body": "Այստեղ ծրագիրը մտնում է C-ի main, ուստի վերջնական կապակցումը կատարիր gcc-ով։ Այն ավելացնում է անհրաժեշտ մեկնարկային ֆայլերն ու գրադարանը։ Արդյունքը 42 է։",
          "code": "nasm -f elf64 -g -F dwarf twice.asm -o twice.o\ngcc -g main.c twice.o -o demo\n./demo"
        }
      ],
      "question": "Եթե C++-ում linker-ը չի գտնում twice(long), բայց nm-ը ցույց է տալիս twice, ինչի՞ց սկսել։",
      "answer": "Ստուգիր C++ հայտարարությունը՝ extern \"C\" long twice(long); և NASM-ի global twice տողը։ Սիմվոլի անունը երկու կողմերում պետք է համընկնի։"
    },
    {
      "id": "nested-call",
      "title": "Պահպանիր արժեքը հաջորդ կանչից հետո",
      "module": "Ցիկլեր, stack և ֆունկցիաներ",
      "summary": "Գրիր ֆունկցիա, որը մեկ այլ ֆունկցիայից վերադառնալուց հետո նորից օգտագործում է սկզբնական արգումենտը։",
      "blocks": [
        {
          "h": "Ներդրված կանչը",
          "body": "triple-ը կանչում է նախորդ դասի twice-ը։ Հին x-ն պահում ենք RBX-ում, քանի որ twice-ն իրավունք ունի փոխելու RDI-ն։ PUSH RBX-ը միաժամանակ պահում է կանչողի RBX-ը և հավասարեցնում stack-ը CALL-ի համար։",
          "code": "extern twice\nglobal triple\nsection .text\ntriple:\n    push rbx\n    mov rbx, rdi\n    call twice\n    add rax, rbx\n    pop rbx\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits"
        },
        {
          "h": "Ձեռքով ստուգում",
          "body": "x=7 դեպքում twice-ը տալիս է 14։ RBX-ում մնացել է 7, ուստի ADD-ից հետո RAX=21։ Վերջին POP-ը կանչողին վերադարձնում է իր հին RBX-ը։ Նախորդ դասի C ծրագրում twice-ը փոխարինիր triple-ով և կապակցիր երկու .o ֆայլերն էլ։",
          "code": "nasm -f elf64 triple.asm -o triple.o\ngcc main.c triple.o twice.o -o demo"
        }
      ],
      "question": "Ինչո՞ւ պահել x-ը, նույնիսկ եթե այս օրինակի twice-ն ընդհանրապես չի փոխում RDI-ն։",
      "answer": "Քո ֆունկցիան հիմնվում է ABI պայմանագրի վրա։ Նույն ինտերֆեյսով twice-ի հաջորդ տարբերակը կարող է փոփոխել RDI-ն։"
    },
    {
      "id": "elf",
      "title": "ELF ֆայլը՝ բաժիններից մինչև բեռնում",
      "module": "Գործիքներ և Linux",
      "summary": "Գտիր hello ծրագրի մեքենայական հրամանները, տվյալները և մուտքի կետը։",
      "blocks": [
        {
          "h": "Ինչ կա օբյեկտային ֆայլում",
          "body": "readelf -h-ը տպում է ELF վերնագիրը, -S-ը՝ բաժինները, -s-ը՝ սիմվոլները։ Նախ բացիր hello.o-ն։ Սովորական relocatable օբյեկտում _start-ի արժեքը դեռ բացարձակ գործարկման հասցե չէ։",
          "code": "readelf -h hello.o\nreadelf -S hello.o\nreadelf -s hello.o"
        },
        {
          "h": "Ինչ է բեռնում Linux-ը",
          "body": "Կապակցված hello-ում readelf -l-ը ցույց է տալիս program header-ները։ LOAD գրառումներն են նկարագրում՝ ֆայլի որ տիրույթներն ինչ հասցեներով ու թույլտվություններով են հայտնվում հիշողությունում։ Համեմատի՛ր entry point-ը և _start-ի վերջնական հասցեն։",
          "code": "readelf -h hello\nreadelf -lW hello\nnm -n hello\nobjdump -d -M intel hello"
        }
      ],
      "question": "Ինչո՞վ են տարբերվում section-ը և loadable segment-ը։",
      "answer": "Section-ը միավորում է կապակցման համար հարակից դեր ունեցող նյութը, օրինակ՝ .text-ի հրամանները։ LOAD segment-ը նկարագրում է բեռնվող հիշողության տիրույթը և կարող է ներառել մի քանի section։"
    },
    {
      "id": "relative",
      "title": "REL, հասցե և relocation",
      "module": "Գործիքներ և Linux",
      "summary": "Տես՝ ինչ է փոխվում, երբ կոդն ու տվյալները վերջնական հասցեներ դեռ չունեն։",
      "blocks": [
        {
          "h": "Հարաբերական հասցե",
          "body": "Նույն ֆայլի տվյալին RIP-ի նկատմամբ հասցեով դիմելու համար գրիր rel։ Օրինակն վերադարձնում է msg-ի հասցեն RAX-ում։ Տարբեր տեղերում բեռնվող ծրագիրը կարող է կիրառել նույն հարաբերական շեղումը, եթե կոդն ու տվյալները տեղաշարժվում են միասին։",
          "code": "global message_address\nsection .rodata\nmsg: db \"hi\", 0\nsection .text\nmessage_address:\n    lea rax, [rel msg]\n    ret"
        },
        {
          "h": "Relocation-ը տեսանելի դարձնել",
          "body": "Սա պահիր addr.asm անունով։ Տարբեր section-ների վերջնական դասավորությունը որոշում է linker-ը։ readelf -rW-ը նշում է այն տեղը, որտեղ linker-ը պետք է լրացնի հղման համար անհրաժեշտ արժեքը։",
          "code": "nasm -f elf64 addr.asm -o addr.o\nreadelf -rW addr.o\nobjdump -dr -M intel addr.o"
        },
        {
          "h": "Փակագիծն ինչ է փոխում",
          "body": "LEA-ն միայն հաշվում է հասցեն։ mov rax,[rel msg] հրամանը կփորձեր այդ հասցեից կարդալ 8 բայթ։ Այս օրինակի msg-ն ընդամենը 3 բայթ ունի, ուստի վերջին երկու հրամանները միմյանց փոխարինող համարել չի կարելի։"
        }
      ],
      "question": "Ինչո՞ւ default rel-ը ինքն իրեն RIP-relative չի դարձնում mov rax,msg հրամանը։",
      "answer": "msg-ն այստեղ անմիջական արժեք է։ DEFAULT REL-ը վերաբերում է համապատասխան հիշողության հասցեավորմանը։ Հասցեի համար գրիր lea rax,[rel msg]։"
    },
    {
      "id": "gdb",
      "title": "GDB-ով մեկ հրաման առաջ",
      "module": "Գործիքներ և Linux",
      "summary": "Կանգ առ առաջին հրամանի վրա, դիտիր ռեգիստրներն ու ստուգիր RSI-ի հասցեով բայթերը։",
      "blocks": [
        {
          "h": "Կանգնել _start-ում",
          "body": "Օգտագործիր hello-ն՝ հավաքած -g -F dwarf-ով։ GDB-ի ստորև բերված հրամանները կատարիր հերթով։ disassemble /r-ը ցուցադրում է նաև մեքենայական բայթերը։",
          "code": "gdb ./hello\nset disassembly-flavor intel\nbreak _start\nrun\ndisassemble /r _start\ndisplay/i $pc"
        },
        {
          "h": "Դիտել ցուցիչը ճիշտ պահին",
          "body": "Մեր hello-ի սկզբում երեք si քայլը կատարում է mov eax,1, mov edi,1 և lea rsi,[rel msg]։ Այդ պահին RSI-ն արդեն վավեր ցուցիչ է։ Նայի՛ր հենց 13 բայթ․ այստեղ տողը C-ի զրո վերջավորություն չունի։",
          "code": "si 3\ninfo registers rax rdi rsi rdx rip\nx/13cb $rsi\nsi\np/d $rdx\ncontinue"
        }
      ],
      "question": "Ինչո՞ւ x/s $rsi-ն հարմար ստուգում չէ հենց այս msg-ի համար։",
      "answer": "GDB-ի x/s-ը փնտրում է զրոյական ավարտ։ Այստեղ write-ն օգտագործում է բացահայտ երկարություն, իսկ տվյալներից հետո զրո լինելու խոստում չկա։"
    },
    {
      "id": "preprocessor",
      "title": "EQU, մակրո և տեղական պիտակ",
      "module": "Գործիքներ և Linux",
      "summary": "Բաժանիր հավաքման փուլում կատարվող փոխարինումը պրոցեսորի կատարվող հրամաններից։",
      "blocks": [
        {
          "h": "Կրկնվող հրամանների ձևանմուշ",
          "body": "%1-ը և %2-ը փոխարինվում են փոխանցված օպերանդներով։ Տողերը ընդլայնվում են հավաքումից առաջ։ Օրինակ՝ երկու հիշողության օպերանդ փոխանցելու դեպքում ընդլայնված ADD-ը միևնույնն է մերժվելու է։",
          "code": "%macro add_twice 2\n    add %1, %2\n    add %1, %2\n%endmacro\n\nmov eax, 1\nadd_twice eax, 3       ; EAX = 7"
        },
        {
          "h": "Յուրաքանչյուր ընդլայնումն իր պիտակն ունի",
          "body": "%%done-ը NASM-ը յուրաքանչյուր կանչի համար փոխարինում է յուրահատուկ անունով։ Սովորական .done կրկնվող պիտակը նույն ոչ տեղական պիտակի տակ կարող էր տալ կրկնակի սահմանում։ Ստուգիր արդյունքը nasm -E file.asm հրամանով։",
          "code": "%macro abs32 1\n    test %1, %1\n    jns %%done\n    neg %1\n%%done:\n%endmacro\n\nmov eax, -5\nabs32 eax             ; EAX = 5"
        }
      ],
      "question": "Ի՞նչ սահմանափակում ունի այս abs32 մակրոն 32-բիթանոց signed նվազագույն արժեքի դեպքում։",
      "answer": "−2147483648-ի դրական տարբերակը չի տեղավորվում 32-բիթանոց signed տեսակում։ NEG-ից հետո բիթային պատկերը պահպանվում է, և OF=1։"
    },
    {
      "id": "write-result",
      "title": "syscall-ի արդյունքը և մասնակի գրառումը",
      "module": "Գործիքներ և Linux",
      "summary": "Տպող ծրագրից անցիր մի ֆունկցիայի, որը գրառման առաջընթացը հետևում է ըստ վերադարձված քանակի։",
      "blocks": [
        {
          "h": "Արդյունքը RAX-ում",
          "body": "Linux-ի անմիջական syscall-ն անհաջողության դեպքում վերադարձնում է բացասական errno։ Դրական write արդյունքը նշանակում է՝ այդքան բայթ է ընդունվել, և այն կարող է լինել պահանջված քանակից քիչ։ Ազդանշանով ընդհատման կոդը x86-64 Linux-ում −4 է՝ EINTR։"
        },
        {
          "h": "write_all ֆունկցիան",
          "body": "RDI=fd, RSI=հասցե և RDX=երկարություն։ Այս տարբերակը հաջողության դեպքում վերադարձնում է 0, այլապես՝ բացասական սխալ։ Զրո առաջընթացի դեպքում մեր սահմանած ելքը −5 է՝ EIO։ Ոչ բլոկավորող fd-ի EAGAIN-ը վերադարձվում է կանչողին։",
          "code": "global write_all\nsection .text\nwrite_all:\n    test rdx, rdx\n    jz .ok\n.again:\n    mov eax, 1\n    syscall\n    cmp rax, -4\n    je .again\n    test rax, rax\n    js .done\n    jz .stalled\n    add rsi, rax\n    sub rdx, rax\n    jnz .again\n.ok:\n    xor eax, eax\n.done:\n    ret\n.stalled:\n    mov rax, -5\n    ret"
        }
      ],
      "question": "Եթե խնդրել էինք 12 բայթ, իսկ RAX-ում վերադարձել է 5, ինչպե՞ս պատրաստենք հաջորդ փորձը։",
      "answer": "RSI-ին գումարիր 5, իսկ RDX-ից հանիր 5։ Հաջորդ կանչը փորձում է գրել դեռ չգրված 7 բայթերը։"
    },
    {
      "id": "float",
      "title": "float և double՝ XMM-ում",
      "module": "Կոտորակային թվեր, SIMD և չափում",
      "summary": "Սկսիր մեկ կոտորակային արժեքից և տարբերիր բիթերի պատճենումը թվային փոխակերպումից։",
      "blocks": [
        {
          "h": "System V-ի երկու double",
          "body": "double plus(double a,double b) ֆունկցիայի համար երկու արժեքները գալիս են XMM0 և XMM1 ռեգիստրների ստորին 64 բիթերում։ ADDSD-ի S-ը scalar է, D-ն՝ double։ Վերադարձվող double-ը կարդացվում է XMM0-ի ստորին մասից։",
          "code": "global plus\nsection .text\nplus:\n    addsd xmm0, xmm1\n    ret"
        },
        {
          "h": "Ինչպես 42-ը դարձնել 42.0",
          "body": "MOVD-ը պատճենում է բիթերը։ CVTSI2SD-ը դրանք մեկնաբանում է որպես signed ամբողջ թիվ և հաշվում է նույն թվի double ներկայացումը։ Մեծ ամբողջ թվերի համար փոխակերպումը կարող է կլորացվել։",
          "code": "mov eax, 42\nmovd xmm1, eax         ; ցածր 32 բիթը՝ 0x0000002A\ncvtsi2sd xmm0, eax     ; double 42.0"
        }
      ],
      "question": "Ի՞նչ կստացվի, եթե 7/2 հաշվես IDIV-ով, և ի՞նչ՝ DIVSD-ով երկու double օպերանդներով։",
      "answer": "IDIV-ի ամբողջաթիվ քանորդը 3 է՝ մնացորդ 1։ DIVSD-ով 7.0 / 2.0 արդյունքը 3.5 է։"
    },
    {
      "id": "packed",
      "title": "Չորս float մեկ XMM-ում",
      "module": "Կոտորակային թվեր, SIMD և չափում",
      "summary": "Օգտագործիր SSE՝ երկու զանգվածների առաջին չորս համապատասխան տարրերը մեկ հրամանով գումարելու համար։",
      "blocks": [
        {
          "h": "Երեք ցուցիչ",
          "body": "Սա void add4(float *out,const float *a,const float *b) ֆունկցիան է։ MOVUPS ձևը թույլ է տալիս 16-ի չհավասարեցված հասցե։ Երկու մուտքերից յուրաքանչյուրում պետք է ընթեռնելի լինի 16 բայթ, ելքում՝ գրելի 16 բայթ։",
          "code": "global add4\nsection .text\nadd4:\n    movups xmm0, [rsi]\n    movups xmm1, [rdx]\n    addps xmm0, xmm1\n    movups [rdi], xmm0\n    ret"
        },
        {
          "h": "Արդյունքը տարր առ տարր",
          "body": "Եթե a=[1,2,3,4], b=[10,20,30,40], կստանաս out=[11,22,33,44]։ ADDPS-ի մեկ հրամանում չորս զույգի գումարումը միմյանցից անկախ է։ Մի ընդհանուր գումար՝ 110 ստանալու համար լրացուցիչ հորիզոնական գումարում է անհրաժեշտ։"
        }
      ],
      "question": "Ինչո՞ւ չենք գրում addps xmm0,[rdx] հենց այս օրինակում, եթե խոստանում ենք սպասարկել կամայական բնական float հասցեներ։",
      "answer": "Դասական SSE ADDPS-ի 128-բիթանոց հիշողության օպերանդի համար կիրառվում է 16-բայթանոց հավասարեցման պահանջ։ Առանձին MOVUPS-բեռնմամբ անսխալ աշխատում ենք նաև 16-ի չհավասարեցված հասցեների դեպքում։"
    },
    {
      "id": "simd-tail",
      "title": "Վեկտորի վերջում մնացած 1–3 տարրերը",
      "module": "Կոտորակային թվեր, SIMD և չափում",
      "summary": "Կազմիր ամբողջական ֆունկցիա, որը ճիշտ է աշխատում նաև 0, 1 կամ 5 տարրի դեպքում։",
      "blocks": [
        {
          "h": "Սահմանները",
          "body": "add1(float *p,size_t n) ֆունկցիան ամեն տարրին գումարում է 1.0f։ Երբ մնացել է առնվազն չորս տարր, բեռնում ենք 16 բայթ։ Մնացածը մշակվում է MOVSS/ADDSS-ով։",
          "code": "global add1\nsection .rodata\none: dd 1.0\nsection .text\nadd1:\n    movss xmm1, [rel one]\n    shufps xmm1, xmm1, 0\n.groups:\n    cmp rsi, 4\n    jb .tail\n    movups xmm0, [rdi]\n    addps xmm0, xmm1\n    movups [rdi], xmm0\n    add rdi, 16\n    sub rsi, 4\n    jmp .groups\n.tail:\n    test rsi, rsi\n    jz .done\n.next:\n    movss xmm0, [rdi]\n    addss xmm0, xmm1\n    movss [rdi], xmm0\n    add rdi, 4\n    dec rsi\n    jnz .next\n.done:\n    ret"
        },
        {
          "h": "Վեց տարրի ձեռքով ստուգում",
          "body": "n=6-ի համար .groups-ը մեկ անգամ կատարում է չորս float-ի բեռնում։ Հետո RDI-ն արդեն p+4 է՝ C-ի ցուցիչային թվաբանությամբ, RSI=2։ .next-ը կատարում է երկու հատ 4-բայթանոց բեռնում։ Վերջի սահմանն անգամ մեկ բայթ չենք անցնում։"
        }
      ],
      "question": "n=3-ի համար ինչո՞ւ չի կարելի MOVUPS-ով կարդալ 16 բայթ, հետո պարզապես անտեսել չորրորդ արժեքը։",
      "answer": "Ծրագրին հասանելի է ընդամենը 12 բայթ։ Չորրորդ տարրի կարդալը կարող է դուրս գալ բուֆերի սահմաններից կամ անցնել չքարտեզավորված էջի սահմանը։"
    },
    {
      "id": "avx-support",
      "title": "CPU և OS աջակցություն՝ AVX օրինակի վրա",
      "module": "Կոտորակային թվեր, SIMD և չափում",
      "summary": "Որոշիր՝ կարելի՞ է այս մեքենայում անցնել AVX ձևի, թե՞ պետք է ընտրել SSE տարբերակը։",
      "blocks": [
        {
          "h": "Երկու առանձին պայման",
          "body": "CPUID-ի 1-ին տերևի ECX-ի 28-րդ բիթը ցույց է տալիս CPU-ի AVX աջակցությունը, 27-րդը՝ OSXSAVE-ը։ Linux x86-64 միջավայրի այս ֆունկցիան նախ ստուգում է երկուսը։ Նախքան XGETBV կատարելը պետք է պարզված լինի OSXSAVE-ի առկայությունը։",
          "code": "global has_avx\nsection .text\nhas_avx:\n    push rbx\n    mov eax, 1\n    cpuid\n    and ecx, (1 \u003c\u003c 27) | (1 \u003c\u003c 28)\n    cmp ecx, (1 \u003c\u003c 27) | (1 \u003c\u003c 28)\n    jne .no\n    xor ecx, ecx\n    xgetbv\n    and eax, 6\n    cmp eax, 6\n    sete al\n    movzx eax, al\n    pop rbx\n    ret\n.no:\n    xor eax, eax\n    pop rbx\n    ret"
        },
        {
          "h": "Ինչու է վերջին դիմակը 6",
          "body": "XGETBV ինդեքս 0-ը կարդում է XCR0-ը։ AVX-ի համար անհրաժեշտ են XMM և YMM վիճակի բիթերը՝ 1 և 2, այսինքն 0b110։ Ֆունկցիայից 1 ստանալուց հետո կարող ես ընտրել AVX տարբերակը։ AVX2 կամ AVX-512 օգտագործելու համար ստուգվում են նաև լրացուցիչ պայմաններ։"
        }
      ],
      "question": "Ինչի՞ համար պահեցինք RBX-ը, եթե հիմնական արդյունքը EAX-ում ենք վերադարձնում։",
      "answer": "CPUID-ը գրում է նաև EBX-ում։ Քանի որ ֆունկցիան կանչվում է System V ABI-ով, այն պետք է վերադարձնի RBX-ի սկզբնական արժեքը։"
    },
    {
      "id": "measurement",
      "title": "Արդյունավետություն՝ չափումից մինչև եզրակացություն",
      "module": "Կոտորակային թվեր, SIMD և չափում",
      "summary": "Համեմատի՛ր նույն հաշվարկի երկու իրականացում՝ նախ ստուգելով արդյունքի հավասարությունը։",
      "blocks": [
        {
          "h": "Արդար փորձ",
          "body": "Օրինակ՝ add1-ը համեմատիր scalar ցիկլի հետ։ 0, 1, 3, 4, 5 և մեծ n արժեքների համար ստուգիր յուրաքանչյուր ելքային տարր։ Վիճակագրական չափման համար նույն ծավալի աշխատանք կատարող երկու առանձին bench ծրագրերում օգտագործիր նույն մուտքերը և ստուգելի վերջնական արդյունք։"
        },
        {
          "h": "Չափումը Linux-ում",
          "body": "Հրամանները ենթադրում են, որ արդեն պատրաստել ես bench_scalar և bench_simd ծրագրերը։ perf stat -r 7-ը կրկնում է ծրագիրը յոթ անգամ։ cycles-ը, instructions-ը և branches-ը կարդա elapsed time-ի հետ միասին։ Եթե միջավայրն արգելում է hardware counters-ը, perf-ը այդ հաշվիչի համար արդյունք չի տա։",
          "code": "perf stat -r 7 -e cycles,instructions,branches ./bench_scalar\nperf stat -r 7 -e cycles,instructions,branches ./bench_simd"
        },
        {
          "h": "Ինչ են ասում թվերը",
          "body": "Եթե փոքր զանգվածի համար ժամանակները գրեթե հավասար են, կանչի արժեքը և մնացորդի մշակումը կարող են գերակշռել։ Մեծ զանգվածներում կարդացվող ու գրվող բայթերի քանակն էլ ունի ազդեցություն։ Տարբեր երկարությունների չափումներն օգնում են տարբերել այս դեպքերը։"
        }
      ],
      "question": "Եթե տարբերակներից մեկը կատարում է 40% պակաս հրաման, պարտադի՞ր է, որ այն 40% արագ լինի։",
      "answer": "Ոչ։ Հրամանների քանակը կատարման ժամանակի միայն մեկ բաղադրիչ է։ Համեմատիր չափված ժամանակը, ցիկլերը և փորձերի տատանումը նույն աշխատանքային ծավալի համար։"
    },
    {
      "id": "instruction-widths",
      "title": "BITS 16, 32, 64․ նույն տողը և տարբեր բայթերը",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "Հասցեն հաշվելու և տվյալը տեղափոխելու լայնությունները որոշենք առանձին։",
      "blocks": [
        {
          "h": "Երկու չափ մեկ հրամանի մեջ",
          "body": "MOV EAX, [ESI] գրում է 32-բիթանոց տվյալ EAX-ում։ ESI անունն ընտրում է 32-բիթանոց հասցեի հաշվարկը։ 16-բիթանոց ռեժիմի սովորական ամբողջաթիվ հրամանների սկզբնական երկու չափերն էլ 16 են։ 32-բիթանոց ռեժիմում դրանք 32 են, իսկ 64-բիթանոցում սովորական ամբողջաթիվ MOV-ի սկզբնական օպերանդի չափը 32 է և հասցեինը՝ 64։"
        },
        {
          "h": "Մի ֆայլով համեմատություն",
          "body": "widths.asm-ը բայթերը ուսումնասիրելու նմուշ է։ BITS-ը փոխում է NASM-ի կոդավորումը։ CPU-ի ռեժիմի իրական փոփոխությունն առանձին համակարգային գործողություն է։ 16-բիթանոց մասում EAX և ESI օգտագործելու համար պետք է առնվազն 386։",
          "code": "bits 16\nmov eax, [esi]\n\nbits 32\nmov eax, [esi]\n\nbits 64\nmov eax, [esi]\nmov eax, [rsi]\nmov rax, [rsi]"
        },
        {
          "h": "Կարդանք թողարկված բայթերը",
          "body": "NASM 3.02-ի արդյունքը բաժանված է հրամանների։ 67-ը փոխում է հասցեի չափը, 66-ը՝ տվյալ հրամանի օպերանդի չափը, իսկ վերջին 48-ը REX.W է և ընտրում է 64-բիթանոց տվյալ։ BITS 64-ում 32-բիթանոց հասցեով հասանելիությունը կիրառում է միայն ստորին 32 բիթը։",
          "code": "nasm -f bin widths.asm -o widths.bin\nod -An -tx1 -v widths.bin\n# 67 66 8b 06  | 8b 06 | 67 8b 06 | 8b 06 | 48 8b 06"
        }
      ],
      "question": "BITS 64-ում MOV EAX, [RSI] հրամանը հիշողությունից քանի՞ բայթ է կարդում, և հասցեն քանի՞ բիթանոց է։",
      "answer": "Կարդում է 4 բայթ, իսկ RSI-ով հաշվվող հասցեն 64-բիթանոց է։ Հասցեի լայնությունը և ընթերցվող տվյալների լայնությունը տարբեր ընտրություններ են։",
      "sources": [
        {
          "title": "NASM․ BITS և DEFAULT",
          "url": "https://www.nasm.us/doc/nasm08.html"
        },
        {
          "title": "NASM․ x86-64 C և ABI",
          "url": "https://www.nasm.us/doc/nasm13.html"
        }
      ]
    },
    {
      "id": "i386-cdecl",
      "title": "Linux i386․ C արգումենտները stack-ում",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "32-բիթանոց cdecl-ով կանչենք երկու unsigned int գումարող ֆունկցիա և ստանանք 42։",
      "blocks": [
        {
          "h": "Կանչվող կողմը՝ sum32.asm",
          "body": "Ֆունկցիայի մուտքին [ESP]-ում վերադարձի 4-բայթանոց հասցեն է։ Առաջին unsigned int-ը [ESP+4]-ում է, երկրորդը՝ [ESP+8]-ում։ Եթե հերթականությամբ PUSH անես նաև քո աշխատանքային ռեգիստրները, հաշվարկիր նոր շեղումները կամ օգտագործիր կայուն frame pointer։",
          "code": "bits 32\nsection .text\nglobal sum32\n\nsum32:\n    mov eax, [esp + 4]\n    add eax, [esp + 8]\n    ret"
        },
        {
          "h": "Կանչող կողմը՝ start32.asm",
          "body": "Արգումենտները տեղադրում ենք աջից ձախ։ Օրինակը CALL-ից առաջ ESP-ն հավասարեցնում է 16-ի։ Սովորական cdecl-ում արգումենտների տարածքն ազատում է կանչողը։ _start-ը ծրագիրը կանգնեցնում է i386 Linux-ի exit համակարգային կանչով։",
          "code": "bits 32\nsection .text\nglobal _start\nextern sum32\n\n_start:\n    and esp, -16\n    sub esp, 8          ; 8 բայթի արգումենտների համար հավասարեցում\n    push dword 22       ; b\n    push dword 20       ; a\n    call sum32\n    add esp, 16         ; արգումենտները և 8 բայթ լրացումը\n    mov ebx, eax        ; exit status\n    mov eax, 1          ; Linux i386 SYS_exit\n    int 0x80"
        },
        {
          "h": "ELF32 շղթան",
          "body": "NASM -f elf32 և ld -m elf_i386 ընտրում են 32-բիթանոց օբյեկտ և executable։ Այս նմուշի համար 32-բիթանոց libc պետք չէ։ Գործարկման համար հոսթը պետք է աջակցի i386 Linux բինարներին։ Եթե այն չի աջակցում, կարող ես կազմել ֆայլն ու ուսումնասիրել objdump-ով։",
          "code": "nasm -f elf32 sum32.asm -o sum32.o\nnasm -f elf32 start32.asm -o start32.o\nld -m elf_i386 -o demo32 start32.o sum32.o\n./demo32\necho $?                 # 42\nobjdump -d -Mintel demo32"
        }
      ],
      "question": "Եթե sum32-ի առաջին հրամանը դարձնենք push ebx, որտե՞ղ կլինի առաջին արգումենտը դրանից անմիջապես հետո։",
      "answer": "[ESP+8]-ում։ Նոր [ESP]-ը պահում է EBX-ի հին արժեքը, իսկ [ESP+4]-ը՝ վերադարձի հասցեն։ RET-ից առաջ պետք է վերականգնել EBX-ը։",
      "sources": [
        {
          "title": "NASM․ 32-բիթանոց C և ABI",
          "url": "https://www.nasm.us/doc/nasm11.html"
        },
        {
          "title": "NASM․ օբյեկտային ձևաչափեր",
          "url": "https://www.nasm.us/doc/nasm09.html"
        }
      ]
    },
    {
      "id": "win64-abi",
      "title": "Windows x64․ այլ ռեգիստրներ նույն ֆունկցիայի համար",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "Կարդանք Microsoft x64 ABI-ով գրված փոքր ֆունկցիան և համեմատենք Linux System V-ի հետ։",
      "blocks": [
        {
          "h": "Առաջին չորս դիրքերը",
          "body": "Windows x64-ում առաջին չորս ամբողջաթիվ կամ ցուցիչ արգումենտների դիրքերին համապատասխանում են RCX, RDX, R8, R9։ Կոտորակային արգումենտի XMM համարը որոշվում է իր դիրքով. f(int a, double b, int c, double d) ֆունկցիան ստանում է ECX, XMM1, R8D, XMM3։ System V AMD64 նույն նախատիպի համար օգտագործում է EDI, XMM0, ESI, XMM1։"
        },
        {
          "h": "Leaf ֆունկցիա՝ sum_win.asm",
          "body": "Այս ֆունկցիան ուրիշ ֆունկցիա չի կանչում և օգտագործում է միայն ժամանակավոր ռեգիստրներ։ NASM-ի win64 ձևաչափը ստեղծում է 64-բիթանոց COFF օբյեկտ, որը Windows-ի linker-ը կարող է միացնել PE ծրագրին։",
          "code": "bits 64\nsection .text\nglobal sum_win\n\nsum_win:\n    lea eax, [rcx + rdx]\n    ret"
        },
        {
          "h": "Կանչող կողմի պայմանները",
          "body": "Սովորական կանչից առաջ Windows x64 կանչողը ապահովում է 32 բայթ shadow space, նույնիսկ երկարգումենտ կանչի դեպքում, և պահպանում է stack-ի 16-բայթանոց հավասարեցումը։ Windows-ում XMM6–XMM15-ի ստորին 128 բիթը callee-saved է. System V-ում այս XMM ռեգիստրներն ընդհանուր առմամբ caller-saved են։"
        },
        {
          "h": "Փորձարկում Windows-ում",
          "body": "Պահիր C կոդը որպես main_win.c և հրամանները կատարիր MSVC-ի x64 Developer Command Prompt-ում։ Ակնկալվող տպումը 42 է։",
          "code": "#include \u003cstdio.h>\nunsigned sum_win(unsigned a, unsigned b);\nint main(void) {\n    printf(\"%u\\n\", sum_win(20, 22));\n    return 0;\n}\n\n// x64 Developer Command Prompt\n// nasm -f win64 sum_win.asm -o sum_win.obj\n// cl /nologo main_win.c sum_win.obj /Fe:demo.exe\n// demo.exe"
        }
      ],
      "question": "Windows x64 ֆունկցիայի առաջին արգումենտը int է, երկրորդը՝ double։ Երկրորդը XMM0-ո՞վ է գալիս, թե՞ XMM1-ով։",
      "answer": "XMM1-ով։ Windows x64-ում առաջին չորս արգումենտների դիրքերն են ընտրում ռեգիստրի համարը։",
      "sources": [
        {
          "title": "Microsoft․ x64 calling convention",
          "url": "https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention"
        },
        {
          "title": "Microsoft․ x64 register usage",
          "url": "https://learn.microsoft.com/en-us/cpp/build/x64-software-conventions"
        },
        {
          "title": "NASM․ օբյեկտային ձևաչափեր",
          "url": "https://www.nasm.us/doc/nasm09.html"
        }
      ]
    },
    {
      "id": "macos-macho",
      "title": "macOS x86-64․ Mach-O և արտաքին սիմվոլի անունը",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "Նույն պարզ գումարը կապենք C-ի հետ այն հարթակում, որտեղ արտաքին սիմվոլի անվան սկզբում ընդգծում է ավելանում։",
      "blocks": [
        {
          "h": "Գրելաձևը՝ sum_mac.asm",
          "body": "macOS-ի x86-64 C ABI-ով այս երկու unsigned արգումենտների ստորին 32 բիթերը EDI-ում և ESI-ում են։ C-ում sum_mac անունով ֆունկցիան այս Mach-O օբյեկտի սիմվոլների աղյուսակում կոչվում է _sum_mac։",
          "code": "bits 64\nsection .text\nglobal _sum_mac\n\n_sum_mac:\n    lea eax, [rdi + rsi]\n    ret"
        },
        {
          "h": "C կողմը՝ main_mac.c",
          "body": "C նախատիպում գրում ես sum_mac. համակարգի գործիքներն ավելացնում են արտաքին սիմվոլի ընդգծումը։",
          "code": "#include \u003cstdio.h>\nunsigned sum_mac(unsigned a, unsigned b);\nint main(void) {\n    printf(\"%u\\n\", sum_mac(12, 30));\n    return 0;\n}"
        },
        {
          "h": "Ստուգում macOS-ի գործիքներով",
          "body": "Մեքենան պետք է կարողանա գործարկել x86-64 macOS բինարներ։ -arch x86_64 պարամետրը նաև C կողմի համար է ընտրում x86-64 ճարտարապետությունը։",
          "code": "nasm -f macho64 sum_mac.asm -o sum_mac.o\nfile sum_mac.o\nnm sum_mac.o             # ... T _sum_mac\nclang -arch x86_64 main_mac.c sum_mac.o -o demo\n./demo                   # 42"
        }
      ],
      "question": "Ինչո՞ւ NASM -f elf64-ով արտադրված sum_mac.o-ն խնդրահարույց կլինի macOS-ի սովորական linker-ի համար, նույնիսկ եթե հրամանների բայթերը ճիշտ են։",
      "answer": "Linker-ը սպասում է Mach-O օբյեկտի համապատասխան վերնագիր, բաժիններ, սիմվոլներ և relocation-ներ։ Միայն պրոցեսորի հրամանների բայթերով ֆայլի ձևաչափը չի որոշվում։",
      "sources": [
        {
          "title": "NASM․ օբյեկտային ձևաչափեր",
          "url": "https://www.nasm.us/doc/nasm09.html"
        },
        {
          "title": "Apple․ Mach-O Programming Topics",
          "url": "https://developer.apple.com/library/archive/documentation/DeveloperTools/Conceptual/MachOTopics/"
        },
        {
          "title": "NASM․ x86-64 C և ABI",
          "url": "https://www.nasm.us/doc/nasm13.html"
        }
      ]
    },
    {
      "id": "atomic-ticket",
      "title": "LOCK XADD․ եզակի հերթահամար երկու thread-ի համար",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "Հասկանանք՝ ինչու առանձին MOV–ADD–MOV քայլերը կարող են կորցնել թարմացում, և հաշվենք հերթահամարներն ատոմականորեն։",
      "blocks": [
        {
          "h": "Կորած թարմացումը",
          "body": "Երկու thread նույն counter-ից կարդում են 5։ Յուրաքանչյուրը գումարում է 1 և գրում 6։ Թեև երկու կանչ էլ ավարտվեց, արժեքը բարձրացավ միայն մեկով։ Բնական հավասարեցումը չի դարձնում երեք առանձին հրամաններից բաղկացած ամբողջ շարքը մեկ ատոմական գործողություն։"
        },
        {
          "h": "Մեկ ատոմական թարմացում",
          "body": "XADD-ը հիշողության արժեքը մեծացնում է RAX-ի արժեքով, իսկ հին արժեքը վերադարձնում է RAX-ում։ LOCK նախածանցը հիշողության այս read–modify–write-ը դարձնում է ատոմական։ .bss-ի counter-ը սկզբում զրո է, alignb 8-ը սահմանում է համահունչ 8-բայթանոց դիրք։",
          "code": "bits 64\ndefault rel\nsection .bss\nalignb 8\ncounter: resq 1\n\nsection .text\nglobal next_ticket\nnext_ticket:\n    mov eax, 1\n    lock xadd qword [counter], rax\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits"
        },
        {
          "h": "Ի՞նչ է երաշխավորված",
          "body": "Կանչերը վերադարձնում են 0, 1, 2, … տարբեր հերթահամարներ մինչև uint64_t-ի շրջապտույտը։ Թե կոնկրետ որ thread-ը որ արժեքն է ստանում, կախված է գործարկման հերթականությունից։ C կողմից կարող ես հայտարարել uint64_t next_ticket(void)։ Թեստում չորս pthread-ով 32 768 կանչ տվեցին 32 768 տարբեր համարներ։"
        }
      ],
      "question": "Եթե երկու thread-ը սկսեն միաժամանակ և counter-ը 0 է, կարո՞ղ են երկուսն էլ վերադարձնել 0։",
      "answer": "Այս LOCK XADD-ի դեպքում՝ ոչ։ Մեկը հիշողությունում 0 կհայտնաբերի և կդարձնի 1, մյուսը կստանա դրա հաջորդ արժեքը։",
      "sources": [
        {
          "title": "Intel․ Software Developer’s Manual",
          "url": "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html"
        }
      ]
    },
    {
      "id": "x87-register-stack",
      "title": "x87․ ինչ է ST0-ը և ինչ է անում FSTP-ը",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "Երկու double-ի գումարով հետևենք x87-ի ութ դիրք ունեցող ռեգիստրային stack-ին։",
      "blocks": [
        {
          "h": "Ռեգիստրային և հիշողության stack-երը",
          "body": "x87-ն ունի ութ 80-բիթանոց տվյալների ռեգիստր։ ST0-ը ընթացիկ գագաթն է, ST1-ը՝ հաջորդ դիրքը։ FLD-ն նոր դիրք է զբաղեցնում x87-ում։ Այդ գործողությունը չի փոխում պրոցեսորի RSP-ը։"
        },
        {
          "h": "Թվերին հետևենք՝ add_x87.asm",
          "body": "C նախատիպը void add_x87(const double *a, const double *b, double *out) է։ Երեք ցուցիչները գալիս են RDI, RSI, RDX-ով։ Եթե մուտքերդ 1.5 և 2.25 են, առաջին հրամանից հետո ST0=1.5, երկրորդից հետո՝ 3.75, վերջում *out=3.75։",
          "code": "bits 64\nsection .text\nglobal add_x87\n\nadd_x87:\n    fld qword [rdi]     ; ST0 = *a\n    fadd qword [rsi]    ; ST0 = *a + *b\n    fstp qword [rdx]    ; *out = (double)ST0, ապա pop\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits"
        },
        {
          "h": "Ինչո՞ւ է վերջում P",
          "body": "FSTP-ը արդյունքը պահում է qword հիշողության մեջ որպես 64-բիթանոց double և հանում x87-ի գագաթից։ FST-ը չէր դատարկի դիրքը։ Միջանկյալ x87 արդյունքի ճշգրտությունը և վերջնական նեղացումը երբեմն կարող են թվային տարբերություն առաջացնել SSE2 double հաշվարկի համեմատ։ Սովորական System V AMD64 double վերադարձի համար ընդունված ռեգիստրը XMM0-ն է, իսկ այստեղ արդյունքը փոխանցվում է ցուցիչով։"
        }
      ],
      "question": "Եթե FSTP-ն փոխարինես FST-ով և ֆունկցիան բազմիցս կանչես նույն thread-ում, ի՞նչը կսկսի կուտակվել։",
      "answer": "Յուրաքանչյուր կանչից հետո x87-ի stack-ում կմնա ևս մեկ զբաղված դիրք։ Վերջում նոր FLD-ի համար դատարկ դիրք չի լինի։",
      "sources": [
        {
          "title": "Intel․ Software Developer’s Manual",
          "url": "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html"
        },
        {
          "title": "NASM․ x86-64 C և ABI",
          "url": "https://www.nasm.us/doc/nasm13.html"
        }
      ]
    },
    {
      "id": "elf64-got",
      "title": "ELF64 shared library․ արտաքին փոփոխականը GOT-ի միջոցով",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "Մի գրադարանի ֆունկցիայից կարդանք ծրագրում սահմանված գլոբալ փոփոխականը՝ թողնելով, որ վերջնական հասցեն որոշի dynamic linker-ը։",
      "blocks": [
        {
          "h": "Գրադարանի կոդը՝ getter.asm",
          "body": "Global Offset Table-ը պահում է հասցեներ։ Այստեղ ext_count-ը սահմանված է մեկ այլ ELF օբյեկտում։ Առաջին MOV-ը համապատասխան GOT վանդակից կարդում է ext_count-ի հասցեն, երկրորդը՝ այդ հասցեում գտնվող unsigned արժեքը։",
          "code": "bits 64\ndefault rel\nsection .text\nglobal read_external:function\nextern ext_count\n\nread_external:\n    mov rax, [rel ext_count wrt ..got]\n    mov eax, [rax]\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits"
        },
        {
          "h": "Գործարկվող ծրագիրը՝ gotmain.c",
          "body": "Ծրագիրն ապահովում է գրադարանին անհրաժեշտ ext_count սիմվոլը։ Փոփոխականը փոխելուց հետո read_external-ը տեսնում է նոր արժեքը։",
          "code": "#include \u003cstdio.h>\nunsigned ext_count = 42;\nunsigned read_external(void);\n\nint main(void) {\n    printf(\"%u\\n\", read_external());\n    ext_count = 7;\n    printf(\"%u\\n\", read_external());\n    return 0;\n}"
        },
        {
          "h": "Դիտենք relocation-ը և միացնենք",
          "body": "readelf-ի ելքում գտիր R_X86_64_GOTPCREL-ն ու ext_count-ը։ --export-dynamic-ը թույլ է տալիս, որ executable-ն իր արտաքին սիմվոլները տրամադրի dynamic linker-ին։ Մեկական չակերտները թույլ են տալիս $ORIGIN-ը shell-ից անփոփոխ հասցնել linker-ին։",
          "code": "nasm -f elf64 getter.asm -o getter.o\nreadelf -Wr getter.o\ncc -shared getter.o -o libgetter.so\ncc gotmain.c -L. -lgetter -Wl,--export-dynamic -Wl,-rpath,'$ORIGIN' -o gotdemo\n./gotdemo               # առանձին տողերում՝ 42 և 7"
        }
      ],
      "question": "Ինչո՞ւ օրինակն օգտագործեց երկու MOV, թեև C կողմում ընդամենը մեկ unsigned արժեք ենք կարդում։",
      "answer": "Առաջին հիշողության ընթերցումը տվյալ օբյեկտի հասցեն է վերցնում GOT-ից։ Երկրորդը այդ հասցեով կարդում է 4-բայթանոց տվյալը։",
      "sources": [
        {
          "title": "NASM․ օբյեկտային ձևաչափեր",
          "url": "https://www.nasm.us/doc/nasm09.html"
        },
        {
          "title": "NASM․ x86-64 C և ABI",
          "url": "https://www.nasm.us/doc/nasm13.html"
        }
      ]
    },
    {
      "id": "assembler-diagnostics",
      "title": "Կարդալ NASM-ի երեք իրական սխալ և նկատել մեկ անսպասելի չափ",
      "module": "Ռեժիմներ, հարթակներ և ընդլայնված թեմաներ",
      "summary": "Ասեմբլերի ախտորոշումից գտիր սխալ օպերանդը կամ հասցեի կառուցվածքը։ Վերջում ստուգիր նաև հաջողությամբ հավաքված կոդի բայթերը։",
      "blocks": [
        {
          "h": "invalid combination of opcode and operands",
          "body": "MOV-ի սովորական ձևերը միաժամանակ երկու բացահայտ հիշողության օպերանդ չեն ընդունում։ Եթե ուզում ես 4 բայթ պատճենել, վերցրու 32-բիթանոց ժամանակավոր ռեգիստր։",
          "code": "; սխալ՝ mov [rdi], [rsi]\nmov eax, [rsi]\nmov [rdi], eax"
        },
        {
          "h": "cannot use high byte register in this instruction",
          "body": "R8B-ին դիմելու համար պետք է REX։ Այդ կոդավորմամբ AH ռեգիստրը հասանելի չէ։ Եթե քո նպատակը պարզապես բայթ պատճենելն է, օգտագործիր AL նպատակակետ։ Իսկ եթե իսկապես պետք է փոխել հենց AH-ը, նախ վերցրու ազատ ժամանակավոր low-byte ռեգիստր, օրինակ՝ DL, և նոր պատճենիր AH։",
          "code": "; սխալ՝ mov ah, r8b\nmov al, r8b            ; երբ նպատակակետը կարող է լինել AL\n\n; երբ պարտադիր է AH-ը և DL-ն ազատ է\nmov dl, r8b\nmov ah, dl"
        },
        {
          "h": "invalid 64-bit effective address",
          "body": "[RDI + RSI*3] գրելաձևում 3-ը չի կոդավորվում որպես SIB մասշտաբ։ Սարքավորումը մեկ հրամանում ընդունում է 1, 2, 4 կամ 8։ Ստեղծիր 3·RSI միջանկյալ արժեք, ապա օգտագործիր որպես ինդեքս։ Նկատիր, որ միայն [RSI*3] գրառումը NASM-ը կարող է փոխակերպել [RSI + RSI*2] ձևի։",
          "code": "; սխալ՝ mov eax, [rdi + rsi*3]\nlea rcx, [rsi + rsi*2]\nmov eax, [rdi + rcx]"
        },
        {
          "h": "Հավաքվեց, բայց քանի՞ բայթ գրեց",
          "body": "Ստուգված NASM 3.02 տարբերակում BITS 64-ի այս կոնկրետ mov [rdi], 1 տողը հավաքվում է որպես մեկ բայթի գրառում։ Երկրորդ տողն ակնհայտորեն նշանակում է 4 բայթի գրառում։ Եթե կոդում հաջորդ քայլը 32-բիթանոց ընթերցում է, տարբերությունը կարող է երևալ որպես հիշողության հին վերին բայթեր։",
          "code": "mov [rdi], 1          ; C6 07 01\nmov dword [rdi], 1    ; C7 07 01 00 00 00"
        }
      ],
      "question": "Ինչի՞ց սկսես, երբ գրված թիվը ճիշտ է, բայց GDB-ում DWORD ընթերցումը վերադարձնում է անսպասելի մեծ արժեք։",
      "answer": "Ստուգիր հենց գրառման լայնությունը և հիշողության չորս առանձին բայթերը։ Օրինակ՝ GDB-ի x/4bx հրամանը և objdump-ի disassembly-ն օգնում են տեսնել՝ byte էր գրվել, թե dword։",
      "sources": [
        {
          "title": "NASM․ օպերանդներ և հասցեներ",
          "url": "https://www.nasm.us/doc/nasm03.html"
        },
        {
          "title": "NASM․ BITS և DEFAULT",
          "url": "https://www.nasm.us/doc/nasm08.html"
        },
        {
          "title": "NASM․ հրամանների թույլատրելի օպերանդներ",
          "url": "https://www.nasm.us/doc/nasmaf.html"
        }
      ]
    }
  ],
  "practice": {
    "examples": [
      {
        "id": "add32",
        "title": "Երկու թվի գումար",
        "topic": "Թվաբանություն",
        "summary": "Երկու 32-բիթանոց unsigned արժեքների գումարը վերադարձնենք C-ին։",
        "c": "#include \u003cstdint.h>\nuint32_t add32(uint32_t a, uint32_t b) {\n    return a + b;\n}",
        "asm": "bits 64\nsection .text\nglobal add32\n\nadd32:\nmov eax, edi       ; a\nadd eax, esi       ; a + b\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "add32(40, 2) → 42, իսկ add32(UINT32_MAX, 1) → 0։",
        "notes": [
          "EDI և ESI անուններով վերցնում ենք արգումենտների ստորին 32 բիթերը։",
          "uint32_t-ի արդյունքը հաշվվում է modulo 2³². արտահոսած բիթը չի մտնում վերադարձվող արժեքի մեջ։"
        ],
        "build": "nasm -f elf64 add32.asm -o add32.o\ncc -std=c11 -O2 -ffp-contract=off main.c add32.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nuint32_t add32(uint32_t a, uint32_t b);\n\nint main(void) {\n    assert(add32(40,2)==42);\n    assert(add32(UINT32_MAX,1)==0);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "larger_i64",
        "title": "Երկու նշանով թվերից մեծը",
        "topic": "Պայմաններ",
        "summary": "Գրենք max ֆունկցիա մեկ համեմատությամբ և պայմանական տեղափոխումով։",
        "c": "#include \u003cstdint.h>\nint64_t larger_i64(int64_t a, int64_t b) {\n    return a >= b ? a : b;\n}",
        "asm": "bits 64\nsection .text\nglobal larger_i64\n\nlarger_i64:\nmov rax, rdi       ; արդյունքն առայժմ a է\ncmp rdi, rsi\ncmovl rax, rsi     ; եթե a \u003c b (signed), ընտրիր b\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "larger_i64(-5, 2) → 2, larger_i64(-2, -4) → -2։",
        "notes": [
          "CMOVL-ը CMP-ից հետո օգտագործում է SF և OF դրոշները։",
          "Առանց նշանի համեմատության դեպքում համապատասխան պայմանը CMOVB-ն է։"
        ],
        "build": "nasm -f elf64 larger_i64.asm -o larger_i64.o\ncc -std=c11 -O2 -ffp-contract=off main.c larger_i64.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nint64_t larger_i64(int64_t a, int64_t b);\n\nint main(void) {\n    assert(larger_i64(-5,2)==2 && larger_i64(-2,-4)==-2);\n    assert(larger_i64(INT64_MIN,INT64_MAX)==INT64_MAX && larger_i64(7,7)==7);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "element_u32",
        "title": "Զանգվածի i-րդ տարրը",
        "topic": "Հիշողություն",
        "summary": "C-ի p[i] գրառումը վերածենք բազային հասցեի և մասշտաբավորված ինդեքսի։",
        "c": "#include \u003cstddef.h>\n#include \u003cstdint.h>\nuint32_t element_u32(const uint32_t *p, size_t i) {\n    return p[i];\n}",
        "asm": "bits 64\nsection .text\nglobal element_u32\n\nelement_u32:\nmov eax, [rdi + rsi*4]\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "Եթե a = {4, 25, 100}, ապա element_u32(a, 1) → 25։",
        "notes": [
          "Բազմապատկիչը 4 է, քանի որ uint32_t-ի չափը 4 բայթ է։",
          "p-ն պետք է ցույց տա ընթերցելի զանգված, իսկ i-ն լինի դրա սահմաններում։"
        ],
        "build": "nasm -f elf64 element_u32.asm -o element_u32.o\ncc -std=c11 -O2 -ffp-contract=off main.c element_u32.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nuint32_t element_u32(const uint32_t *p, size_t i);\n\nint main(void) {\n    const uint32_t a[]={4,25,100,UINT32_MAX};\n    assert(element_u32(a,0)==4 && element_u32(a,1)==25 && element_u32(a,3)==UINT32_MAX);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "quot_rem",
        "title": "Բաժանում՝ երկու արդյունքով",
        "topic": "Թվաբանություն",
        "summary": "Քանորդը վերադարձնենք RAX-ով, իսկ մնացորդը գրենք կանչողի տված հասցեում։",
        "c": "#include \u003cstdint.h>\nuint64_t quot_rem(uint64_t n, uint64_t d, uint64_t *r) {\n    *r = n % d;\n    return n / d;\n}",
        "asm": "bits 64\nsection .text\nglobal quot_rem\n\nquot_rem:\nmov rcx, rdx       ; պահիր r հասցեն\nmov rax, rdi       ; բաժանելիի ստորին կես\nxor edx, edx       ; բաժանելիի վերին կես = 0\ndiv rsi            ; RAX = քանորդ, RDX = մնացորդ\nmov [rcx], rdx\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "quot_rem(29, 6, &r) → 4, իսկ r → 5։",
        "notes": [
          "Պահանջվում է d ≠ 0 և գրելու համար վավեր r հասցե։",
          "DIV-ին պետք է RDX:RAX զույգը։ Դրա համար r ցուցիչը պահում ենք նախքան RDX-ը զրոյացնելը։"
        ],
        "build": "nasm -f elf64 quot_rem.asm -o quot_rem.o\ncc -std=c11 -O2 -ffp-contract=off main.c quot_rem.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nuint64_t quot_rem(uint64_t n, uint64_t d, uint64_t *r);\n\nint main(void) {\n    uint64_t r=99;\n    assert(quot_rem(29,6,&r)==4 && r==5);\n    assert(quot_rem(UINT64_MAX,1,&r)==UINT64_MAX && r==0);\n    assert(quot_rem(4,7,&r)==0 && r==4);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "sum_u32",
        "title": "Գումարել զանգվածի տարրերը",
        "topic": "Ցիկլեր",
        "summary": "32-բիթանոց տարրերն ընթերցենք հերթով և գումարենք 64-բիթանոց կուտակիչում։",
        "c": "#include \u003cstddef.h>\n#include \u003cstdint.h>\nuint64_t sum_u32(const uint32_t *p, size_t n) {\n    uint64_t total = 0;\n    for (size_t i = 0; i \u003c n; ++i)\n        total += p[i];\n    return total;\n}",
        "asm": "bits 64\nsection .text\nglobal sum_u32\n\nsum_u32:\n    xor eax, eax       ; total = 0\n    test rsi, rsi\n    jz .done\n.loop:\n    mov edx, [rdi]     ; RDX-ը ստանում է uint32_t-ի արժեքը\n    add rax, rdx\n    add rdi, 4\n    dec rsi\n    jnz .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "{10, 20, 30} → 60։ Դատարկ զանգվածի համար վերադարձվում է 0։",
        "notes": [
          "RDI-ն յուրաքանչյուր քայլից հետո անցնում է 4 բայթ առաջ։",
          "MOV EDX, [RDI] հրամանը զրոյացնում է RDX-ի վերին 32 բիթը։"
        ],
        "build": "nasm -f elf64 sum_u32.asm -o sum_u32.o\ncc -std=c11 -O2 -ffp-contract=off main.c sum_u32.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nuint64_t sum_u32(const uint32_t *p, size_t n);\n\nint main(void) {\n    uint32_t a[]={10,20,30}, b[]={UINT32_MAX,1};\n    assert(sum_u32(a,3)==60 && sum_u32(NULL,0)==0);\n    assert(sum_u32(b,2)==UINT64_C(4294967296));\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "cstr_len",
        "title": "Գտնել C տողի երկարությունը",
        "topic": "Հիշողություն",
        "summary": "Բայթ առ բայթ քայլենք մինչև ավարտող զրոն և հաշվենք տողի երկարությունը։",
        "c": "#include \u003cstddef.h>\nsize_t cstr_len(const char *s) {\n    size_t n = 0;\n    while (s[n] != 0)\n        ++n;\n    return n;\n}",
        "asm": "bits 64\nsection .text\nglobal cstr_len\n\ncstr_len:\n    xor eax, eax\n.loop:\n    cmp byte [rdi + rax], 0\n    je .done\n    inc rax\n    jmp .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "cstr_len(\"NASM\") → 4, cstr_len(\"\") → 0։",
        "notes": [
          "Պահանջվում է ընթերցելի, զրոյով ավարտվող տող։",
          "Արդյունքը բայթերի քանակն է․ UTF-8 տեքստում մեկ տառը կարող է զբաղեցնել մի քանի բայթ։"
        ],
        "build": "nasm -f elf64 cstr_len.asm -o cstr_len.o\ncc -std=c11 -O2 -ffp-contract=off main.c cstr_len.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nsize_t cstr_len(const char *s);\n\nint main(void) {\n    assert(cstr_len(\"NASM\")==4 && cstr_len(\"\")==0);\n    const char s[]={'a',0,'b',0}; assert(cstr_len(s)==1);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "ones64",
        "title": "Հաշվել միավոր բիթերը",
        "topic": "Բիթեր",
        "summary": "Յուրաքանչյուր քայլով մաքրենք ամենացածր դիրքի մեկ բիթը։",
        "c": "#include \u003cstdint.h>\nunsigned ones64(uint64_t x) {\n    unsigned n = 0;\n    while (x != 0) {\n        x &= x - 1;\n        ++n;\n    }\n    return n;\n}",
        "asm": "bits 64\nsection .text\nglobal ones64\n\nones64:\n    xor eax, eax\n    test rdi, rdi\n    jz .done\n.loop:\n    lea rdx, [rdi - 1]\n    inc eax\n    and rdi, rdx\n    jnz .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "ones64(0b10110000) → 3, ones64(UINT64_MAX) → 64։",
        "notes": [
          "x & (x − 1) մաքրում է x-ի ամենաաջ մեկ բիթը։",
          "JNZ-ն այստեղ ստուգում է հենց AND-ի արդյունքը։ Ցիկլի քայլերի քանակը հավասար է միավոր բիթերի քանակին։"
        ],
        "build": "nasm -f elf64 ones64.asm -o ones64.o\ncc -std=c11 -O2 -ffp-contract=off main.c ones64.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nunsigned ones64(uint64_t x);\n\nint main(void) {\n    assert(ones64(0)==0 && ones64(0xb0)==3 && ones64(UINT64_MAX)==64);\n    assert(ones64(UINT64_C(1)\u003c\u003c63)==1);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "lerp64",
        "title": "Գծային ինտերպոլացիա",
        "topic": "Կոտորակային թվեր",
        "summary": "Երեք double արժեք փոխանցենք XMM ռեգիստրներով և հաշվենք a + (b − a) × t։",
        "c": "double lerp64(double a, double b, double t) {\n    return a + (b - a) * t;\n}",
        "asm": "bits 64\nsection .text\nglobal lerp64\n\nlerp64:\nsubsd xmm1, xmm0   ; b - a\nmulsd xmm1, xmm2   ; (b - a) * t\naddsd xmm0, xmm1   ; արդյունքը վերադարձվում է XMM0-ի ստորին մասում\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "lerp64(10.0, 18.0, 0.25) → 12.0։",
        "notes": [
          "SD վերջածանցը մեկ 64-բիթանոց double-ի գործողություն է։",
          "C և NASM տարբերակները նույն կլորացման քայլերով համեմատելու համար C կոդը հավաքիր առանց FMA միավորման, օրինակ՝ -ffp-contract=off։"
        ],
        "build": "nasm -f elf64 lerp64.asm -o lerp64.o\ncc -std=c11 -O2 -ffp-contract=off main.c lerp64.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\ndouble lerp64(double a, double b, double t);\n\nint main(void) {\n    assert(lerp64(10,18,.25)==12 && lerp64(-2,8,0)==-2 && lerp64(1,5,1)==5);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "add4f",
        "title": "Չորս float մեկ SIMD քայլով",
        "topic": "SIMD",
        "summary": "Երկու վեկտոր կարդանք, չորս զույգ float գումարենք և արդյունքը գրենք հիշողության մեջ։",
        "c": "void add4f(const float a[4], const float b[4], float out[4]) {\n    float tmp[4];\n    for (int i = 0; i \u003c 4; ++i)\n        tmp[i] = a[i] + b[i];\n    for (int i = 0; i \u003c 4; ++i)\n        out[i] = tmp[i];\n}",
        "asm": "bits 64\nsection .text\nglobal add4f\n\nadd4f:\nmovups xmm0, [rdi]\nmovups xmm1, [rsi]\naddps xmm0, xmm1\nmovups [rdx], xmm0\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "{1, 2, 3, 4} + {10, 20, 30, 40} → {11, 22, 33, 44}։",
        "notes": [
          "Յուրաքանչյուր ցուցիչի համար պետք է հասանելի լինի առնվազն 4 float։ MOVUPS-ը 16-բայթանոց հավասարեցում չի պահանջում։",
          "Երկու մուտքերը կարդում ենք մինչև որևէ արդյունք գրելն այնպես, որ աշխատանքը ճիշտ լինի նաև համընկնող զանգվածների դեպքում։"
        ],
        "build": "nasm -f elf64 add4f.asm -o add4f.o\ncc -std=c11 -O2 -ffp-contract=off main.c add4f.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nvoid add4f(const float a[4], const float b[4], float out[4]);\n\nint main(void) {\n    float a[]={1,2,3,4,0}, b[]={10,20,30,40}, c[4];\n    add4f(a,b,c);\n    assert(c[0]==11 && c[1]==22 && c[2]==33 && c[3]==44);\n    add4f(a,b,a+1); assert(a[1]==11 && a[2]==22 && a[3]==33 && a[4]==44);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "first_index",
        "title": "Երկուական որոնում",
        "topic": "Ալգորիթմներ",
        "summary": "Գտնենք ստորին սահմանը՝ աճման կարգով դասավորված զանգվածի առաջին ինդեքսը, որի տարրը փոքր չէ x-ից։",
        "c": "#include \u003cstddef.h>\n#include \u003cstdint.h>\nsize_t first_index(const int32_t *a, size_t n, int32_t x) {\n    size_t lo = 0, hi = n;\n    while (lo \u003c hi) {\n        size_t mid = lo + (hi - lo) / 2;\n        if (a[mid] \u003c x)\n            lo = mid + 1;\n        else\n            hi = mid;\n    }\n    return lo;\n}",
        "asm": "bits 64\nsection .text\nglobal first_index\n\nfirst_index:\n    xor eax, eax       ; lo = 0, hi = RSI\n.loop:\n    cmp rax, rsi\n    jae .done\n    mov rcx, rsi\n    sub rcx, rax\n    shr rcx, 1\n    add rcx, rax       ; mid = lo + (hi - lo) / 2\n    cmp dword [rdi + rcx*4], edx\n    jl .right          ; a[mid] և x նշանով են\n    mov rsi, rcx\n    jmp .loop\n.right:\n    lea rax, [rcx + 1]\n    jmp .loop\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "{-3, 1, 1, 8} զանգվածում x=1 → 1, x=5 → 3, x=9 → 4։",
        "notes": [
          "Ցիկլի որոնման միջակայքը [lo, hi) է։ Եթե բոլոր թվերը փոքր են x-ից, արդյունքը n է։",
          "Ինդեքսները size_t են, ուստի սահմանների համեմատության համար JAE է։ Տվյալները int32_t են, ուստի դրանց համեմատության համար JL է։"
        ],
        "build": "nasm -f elf64 first_index.asm -o first_index.o\ncc -std=c11 -O2 -ffp-contract=off main.c first_index.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nsize_t first_index(const int32_t *a, size_t n, int32_t x);\n\nint main(void) {\n    int32_t a[]={-3,1,1,8};\n    assert(first_index(a,4,1)==1 && first_index(a,4,5)==3 && first_index(a,4,9)==4);\n    assert(first_index(a,4,-10)==0 && first_index(NULL,0,1)==0);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "apply_two",
        "title": "Կանչել C ֆունկցիան երկու անգամ",
        "topic": "Ֆունկցիաներ և ABI",
        "summary": "Փոխանցված ֆունկցիայի ցուցիչով հաշվենք f(x) + f(y)՝ պահպանելով մեզ դեռ պետք եկող արժեքները։",
        "c": "#include \u003cstdint.h>\nuint64_t apply_two(uint64_t x, uint64_t y, uint64_t (*f)(uint64_t)) {\n    uint64_t a = f(x);\n    return a + f(y);\n}",
        "asm": "bits 64\nsection .text\nglobal apply_two\n\napply_two:\npush rbx\npush r12\npush r13\nmov r12, rdx       ; f\nmov r13, rsi       ; y\ncall r12           ; RDI արդեն x է\nmov rbx, rax       ; f(x)\nmov rdi, r13\ncall r12           ; f(y)\nadd rax, rbx\npop r13\npop r12\npop rbx\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "Եթե f(x) = x × x, ապա apply_two(3, 4, f) → 25։",
        "notes": [
          "RBX, R12 և R13 ռեգիստրների հին արժեքները պահում ու վերադարձնում ենք։",
          "System V AMD64-ում մուտքի պահին RSP mod 16 = 8։ Երեք 8-բայթանոց PUSH-ից հետո այն 0 է, ինչպես պահանջվում է այս CALL-երից առաջ։"
        ],
        "build": "nasm -f elf64 apply_two.asm -o apply_two.o\ncc -std=c11 -O2 -ffp-contract=off main.c apply_two.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n\nuint64_t apply_two(uint64_t x, uint64_t y, uint64_t (*f)(uint64_t));\n\nstatic uint64_t square(uint64_t x) { return x*x; }\nstatic unsigned called;\nstatic uint64_t trace[2];\nstatic uint64_t track(uint64_t x) { trace[called++] = x; return x; }\n\nint main(void) {\n    assert(apply_two(3,4,square)==25);\n    called=0; assert(apply_two(1,2,track)==3 && called==2 && trace[0]==1 && trace[1]==2);\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "copy_overlap",
        "title": "Պատճենել համընկնող հիշողությունը",
        "topic": "Տողային հրամաններ",
        "summary": "memmove-ի նման պատճենենք n բայթ։ Երբ նպատակակետն աղբյուրից վերև է, հետընթաց պատճենումը պահպանում է չկարդացված բայթերը։",
        "c": "#include \u003cstddef.h>\n#include \u003cstring.h>\nvoid *copy_overlap(void *dst, const void *src, size_t n) {\n    return memmove(dst, src, n);\n}",
        "asm": "bits 64\nsection .text\nglobal copy_overlap\n\ncopy_overlap:\n    mov rax, rdi       ; վերադարձվող dst\n    mov rcx, rdx       ; REP-ի հաշվիչը\n    test rcx, rcx\n    jz .done\n    cmp rdi, rsi\n    jbe .forward\n    lea rdi, [rdi + rcx - 1]\n    lea rsi, [rsi + rcx - 1]\n    std                ; RSI/RDI՝ դեպի փոքր հասցեներ\n    rep movsb\n    cld                ; ABI-ն պահանջում է DF = 0\n    ret\n.forward:\n    rep movsb\n.done:\n    ret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "char s[] = \"ABCDE\"; copy_overlap(s+1, s, 4); → s-ը դառնում է \"AABCD\"։",
        "notes": [
          "MOVSB-ն աշխատում է RSI աղբյուրով և RDI նպատակակետով, REP-ը կրկնում է RCX անգամ։",
          "Ֆունկցիայի մուտքին System V ABI-ն երաշխավորում է մաքրված DF։ Եթե ինքներս միացնում ենք այն STD-ով, վերադարձից առաջ մաքրում ենք CLD-ով։"
        ],
        "build": "nasm -f elf64 copy_overlap.asm -o copy_overlap.o\ncc -std=c11 -O2 -ffp-contract=off main.c copy_overlap.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n#include \u003cstring.h>\n\nvoid *copy_overlap(void *dst, const void *src, size_t n);\n\nint main(void) {\n    char s[]=\"ABCDE\", t[]=\"ABCDE\";\n    assert(copy_overlap(s+1,s,4)==s+1 && !strcmp(s,\"AABCD\"));\n    assert(copy_overlap(t,t+1,4)==t && !strcmp(t,\"BCDEE\"));\n    assert(copy_overlap(t,t,0)==t && !strcmp(t,\"BCDEE\"));\n    puts(\"OK\");\n    return 0;\n}\n"
      },
      {
        "id": "raw_write",
        "title": "Գրել Linux syscall-ով",
        "topic": "Linux syscall",
        "summary": "Գրենք բուֆերի բայթերը ֆայլի դեսկրիպտորի մեջ՝ պահպանելով ուղիղ syscall-ի արդյունքի պայմանագիրը։",
        "c": "#include \u003cerrno.h>\n#include \u003cstddef.h>\n#include \u003cunistd.h>\nlong raw_write(int fd, const void *p, size_t n) {\n    ssize_t result = write(fd, p, n);\n    return result \u003c 0 ? -errno : result;\n}",
        "asm": "bits 64\nsection .text\nglobal raw_write\n\nraw_write:\nmov eax, 1         ; x86-64 Linux համակարգում SYS_write = 1\nsyscall            ; RDI = fd, RSI = p, RDX = n\nret\n\nsection .note.GNU-stack noalloc noexec nowrite progbits",
        "result": "raw_write(1, \"Hi\\n\", 3) հաջող ամբողջական գրառման դեպքում գրում է Hi և վերադարձնում 3։",
        "notes": [
          "Նույն երեք արգումենտների դիրքերը C ABI-ում և x86-64 Linux syscall ABI-ում համընկնում են։ SYSCALL-ը փոխում է RCX և R11։",
          "Kernel-ը կարող է վերադարձնել գրված բայթերի ավելի փոքր քանակ կամ բացասական սխալի համար։ C օրինակը համադրում է վերադարձվող թվերը։ libc-ի errno-ն ու wrapper-ի այլ կողմնակի վարքը տարբեր են։"
        ],
        "build": "nasm -f elf64 raw_write.asm -o raw_write.o\ncc -std=c11 -O2 -ffp-contract=off main.c raw_write.o -o demo\n./demo",
        "driver": "#include \u003cassert.h>\n#include \u003cstddef.h>\n#include \u003cstdint.h>\n#include \u003cstdio.h>\n#include \u003cstring.h>\n#include \u003cunistd.h>\n#include \u003cerrno.h>\n\nlong raw_write(int fd, const void *p, size_t n);\n\nint main(void) {\n    int fds[2]; assert(pipe(fds)==0);\n    char buf[3]; assert(raw_write(fds[1],\"Hi\\n\",3)==3);\n    assert(read(fds[0],buf,3)==3 && !memcmp(buf,\"Hi\\n\",3));\n    close(fds[0]); close(fds[1]); assert(raw_write(-1,\"a\",1)==-EBADF);\n    puts(\"OK\");\n    return 0;\n}\n"
      }
    ],
    "exercises": [
      {
        "id": "low32",
        "title": "Գրառում EAX-ում",
        "topic": "Ռեգիստրներ",
        "prompt": "Այս երկու հրամաններից հետո ի՞նչ արժեք ունի ամբողջ RAX-ը։",
        "code": "mov rax, -1\nmov eax, 5",
        "options": [
          "0xFFFFFFFF00000005",
          "5",
          "0xFFFFFFFFFFFFFF05",
          "Գրելաձևն անթույլատրելի է"
        ],
        "answer": 1,
        "why": "64-բիթանոց ռեժիմում 32-բիթանոց ընդհանուր ռեգիստրի գրառումը զրոյացնում է վերևի 32 բիթը։"
      },
      {
        "id": "low8",
        "title": "Գրառում AH-ում",
        "topic": "Ռեգիստրներ",
        "prompt": "Որքա՞ն է AX-ը երկրորդ հրամանից հետո։",
        "code": "mov ax, 0x1234\nmov ah, 0xAB",
        "options": [
          "0x12AB",
          "0x00AB",
          "0xAB34",
          "0xAB12"
        ],
        "answer": 2,
        "why": "AH-ը AX-ի 15–8 բիթերն է։ Ստորին AL բայթը մնում է 0x34։"
      },
      {
        "id": "extend",
        "title": "Բացասական բայթի ընդլայնում",
        "topic": "Ռեգիստրներ",
        "prompt": "Հիշողության մեկ բայթը 0xFF է։ Ո՞ր տարբերակից հետո ամբողջ RAX-ը կպարունակի signed −1։",
        "code": "",
        "options": [
          "movzx eax, byte [rdi]",
          "mov eax, [rdi]",
          "movsx eax, byte [rdi]",
          "movsx rax, byte [rdi]"
        ],
        "answer": 3,
        "why": "RAX նպատակակետն ապահովում է, որ նշանը տարածվի բոլոր 64 բիթերին։ MOVSX EAX տարբերակը վերևի 32 բիթը կզրոյացնի՝ RAX-ը դարձնելով 0x00000000FFFFFFFF։"
      },
      {
        "id": "lea_value",
        "title": "Հասցե՞, թե՞ տվյալ",
        "topic": "Հիշողություն",
        "prompt": "RDI = 1000, RSI = 3։ Ի՞նչ արդյունք կտա LEA-ն, եթե [1012]-ում գրված է 88։",
        "code": "lea rax, [rdi + rsi*4]",
        "options": [
          "1012",
          "88",
          "1003",
          "4"
        ],
        "answer": 0,
        "why": "LEA-ն հաշվում է 1000 + 3·4։ Այս հրամանով այդ հասցեի հիշողությունը չի ընթերցվում։"
      },
      {
        "id": "array_scale",
        "title": "Զանգվածի քայլը",
        "topic": "Հիշողություն",
        "prompt": "RDI-ն ցույց է տալիս uint64_t զանգվածի սկիզբը, RSI-ն տարրի ինդեքսն է։ Ինչպե՞ս բեռնել a[i]-ն։",
        "code": "",
        "options": [
          "lea rax, [rdi + rsi*8]",
          "mov rax, [rdi + rsi*8]",
          "mov eax, [rdi + rsi*4]",
          "mov rax, [rdi + rsi]"
        ],
        "answer": 1,
        "why": "uint64_t տարրի չափը 8 բայթ է։ MOV-ը կարդում է հիշողությունը, իսկ LEA-ն նույն արտահայտությամբ կվերադարձներ միայն հասցեն։"
      },
      {
        "id": "movmem",
        "title": "Մեկ MOV-ի օպերանդները",
        "topic": "Հիշողություն",
        "prompt": "RSI-ն ցույց է տալիս 4-բայթանոց աղբյուրը, RDI-ն՝ նպատակակետը։ Ո՞ր տարբերակը պատճենում է բոլոր 4 բայթը սովորական MOV հրամաններով։",
        "code": "",
        "options": [
          "mov dword [rdi], dword [rsi]",
          "lea eax, [rsi]\nmov [rdi], eax",
          "mov eax, [rsi]\nmov [rdi], eax",
          "mov al, [rsi]\nmov [rdi], al"
        ],
        "answer": 2,
        "why": "Սովորական MOV-ի երկու բացահայտ օպերանդները չեն կարող միաժամանակ հիշողություն լինել։ EAX-ը միջանկյալ 32-բիթանոց պահոց է։"
      },
      {
        "id": "signedbranch",
        "title": "Նշանով համեմատություն",
        "topic": "Պայմաններ",
        "prompt": "EAX-ը −1 է, EBX-ը՝ 1։ CMP-ից հետո ո՞ր անցումը կհամապատասխանի C-ի signed a \u003c b պայմանին։",
        "code": "cmp eax, ebx",
        "options": [
          "jb smaller",
          "ja smaller",
          "je smaller",
          "jl smaller"
        ],
        "answer": 3,
        "why": "JL-ը ստուգում է SF ≠ OF։ Նույն 0xFFFFFFFF բիթերը որպես unsigned արժեք մեկնաբանելիս թիվը մեծ է 1-ից։"
      },
      {
        "id": "overflow",
        "title": "Carry կամ overflow",
        "topic": "Դրոշներ",
        "prompt": "Ի՞նչ են CF-ն ու OF-ը գործողությունից հետո։",
        "code": "mov al, 0x7F\nadd al, 1",
        "options": [
          "CF=0, OF=1",
          "CF=1, OF=0",
          "CF=1, OF=1",
          "CF=0, OF=0"
        ],
        "answer": 0,
        "why": "0x7F + 1 = 0x80 և 8-րդ բիթից փոխանցում չկա։ Signed 127 + 1 արդյունքը 8 բիթում չի տեղավորվում։"
      },
      {
        "id": "flag_test",
        "title": "TEST-ի արդյունքը",
        "topic": "Դրոշներ",
        "prompt": "AL = 0b00101000։ TEST հրամանից հետո ի՞նչ կլինի AL-ի և ZF-ի հետ։",
        "code": "test al, 0b00001000",
        "options": [
          "AL=8, ZF=0",
          "AL=0b00101000, ZF=0",
          "AL=0b00101000, ZF=1",
          "AL=0, ZF=1"
        ],
        "answer": 1,
        "why": "AND-ի ժամանակավոր արդյունքը 8 է, հետևաբար ZF=0։ TEST-ը արդյունք չի գրում AL-ում։"
      },
      {
        "id": "flags_preserve",
        "title": "Ո՞ր հրամանն է պահպանում CF-ը",
        "topic": "Դրոշներ",
        "prompt": "Ցանկանում ես EAX-ն ավելացնել 1-ով՝ նախորդ unsigned գործողության CF-ը պահպանելով։ Ո՞րը կընտրես։",
        "code": "",
        "options": [
          "add eax, 1",
          "sub eax, -1",
          "inc eax",
          "xor eax, 1"
        ],
        "answer": 2,
        "why": "INC-ը EAX-ն ավելացնում է մեկով և չի փոխում CF-ը։ XOR-ը նաև սովորական գումարում չէ։"
      },
      {
        "id": "loopcount",
        "title": "Ցիկլի հաշվիչը",
        "topic": "Ցիկլեր",
        "prompt": "Տրված կոդի վերջում ի՞նչ արժեք կլինի EAX-ում։",
        "code": "mov ecx, 3\nxor eax, eax\n.again:\n    add eax, ecx\n    dec ecx\n    jnz .again",
        "options": [
          "3",
          "0",
          "9",
          "6"
        ],
        "answer": 3,
        "why": "Գումարել ենք ECX-ի հաջորդական 3, 2 և 1 արժեքները։ Վերջին DEC-ից հետո ZF=1, ուստի անցումը չի կատարվում։"
      },
      {
        "id": "div_pair",
        "title": "Բաժանման արդյունքը",
        "topic": "Թվաբանություն",
        "prompt": "Ի՞նչ են պարունակում RAX ու RDX ռեգիստրները DIV-ից հետո։",
        "code": "mov eax, 23\nxor edx, edx\nmov ecx, 5\ndiv rcx",
        "options": [
          "RAX=4, RDX=3",
          "RAX=3, RDX=4",
          "RAX=4, RDX=0",
          "RAX=5, RDX=3"
        ],
        "answer": 0,
        "why": "DIV-ը RDX:RAX թիվը բաժանում է RCX-ի վրա։ 23 = 4·5 + 3, ուստի քանորդը 4 է, մնացորդը՝ 3։"
      },
      {
        "id": "idiv_prep",
        "title": "Նախապատրաստել IDIV-ը",
        "topic": "Թվաբանություն",
        "prompt": "RAX-ում signed −17 է, RCX-ում՝ 5։ Ի՞նչ գրել բացակայող տողում՝ 64-բիթանոց ճիշտ signed բաժանում ստանալու համար։",
        "code": "mov rax, -17\nmov ecx, 5\n; ...\nidiv rcx",
        "options": [
          "xor edx, edx",
          "cqo",
          "cdq",
          "mov rdx, rax"
        ],
        "answer": 1,
        "why": "CQO-ն RAX-ի նշանը տարածում է RDX:RAX ամբողջ զույգում։ Այս դեպքում քանորդը −3 է, մնացորդը՝ −2։"
      },
      {
        "id": "power2",
        "title": "Ստուգել երկուսի աստիճան",
        "topic": "Բիթեր",
        "prompt": "x-ը ոչ զրոյական uint64_t է։ Ո՞ր արտահայտությունն է ճիշտ միայն երկուսի աստիճանների համար։",
        "code": "",
        "options": [
          "(x | (x - 1)) == 0",
          "(x & 1) == 0",
          "(x & (x - 1)) == 0",
          "(x ^ 1) == 0"
        ],
        "answer": 2,
        "why": "x & (x−1) գործողությունն անջատում է ամենացածր միավոր բիթը։ Արդյունքը զրո է, երբ սկզբում եղել է ճիշտ մեկ միավոր բիթ։"
      },
      {
        "id": "sar_round",
        "title": "SAR-ի կլորացումը",
        "topic": "Բիթեր",
        "prompt": "Ի՞նչ signed արժեք կտա այս թվաբանական աջ տեղաշարժը։",
        "code": "mov eax, -3\nsar eax, 1",
        "options": [
          "−1",
          "1",
          "0",
          "−2"
        ],
        "answer": 3,
        "why": "SAR-ը պահպանում է նշանը և բաժանման համարժեքը կլորացնում է դեպի −∞։ C-ի signed ամբողջ բաժանումը կկլորացներ դեպի զրո։"
      },
      {
        "id": "fourth_arg",
        "title": "Չորրորդ արգումենտ",
        "topic": "Ֆունկցիաներ և ABI",
        "prompt": "Ի՞նչ ռեգիստրում է 4-րդ ամբողջաթիվ արգումենտը սովորական System V AMD64 C ֆունկցիայի մուտքին, եթե առաջին չորս արգումենտները բոլորը 64-բիթանոց ամբողջ թվեր են։",
        "code": "",
        "options": [
          "RCX",
          "R10",
          "RDX",
          "R8"
        ],
        "answer": 0,
        "why": "Հերթականությունն է RDI, RSI, RDX, RCX, R8, R9։ Ուղիղ Linux syscall-ի չորրորդ արգումենտի ռեգիստրը R10-ն է։"
      },
      {
        "id": "callee_saved",
        "title": "Արժեքը պահպանել CALL-ից հետո",
        "topic": "Ֆունկցիաներ և ABI",
        "prompt": "Ո՞ր ռեգիստրի արժեքը պարտավոր է պահպանել կանչվող System V AMD64 ֆունկցիան։",
        "code": "",
        "options": [
          "RAX",
          "R12",
          "R10",
          "RDI"
        ],
        "answer": 1,
        "why": "R12-ը callee-saved է։ Եթե քո ֆունկցիան է օգտագործում R12-ը, իր մուտքային R12-ն էլ պետք է վերականգնի։"
      },
      {
        "id": "align16",
        "title": "Stack-ի հավասարեցում",
        "topic": "Ֆունկցիաներ և ABI",
        "prompt": "Մուտքին RSP mod 16 = 8։ Կատարվել է մեկ push rbx։ Մյուս սովորական C ֆունկցիան ընդունում է միայն մեկ int, լրացուցիչ տեղ պետք չէ։ CALL-ից առաջ այս պահին ի՞նչ վիճակ է։",
        "code": "push rbx",
        "options": [
          "RSP mod 16 = 8, պետք է push ևս մեկ ռեգիստր",
          "RSP mod 16 = 8, CALL-ը միշտ ինքն է հավասարեցնում",
          "RSP mod 16 = 0, արդեն ճիշտ է",
          "RSP mod 16 = 4, քանի որ հրամանի երկարությունը 1 բայթ է"
        ],
        "answer": 2,
        "why": "64-բիթանոց PUSH RBX-ը RSP-ից հանում է 8։ Այս CALL-ի կետում պետք է RSP mod 16 = 0։"
      },
      {
        "id": "float_result",
        "title": "Double արդյունքի վերադարձ",
        "topic": "Կոտորակային թվեր",
        "prompt": "System V AMD64 ABI-ով սովորական double f(double a, double b) ֆունկցիան ո՞ր ռեգիստրում է վերադարձնում արդյունքը։",
        "code": "",
        "options": [
          "RAX",
          "RDX:RAX",
          "ST1",
          "XMM0-ի ստորին 64 բիթերում"
        ],
        "answer": 3,
        "why": "Սովորական double-ի արդյունքը փոխանցվում է XMM0-ի ստորին մասով։ Մուտքային a-ն և b-ն համապատասխանաբար XMM0 և XMM1 ռեգիստրներում են։"
      },
      {
        "id": "scalar_packed",
        "title": "ADDSS կամ ADDPS",
        "topic": "SIMD",
        "prompt": "Երկու XMM ռեգիստրներից յուրաքանչյուրում կա չորս float։ Ո՞ր հրամանն է գումարում համապատասխան չորս զույգերը։",
        "code": "",
        "options": [
          "addps xmm0, xmm1",
          "addss xmm0, xmm1",
          "addsd xmm0, xmm1",
          "paddd xmm0, xmm1"
        ],
        "answer": 0,
        "why": "PS-ը packed single է։ ADDSS-ն աշխատում է միայն ստորին float-ի հետ, իսկ PADDD-ն նույն բիթերը կմշակեր որպես ամբողջ թվեր։"
      },
      {
        "id": "unaligned",
        "title": "Չհավասարեցված բեռնում",
        "topic": "SIMD",
        "prompt": "Հասցեից առնվազն 16 բայթ հասանելի է, բայց հասցեն 16-ի բազմապատիկ լինել չի երաշխավորվում։ Ո՞ր հրամանն է հարմար չորս float բեռնելու համար։",
        "code": "",
        "options": [
          "movaps xmm0, [rdi]",
          "movups xmm0, [rdi]",
          "movss xmm0, [rdi]",
          "lea rax, [rdi]"
        ],
        "answer": 1,
        "why": "MOVUPS-ը բեռնում է բոլոր 16 բայթերը և 16-բայթանոց հավասարեցում չի պահանջում։ MOVSS-ը կբերեր միայն մեկ float։"
      },
      {
        "id": "strlen0",
        "title": "Տողի երկարության սահմանը",
        "topic": "Տողային հրամաններ",
        "prompt": "Որքա՞ն է ստորև բայթերի հաջորդականությունը որպես C տող կարդալիս երկարությունը։",
        "code": "s: db 'A', 'B', 0, 'C', 0",
        "options": [
          "5",
          "4",
          "2",
          "3"
        ],
        "answer": 2,
        "why": "Առաջին զրոյական բայթը ավարտում է C տողը և չի մտնում երկարության մեջ։"
      },
      {
        "id": "rep_df",
        "title": "MOVSB-ի ուղղությունը",
        "topic": "Տողային հրամաններ",
        "prompt": "Ո՞ր հրամանով պետք է ավարտել STD; REP MOVSB հաջորդականությունից հետո՝ սովորական System V AMD64 C կանչողին վերադառնալուց առաջ։",
        "code": "std\nrep movsb\n; ...\nret",
        "options": [
          "stc",
          "cmc",
          "cli",
          "cld"
        ],
        "answer": 3,
        "why": "STD-ն միացնում է ուղղության DF դրոշը։ ABI-ն պահանջում է վերադառնալ մաքրված DF-ով, և դրա համար ծառայում է CLD-ն։"
      },
      {
        "id": "syscall_regs",
        "title": "SYSCALL և ռեգիստրներ",
        "topic": "Linux syscall",
        "prompt": "Linux x86-64 ուղղակի syscall-ից հետո ստորև նշված ո՞ր զույգի մուտքային արժեքները չպետք է ակնկալել պահպանված։",
        "code": "",
        "options": [
          "RCX և R11",
          "RBX և R12",
          "RSI և RDI",
          "R8 և R9"
        ],
        "answer": 0,
        "why": "SYSCALL հրամանը RCX-ում պահում է վերադարձի հասցեն, R11-ում՝ հին RFLAGS-ը։ RAX-ում գալիս է արդյունքը։"
      },
      {
        "id": "bsearch",
        "title": "Երկուական որոնման միջակայքը",
        "topic": "Ալգորիթմներ",
        "prompt": "Աճման կարգով դասավորված a={1,4,4,8} զանգվածում first_index(a,4,5)-ը ո՞ր ինդեքսը կվերադարձնի։ Պետք է գտնել առաջին տարրը, որը փոքր չէ 5-ից։",
        "code": "",
        "options": [
          "2",
          "3",
          "4",
          "−1"
        ],
        "answer": 1,
        "why": "0–2 ինդեքսների տարրերը 5-ից փոքր են, 3-րդ ինդեքսի արժեքն է 8։ Որոնվող արժեքն ինքնին զանգվածում պարտադիր չէ լինի։"
      },
      {
        "id": "directive",
        "title": "Ասեմբլացման պահին հաշվել չափը",
        "topic": "NASM դիրեկտիվներ",
        "prompt": "Տրված հատվածում LEN-ի արժեքը ե՞րբ և ինչպե՞ս է առաջանում։",
        "code": "msg: db 'ABC', 10\nLEN equ $ - msg",
        "options": [
          "CPU-ն ամեն կանչի ժամանակ հաշվում է մինչև զրո",
          "LEN-ը 8-բայթանոց փոփոխական է 4 արժեքով",
          "Ասեմբլերը LEN-ին տալիս է 4 արժեքը՝ առանց նոր բայթեր հատկացնելու",
          "LEN-ը հավասար է msg-ի առաջին բայթին"
        ],
        "answer": 2,
        "why": "DB-ն թողարկում է չորս բայթ։ $-ը տվյալ դիրքի հասցեն է, EQU-ն տվյալ պահին սահմանում է սիմվոլի արժեքը։"
      }
    ]
  },
  "resources": [
    {
      "title": "NASM ձեռնարկ",
      "url": "https://www.nasm.us/doc/",
      "description": "Շարահյուսություն, ռեժիմներ, մակրոներ և ելքային ձևաչափեր։"
    },
    {
      "title": "NASM 3.02 · Appendix F",
      "url": "https://www.nasm.us/doc/nasmaf.html",
      "description": "Հրամանների, օպերանդների ձևերի և հավաքիչի նշումների ամբողջ ցանկը։"
    },
    {
      "title": "Intel® Software Developer’s Manuals",
      "url": "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html",
      "description": "Հրամանների վարք, դրոշներ, CPU հնարավորություններ և բացառություններ։"
    },
    {
      "title": "AMD64 Architecture Programmer’s Manual",
      "url": "https://docs.amd.com/api/khub/documents/68GKiN0gMEd6bMddsmhPwg/content",
      "description": "AMD64 ճարտարապետություն, AMD-ի հրամանների վարք և ռեժիմներ։"
    },
    {
      "title": "System V AMD64 ABI",
      "url": "https://gitlab.com/x86-psABIs/x86-64-ABI",
      "description": "Արգումենտներ, վերադարձի արժեքներ, պահպանվող ռեգիստրներ և stack-ի հավասարեցում։"
    },
    {
      "title": "Linux x86-64 · syscall",
      "url": "https://man7.org/linux/man-pages/man2/syscall.2.html",
      "description": "Համակարգային կանչերի արգումենտների և արդյունքների փոխանցման կանոններ։"
    },
    {
      "title": "GNU Binutils",
      "url": "https://sourceware.org/binutils/docs/binutils/",
      "description": "objdump, readelf և այլ գործիքներ՝ օբյեկտային ֆայլերը ուսումնասիրելու համար։"
    },
    {
      "title": "Nix · ժամանակավոր ծրագրային միջավայր",
      "url": "https://nix.dev/tutorials/first-steps/ad-hoc-shell-environments",
      "description": "nix-shell -p հրամանով անհրաժեշտ գործիքները ժամանակավորապես հասանելի դարձնելու օրինակներ։"
    }
  ],
  "photo": {
    "title": "Intel Pentium Pro · բացված պատյան",
    "originalTitle": "CPU Pentium Pro.jpg",
    "author": "Klaus Eifert",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:CPU_Pentium_Pro.jpg",
    "url": "https://commons.wikimedia.org/wiki/File:CPU_Pentium_Pro.jpg",
    "change": "Կադրված է և փոխարկված WebP ձևաչափի։",
    "alt": "Intel Pentium Pro-ի բացված պատյանը․ ձախում պրոցեսորի բյուրեղն է, աջում՝ L2 քեշը։"
  },
  "fontLicense": "Format: https://www.debian.org/doc/packaging-manuals/copyright-format/1.0/\nUpstream-Name: Noto\nUpstream-Contact: https://github.com/googlei18n/noto-fonts/issues\n http://groups.google.com/group/noto-font\nSource: https://github.com/googlei18n/noto-fonts\n\nFiles: *\nCopyright:\n  2010,2012-2020, Google Inc.\n  2015-2020, Google LLC.\nLicense-Grant:\n This Font Software is licensed under the SIL Open Font License,\n Version 1.1.\nLicense: OFL-1.1\n\nFiles:\n debian/*\nCopyright:\n  2013-2020, Jonas Smedegaard \u003cdr@jones.dk>\n  2020, Purism, SPC\n  2013, Vasudev Kamath \u003ckamathvasudev@gmail.com>\nLicense-Grant:\n This program is free software;\n you can redistribute it and/or modify it\n under the terms of the GNU General Public License\n as published by the Free Software Foundation;\n either version 3, or (at your option) any later version.\nLicense: GPL-3+\n\nFiles:\n debian/NotoMono/NotoMono-Regular.ttf\nCopyright:\n  2007, Google Inc.\nLicense-Grant:\n This Font Software is licensed under the SIL Open Font License,\n Version 1.1.\nLicense: OFL-1.1\n\nLicense: OFL-1.1\n PREAMBLE\n .\n The goals of the Open Font License (OFL) are to stimulate\n worldwide development of collaborative font projects,\n to support the font creation efforts\n of academic and linguistic communities,\n and to provide a free and open framework\n in which fonts may be shared and improved\n in partnership with others.\n .\n The OFL allows the licensed fonts to be used, studied,\n modified and redistributed freely\n as long as they are not sold by themselves.\n The fonts, including any derivative works,\n can be bundled, embedded,\n redistributed and/or sold with any software\n provided that any reserved names are not used\n by derivative works.\n The fonts and derivatives, however,\n cannot be released under any other type of license.\n The requirement for fonts to remain under this license\n does not apply to any document\n created using the fonts or their derivatives.\n .\n DEFINITIONS\n .\n \"Font Software\" refers to the set of files\n released by the Copyright Holder(s) under this license\n and clearly marked as such.\n This may include source files, build scripts and documentation.\n .\n \"Reserved Font Name\" refers to any names specified as such\n after the copyright statement(s).\n .\n \"Original Version\" refers to the collection\n of Font Software components\n as distributed by the Copyright Holder(s).\n .\n \"Modified Version\" refers to any derivative\n made by adding to, deleting, or substituting --\n in part or in whole --\n any of the components of the Original Version,\n by changing formats\n or by porting the Font Software to a new environment.\n .\n \"Author\" refers to any designer, engineer, programmer,\n technical writer or other person\n who contributed to the Font Software.\n .\n PERMISSION & CONDITIONS\n .\n Permission is hereby granted, free of charge,\n to any person obtaining a copy of the Font Software,\n to use, study, copy, merge, embed, modify, redistribute,\n and sell modified and unmodified copies of the Font Software,\n subject to the following conditions:\n .\n 1) Neither the Font Software nor any of its individual components,\n in Original or Modified Versions,\n may be sold by itself.\n .\n 2) Original or Modified Versions of the Font Software\n may be bundled, redistributed and/or sold with any software,\n provided that each copy contains the above copyright notice\n and this license.\n These can be included either as stand-alone text files,\n human-readable headers or in the appropriate\n machine-readable metadata fields within text or binary files\n as long as those fields can be easily viewed by the user.\n .\n 3) No Modified Version of the Font Software may use\n the Reserved Font Name(s)\n unless explicit written permission is granted\n by the corresponding Copyright Holder.\n This restriction only applies to the primary font name\n as presented to the users.\n .\n 4) The name(s) of the Copyright Holder(s)\n or the Author(s) of the Font Software\n shall not be used to promote,\n endorse or advertise any Modified Version,\n except to acknowledge the contribution(s)\n of the Copyright Holder(s) and the Author(s)\n or with their explicit written permission.\n .\n 5) The Font Software,\n modified or unmodified, in part or in whole,\n must be distributed entirely under this license,\n and must not be distributed under any other license.\n The requirement for fonts to remain under this license\n does not apply to any document\n created using the Font Software.\n .\n TERMINATION\n .\n This license becomes null and void\n if any of the above conditions are not met.\n .\n DISCLAIMER\n .\n THE FONT SOFTWARE IS PROVIDED \"AS IS\",\n WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,\n INCLUDING BUT NOT LIMITED TO\n ANY WARRANTIES OF MERCHANTABILITY,\n FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\n OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT.\n IN NO EVENT SHALL THE COPYRIGHT HOLDER BE LIABLE\n FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\n INCLUDING ANY GENERAL, SPECIAL, INDIRECT,\n INCIDENTAL, OR CONSEQUENTIAL DAMAGES,\n WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,\n ARISING FROM, OUT OF THE USE OR INABILITY TO USE\n THE FONT SOFTWARE OR FROM OTHER DEALINGS IN THE FONT SOFTWARE.\n\nLicense: GPL-3+\nLicense-Reference: /usr/share/common-licenses/GPL-3\n\n\nCopyright © 2017 IBM Corp. with Reserved Font Name \"Plex\"\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\n\nThis license is copied below, and is also available with a FAQ at: http://scripts.sil.org/OFL\n\n\n-----------------------------------------------------------\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n-----------------------------------------------------------\n\nPREAMBLE\nThe goals of the Open Font License (OFL) are to stimulate worldwide\ndevelopment of collaborative font projects, to support the font creation\nefforts of academic and linguistic communities, and to provide a free and\nopen framework in which fonts may be shared and improved in partnership\nwith others.\n\nThe OFL allows the licensed fonts to be used, studied, modified and\nredistributed freely as long as they are not sold by themselves. The\nfonts, including any derivative works, can be bundled, embedded, \nredistributed and/or sold with any software provided that any reserved\nnames are not used by derivative works. The fonts and derivatives,\nhowever, cannot be released under any other type of license. The\nrequirement for fonts to remain under this license does not apply\nto any document created using the fonts or their derivatives.\n\nDEFINITIONS\n\"Font Software\" refers to the set of files released by the Copyright\nHolder(s) under this license and clearly marked as such. This may\ninclude source files, build scripts and documentation.\n\n\"Reserved Font Name\" refers to any names specified as such after the\ncopyright statement(s).\n\n\"Original Version\" refers to the collection of Font Software components as\ndistributed by the Copyright Holder(s).\n\n\"Modified Version\" refers to any derivative made by adding to, deleting,\nor substituting -- in part or in whole -- any of the components of the\nOriginal Version, by changing formats or by porting the Font Software to a\nnew environment.\n\n\"Author\" refers to any designer, engineer, programmer, technical\nwriter or other person who contributed to the Font Software.\n\nPERMISSION & CONDITIONS\nPermission is hereby granted, free of charge, to any person obtaining\na copy of the Font Software, to use, study, copy, merge, embed, modify,\nredistribute, and sell modified and unmodified copies of the Font\nSoftware, subject to the following conditions:\n\n1) Neither the Font Software nor any of its individual components,\nin Original or Modified Versions, may be sold by itself.\n\n2) Original or Modified Versions of the Font Software may be bundled,\nredistributed and/or sold with any software, provided that each copy\ncontains the above copyright notice and this license. These can be\nincluded either as stand-alone text files, human-readable headers or\nin the appropriate machine-readable metadata fields within text or\nbinary files as long as those fields can be easily viewed by the user.\n\n3) No Modified Version of the Font Software may use the Reserved Font\nName(s) unless explicit written permission is granted by the corresponding\nCopyright Holder. This restriction only applies to the primary font name as\npresented to the users.\n\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\nSoftware shall not be used to promote, endorse or advertise any\nModified Version, except to acknowledge the contribution(s) of the\nCopyright Holder(s) and the Author(s) or with their explicit written\npermission.\n\n5) The Font Software, modified or unmodified, in part or in whole,\nmust be distributed entirely under this license, and must not be\ndistributed under any other license. The requirement for fonts to\nremain under this license does not apply to any document created\nusing the Font Software.\n\nTERMINATION\nThis license becomes null and void if any of the above conditions are\nnot met.\n\nDISCLAIMER\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\nOTHER DEALINGS IN THE FONT SOFTWARE.\n",
  "assemblerLicense": "NASM 3.02 · NASM Authors. Source: https://github.com/netwide-assembler/nasm/tree/nasm-3.02. Browser port: nasmlib/path.c uses the existing Unix path style for __wasi__.\n\nNASM is now licensed under the 2-clause BSD license, also known as the\nsimplified BSD license.\n\nSPDX-License-Identifier: BSD-2-Clause\n\n    Copyright 1996-2025 the NASM Authors - All rights reserved.\n\n    Redistribution and use in source and binary forms, with or without\n    modification, are permitted provided that the following\n    conditions are met:\n\n    * Redistributions of source code must retain the above copyright\n      notice, this list of conditions and the following disclaimer.\n    * Redistributions in binary form must reproduce the above\n      copyright notice, this list of conditions and the following\n      disclaimer in the documentation and/or other materials provided\n      with the distribution.\n\n      THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND\n      CONTRIBUTORS \"AS IS\" AND ANY EXPRESS OR IMPLIED WARRANTIES,\n      INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF\n      MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE\n      DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR\n      CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,\n      SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT\n      NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;\n      LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)\n      HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN\n      CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR\n      OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE,\n      EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.\n\n\nzlib 1.3.1 · Jean-loup Gailly and Mark Adler (NASM bundled dependency).\n\nCopyright notice:\n\n (C) 1995-2022 Jean-loup Gailly and Mark Adler\n\n  This software is provided 'as-is', without any express or implied\n  warranty.  In no event will the authors be held liable for any damages\n  arising from the use of this software.\n\n  Permission is granted to anyone to use this software for any purpose,\n  including commercial applications, and to alter it and redistribute it\n  freely, subject to the following restrictions:\n\n  1. The origin of this software must not be misrepresented; you must not\n     claim that you wrote the original software. If you use this software\n     in a product, an acknowledgment in the product documentation would be\n     appreciated but is not required.\n  2. Altered source versions must be plainly marked as such, and must not be\n     misrepresented as being the original software.\n  3. This notice may not be removed or altered from any source distribution.\n\n  Jean-loup Gailly        Mark Adler\n  jloup@gzip.org          madler@alumni.caltech.edu\n\n\n@bjorn3/browser_wasi_shim 0.4.2 · bjorn3 and project contributors. Source: https://github.com/bjorn3/browser_wasi_shim. MIT license selected.\n\nPermission is hereby granted, free of charge, to any\nperson obtaining a copy of this software and associated\ndocumentation files (the \"Software\"), to deal in the\nSoftware without restriction, including without\nlimitation the rights to use, copy, modify, merge,\npublish, distribute, sublicense, and/or sell copies of\nthe Software, and to permit persons to whom the Software\nis furnished to do so, subject to the following\nconditions:\n\nThe above copyright notice and this permission notice\nshall be included in all copies or substantial portions\nof the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF\nANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED\nTO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A\nPARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT\nSHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY\nCLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION\nOF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR\nIN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER\nDEALINGS IN THE SOFTWARE.\n\n\nwasi-libc · WebAssembly contributors. Source: https://github.com/WebAssembly/wasi-libc/tree/574b88d.\n\nwasi-libc as a whole is multi-licensed under the\nApache License v2.0 with LLVM Exceptions, the Apache License v2.0, and\nthe MIT License. See the LICENSE-APACHE-LLVM, LICENSE-APACHE and LICENSE-MIT\nfiles, respectively, for details.\n\nPortions of this software are derived from third-party works covered by\ntheir own licenses:\n\ndlmalloc/                     - CC0; see the notice in malloc.c for details\nemmalloc/                     - MIT; see the notice in emmalloc.c for details\nlibc-bottom-half/cloudlibc/   - BSD-2-Clause; see the LICENSE file for details\nlibc-top-half/musl/           - MIT; see the COPYRIGHT file for details\nfts/musl-fts/                 - BSD-3-Clause; see the COPYING file for details\n\nwasi-libc's changes to these files are multi-licensed under the\nApache License v2.0 with LLVM Exceptions, the Apache License v2.0,\nthe MIT License, and the original licenses of the third-party works.\n\n\nwasi-libc · license terms\n\nPermission is hereby granted, free of charge, to any\nperson obtaining a copy of this software and associated\ndocumentation files (the \"Software\"), to deal in the\nSoftware without restriction, including without\nlimitation the rights to use, copy, modify, merge,\npublish, distribute, sublicense, and/or sell copies of\nthe Software, and to permit persons to whom the Software\nis furnished to do so, subject to the following\nconditions:\n\nThe above copyright notice and this permission notice\nshall be included in all copies or substantial portions\nof the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF\nANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED\nTO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A\nPARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT\nSHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY\nCLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION\nOF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR\nIN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER\nDEALINGS IN THE SOFTWARE.\n\n\nwasi-libc · Apache-2.0 and LLVM exceptions\n\n\n                                 Apache License\n                           Version 2.0, January 2004\n                        http://www.apache.org/licenses/\n\n   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION\n\n   1. Definitions.\n\n      \"License\" shall mean the terms and conditions for use, reproduction,\n      and distribution as defined by Sections 1 through 9 of this document.\n\n      \"Licensor\" shall mean the copyright owner or entity authorized by\n      the copyright owner that is granting the License.\n\n      \"Legal Entity\" shall mean the union of the acting entity and all\n      other entities that control, are controlled by, or are under common\n      control with that entity. For the purposes of this definition,\n      \"control\" means (i) the power, direct or indirect, to cause the\n      direction or management of such entity, whether by contract or\n      otherwise, or (ii) ownership of fifty percent (50%) or more of the\n      outstanding shares, or (iii) beneficial ownership of such entity.\n\n      \"You\" (or \"Your\") shall mean an individual or Legal Entity\n      exercising permissions granted by this License.\n\n      \"Source\" form shall mean the preferred form for making modifications,\n      including but not limited to software source code, documentation\n      source, and configuration files.\n\n      \"Object\" form shall mean any form resulting from mechanical\n      transformation or translation of a Source form, including but\n      not limited to compiled object code, generated documentation,\n      and conversions to other media types.\n\n      \"Work\" shall mean the work of authorship, whether in Source or\n      Object form, made available under the License, as indicated by a\n      copyright notice that is included in or attached to the work\n      (an example is provided in the Appendix below).\n\n      \"Derivative Works\" shall mean any work, whether in Source or Object\n      form, that is based on (or derived from) the Work and for which the\n      editorial revisions, annotations, elaborations, or other modifications\n      represent, as a whole, an original work of authorship. For the purposes\n      of this License, Derivative Works shall not include works that remain\n      separable from, or merely link (or bind by name) to the interfaces of,\n      the Work and Derivative Works thereof.\n\n      \"Contribution\" shall mean any work of authorship, including\n      the original version of the Work and any modifications or additions\n      to that Work or Derivative Works thereof, that is intentionally\n      submitted to Licensor for inclusion in the Work by the copyright owner\n      or by an individual or Legal Entity authorized to submit on behalf of\n      the copyright owner. For the purposes of this definition, \"submitted\"\n      means any form of electronic, verbal, or written communication sent\n      to the Licensor or its representatives, including but not limited to\n      communication on electronic mailing lists, source code control systems,\n      and issue tracking systems that are managed by, or on behalf of, the\n      Licensor for the purpose of discussing and improving the Work, but\n      excluding communication that is conspicuously marked or otherwise\n      designated in writing by the copyright owner as \"Not a Contribution.\"\n\n      \"Contributor\" shall mean Licensor and any individual or Legal Entity\n      on behalf of whom a Contribution has been received by Licensor and\n      subsequently incorporated within the Work.\n\n   2. Grant of Copyright License. Subject to the terms and conditions of\n      this License, each Contributor hereby grants to You a perpetual,\n      worldwide, non-exclusive, no-charge, royalty-free, irrevocable\n      copyright license to reproduce, prepare Derivative Works of,\n      publicly display, publicly perform, sublicense, and distribute the\n      Work and such Derivative Works in Source or Object form.\n\n   3. Grant of Patent License. Subject to the terms and conditions of\n      this License, each Contributor hereby grants to You a perpetual,\n      worldwide, non-exclusive, no-charge, royalty-free, irrevocable\n      (except as stated in this section) patent license to make, have made,\n      use, offer to sell, sell, import, and otherwise transfer the Work,\n      where such license applies only to those patent claims licensable\n      by such Contributor that are necessarily infringed by their\n      Contribution(s) alone or by combination of their Contribution(s)\n      with the Work to which such Contribution(s) was submitted. If You\n      institute patent litigation against any entity (including a\n      cross-claim or counterclaim in a lawsuit) alleging that the Work\n      or a Contribution incorporated within the Work constitutes direct\n      or contributory patent infringement, then any patent licenses\n      granted to You under this License for that Work shall terminate\n      as of the date such litigation is filed.\n\n   4. Redistribution. You may reproduce and distribute copies of the\n      Work or Derivative Works thereof in any medium, with or without\n      modifications, and in Source or Object form, provided that You\n      meet the following conditions:\n\n      (a) You must give any other recipients of the Work or\n          Derivative Works a copy of this License; and\n\n      (b) You must cause any modified files to carry prominent notices\n          stating that You changed the files; and\n\n      (c) You must retain, in the Source form of any Derivative Works\n          that You distribute, all copyright, patent, trademark, and\n          attribution notices from the Source form of the Work,\n          excluding those notices that do not pertain to any part of\n          the Derivative Works; and\n\n      (d) If the Work includes a \"NOTICE\" text file as part of its\n          distribution, then any Derivative Works that You distribute must\n          include a readable copy of the attribution notices contained\n          within such NOTICE file, excluding those notices that do not\n          pertain to any part of the Derivative Works, in at least one\n          of the following places: within a NOTICE text file distributed\n          as part of the Derivative Works; within the Source form or\n          documentation, if provided along with the Derivative Works; or,\n          within a display generated by the Derivative Works, if and\n          wherever such third-party notices normally appear. The contents\n          of the NOTICE file are for informational purposes only and\n          do not modify the License. You may add Your own attribution\n          notices within Derivative Works that You distribute, alongside\n          or as an addendum to the NOTICE text from the Work, provided\n          that such additional attribution notices cannot be construed\n          as modifying the License.\n\n      You may add Your own copyright statement to Your modifications and\n      may provide additional or different license terms and conditions\n      for use, reproduction, or distribution of Your modifications, or\n      for any such Derivative Works as a whole, provided Your use,\n      reproduction, and distribution of the Work otherwise complies with\n      the conditions stated in this License.\n\n   5. Submission of Contributions. Unless You explicitly state otherwise,\n      any Contribution intentionally submitted for inclusion in the Work\n      by You to the Licensor shall be under the terms and conditions of\n      this License, without any additional terms or conditions.\n      Notwithstanding the above, nothing herein shall supersede or modify\n      the terms of any separate license agreement you may have executed\n      with Licensor regarding such Contributions.\n\n   6. Trademarks. This License does not grant permission to use the trade\n      names, trademarks, service marks, or product names of the Licensor,\n      except as required for reasonable and customary use in describing the\n      origin of the Work and reproducing the content of the NOTICE file.\n\n   7. Disclaimer of Warranty. Unless required by applicable law or\n      agreed to in writing, Licensor provides the Work (and each\n      Contributor provides its Contributions) on an \"AS IS\" BASIS,\n      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or\n      implied, including, without limitation, any warranties or conditions\n      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A\n      PARTICULAR PURPOSE. You are solely responsible for determining the\n      appropriateness of using or redistributing the Work and assume any\n      risks associated with Your exercise of permissions under this License.\n\n   8. Limitation of Liability. In no event and under no legal theory,\n      whether in tort (including negligence), contract, or otherwise,\n      unless required by applicable law (such as deliberate and grossly\n      negligent acts) or agreed to in writing, shall any Contributor be\n      liable to You for damages, including any direct, indirect, special,\n      incidental, or consequential damages of any character arising as a\n      result of this License or out of the use or inability to use the\n      Work (including but not limited to damages for loss of goodwill,\n      work stoppage, computer failure or malfunction, or any and all\n      other commercial damages or losses), even if such Contributor\n      has been advised of the possibility of such damages.\n\n   9. Accepting Warranty or Additional Liability. While redistributing\n      the Work or Derivative Works thereof, You may choose to offer,\n      and charge a fee for, acceptance of support, warranty, indemnity,\n      or other liability obligations and/or rights consistent with this\n      License. However, in accepting such obligations, You may act only\n      on Your own behalf and on Your sole responsibility, not on behalf\n      of any other Contributor, and only if You agree to indemnify,\n      defend, and hold each Contributor harmless for any liability\n      incurred by, or claims asserted against, such Contributor by reason\n      of your accepting any such warranty or additional liability.\n\n   END OF TERMS AND CONDITIONS\n\n   APPENDIX: How to apply the Apache License to your work.\n\n      To apply the Apache License to your work, attach the following\n      boilerplate notice, with the fields enclosed by brackets \"[]\"\n      replaced with your own identifying information. (Don't include\n      the brackets!)  The text should be enclosed in the appropriate\n      comment syntax for the file format. We also recommend that a\n      file or class name and description of purpose be included on the\n      same \"printed page\" as the copyright notice for easier\n      identification within third-party archives.\n\n   Copyright [yyyy] [name of copyright owner]\n\n   Licensed under the Apache License, Version 2.0 (the \"License\");\n   you may not use this file except in compliance with the License.\n   You may obtain a copy of the License at\n\n       http://www.apache.org/licenses/LICENSE-2.0\n\n   Unless required by applicable law or agreed to in writing, software\n   distributed under the License is distributed on an \"AS IS\" BASIS,\n   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n   See the License for the specific language governing permissions and\n   limitations under the License.\n\n\n--- LLVM Exceptions to the Apache 2.0 License ----\n\nAs an exception, if, as a result of your compiling your source code, portions\nof this Software are embedded into an Object form of such source code, you\nmay redistribute such embedded portions in such Object form without complying\nwith the conditions of Sections 4(a), 4(b) and 4(d) of the License.\n\nIn addition, if you combine or link compiled forms of this Software with\nsoftware that is licensed under the GPLv2 (\"Combined Software\") and if a\ncourt of competent jurisdiction determines that the patent provision (Section\n3), the indemnity provision (Section 9) or other Section of the License\nconflicts with the conditions of the GPLv2, you may retroactively and\nprospectively choose to deem waived or otherwise exclude such Section(s) of\nthe License, but only in their entirety and only with respect to the Combined\nSoftware.\n\n\n\nwasi-libc · cloudlibc\n\nCopyright (c) 2015-2017 Nuxi (https://nuxi.nl/) and contributors.\n\nRedistribution and use in source and binary forms, with or without\nmodification, are permitted provided that the following conditions\nare met:\n1. Redistributions of source code must retain the above copyright\n   notice, this list of conditions and the following disclaimer.\n2. Redistributions in binary form must reproduce the above copyright\n   notice, this list of conditions and the following disclaimer in the\n   documentation and/or other materials provided with the distribution.\n\nTHIS SOFTWARE IS PROVIDED BY THE AUTHOR AND CONTRIBUTORS ``AS IS'' AND\nANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE\nIMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE\nARE DISCLAIMED.  IN NO EVENT SHALL THE AUTHOR OR CONTRIBUTORS BE LIABLE\nFOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL\nDAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS\nOR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)\nHOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT\nLIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY\nOUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF\nSUCH DAMAGE.\n\n\nwasi-libc · musl\n\nmusl as a whole is licensed under the following standard MIT license:\n\n----------------------------------------------------------------------\nCopyright © 2005-2020 Rich Felker, et al.\n\nPermission is hereby granted, free of charge, to any person obtaining\na copy of this software and associated documentation files (the\n\"Software\"), to deal in the Software without restriction, including\nwithout limitation the rights to use, copy, modify, merge, publish,\ndistribute, sublicense, and/or sell copies of the Software, and to\npermit persons to whom the Software is furnished to do so, subject to\nthe following conditions:\n\nThe above copyright notice and this permission notice shall be\nincluded in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.\nIN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY\nCLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,\nTORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE\nSOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\n----------------------------------------------------------------------\n\nAuthors/contributors include:\n\nA. Wilcox\nAda Worcester\nAlex Dowad\nAlex Suykov\nAlexander Monakov\nAndre McCurdy\nAndrew Kelley\nAnthony G. Basile\nAric Belsito\nArvid Picciani\nBartosz Brachaczek\nBenjamin Peterson\nBobby Bingham\nBoris Brezillon\nBrent Cook\nChris Spiegel\nClément Vasseur\nDaniel Micay\nDaniel Sabogal\nDaurnimator\nDavid Carlier\nDavid Edelsohn\nDenys Vlasenko\nDmitry Ivanov\nDmitry V. Levin\nDrew DeVault\nEmil Renner Berthing\nFangrui Song\nFelix Fietkau\nFelix Janda\nGianluca Anzolin\nHauke Mehrtens\nHe X\nHiltjo Posthuma\nIsaac Dunham\nJaydeep Patil\nJens Gustedt\nJeremy Huntwork\nJo-Philipp Wich\nJoakim Sindholt\nJohn Spencer\nJulien Ramseier\nJustin Cormack\nKaarle Ritvanen\nKhem Raj\nKylie McClain\nLeah Neukirchen\nLuca Barbato\nLuka Perkov\nM Farkas-Dyck (Strake)\nMahesh Bodapati\nMarkus Wichmann\nMasanori Ogino\nMichael Clark\nMichael Forney\nMikhail Kremnyov\nNatanael Copa\nNicholas J. Kain\norc\nPascal Cuoq\nPatrick Oppenlander\nPetr Hosek\nPetr Skocik\nPierre Carrier\nReini Urban\nRich Felker\nRichard Pennington\nRyan Fairfax\nSamuel Holland\nSegev Finer\nShiz\nsin\nSolar Designer\nStefan Kristiansson\nStefan O'Rear\nSzabolcs Nagy\nTimo Teräs\nTrutz Behn\nValentin Ochs\nWill Dietz\nWilliam Haddon\nWilliam Pitcock\n\nPortions of this software are derived from third-party works licensed\nunder terms compatible with the above MIT license:\n\nThe TRE regular expression implementation (src/regex/reg* and\nsrc/regex/tre*) is Copyright © 2001-2008 Ville Laurikari and licensed\nunder a 2-clause BSD license (license text in the source files). The\nincluded version has been heavily modified by Rich Felker in 2012, in\nthe interests of size, simplicity, and namespace cleanliness.\n\nMuch of the math library code (src/math/* and src/complex/*) is\nCopyright © 1993,2004 Sun Microsystems or\nCopyright © 2003-2011 David Schultz or\nCopyright © 2003-2009 Steven G. Kargl or\nCopyright © 2003-2009 Bruce D. Evans or\nCopyright © 2008 Stephen L. Moshier or\nCopyright © 2017-2018 Arm Limited\nand labelled as such in comments in the individual source files. All\nhave been licensed under extremely permissive terms.\n\nThe ARM memcpy code (src/string/arm/memcpy.S) is Copyright © 2008\nThe Android Open Source Project and is licensed under a two-clause BSD\nlicense. It was taken from Bionic libc, used on Android.\n\nThe AArch64 memcpy and memset code (src/string/aarch64/*) are\nCopyright © 1999-2019, Arm Limited.\n\nThe implementation of DES for crypt (src/crypt/crypt_des.c) is\nCopyright © 1994 David Burren. It is licensed under a BSD license.\n\nThe implementation of blowfish crypt (src/crypt/crypt_blowfish.c) was\noriginally written by Solar Designer and placed into the public\ndomain. The code also comes with a fallback permissive license for use\nin jurisdictions that may not recognize the public domain.\n\nThe smoothsort implementation (src/stdlib/qsort.c) is Copyright © 2011\nValentin Ochs and is licensed under an MIT-style license.\n\nThe x86_64 port was written by Nicholas J. Kain and is licensed under\nthe standard MIT terms.\n\nThe mips and microblaze ports were originally written by Richard\nPennington for use in the ellcc project. The original code was adapted\nby Rich Felker for build system and code conventions during upstream\nintegration. It is licensed under the standard MIT terms.\n\nThe mips64 port was contributed by Imagination Technologies and is\nlicensed under the standard MIT terms.\n\nThe powerpc port was also originally written by Richard Pennington,\nand later supplemented and integrated by John Spencer. It is licensed\nunder the standard MIT terms.\n\nAll other files which have no copyright comments are original works\nproduced specifically for use as part of this library, written either\nby Rich Felker, the main author of the library, or by one or more\ncontibutors listed above. Details on authorship of individual files\ncan be found in the git version control history of the project. The\nomission of copyright and license comments in each file is in the\ninterest of source tree size.\n\nIn addition, permission is hereby granted for all public header files\n(include/* and arch/*/bits/*) and crt files intended to be linked into\napplications (crt/*, ldso/dlstart.c, and arch/*/crt_arch.h) to omit\nthe copyright notice and permission notice otherwise required by the\nlicense, and to use these files without any requirement of\nattribution. These files include substantial contributions from:\n\nBobby Bingham\nJohn Spencer\nNicholas J. Kain\nRich Felker\nRichard Pennington\nStefan Kristiansson\nSzabolcs Nagy\n\nall of whom have explicitly granted such permission.\n\nThis file previously contained text expressing a belief that most of\nthe files covered by the above exception were sufficiently trivial not\nto be subject to copyright, resulting in confusion over whether it\nnegated the permissions granted in the license. In the spirit of\npermissive licensing, and of not having licensing issues being an\nobstacle to adoption, that text has been removed.\n\n\nwasi-libc · additional upstream component notices in the Debian build used\n\nFormat: https://www.debian.org/doc/packaging-manuals/copyright-format/1.0/\nUpstream-Name: wasi-libc\nUpstream-Contact: Dan Gohman \u003csunfish@mozilla.com>\nSource: https://github.com/WebAssembly/wasi-libc\n\nFiles: *\nCopyright:\n 2018-2020 Dan Gohman \u003csunfish@mozilla.com>\n 2018-2020 wasi-libc contributors\nLicense: CC0-1.0\n\nFiles: libc-bottom-half/sources/accept.c\nCopyright: 2022 Harald Hoyer \u003charald@profian.com>\nLicense: BSD-2-clause\n\nFiles: libc-bottom-half/cloudlibc/*\nCopyright: 2015-2017 Nuxi (https://nuxi.nl/) and contributors\nLicense: BSD-2-clause\n\nFiles: tools/wasi-headers/*\nCopyright:\n 2018-2020 Dan Gohman \u003csunfish@mozilla.com>\n 2018-2020 wasi-libc contributors\nLicense: Apache-2.0\n\nFiles: debian/*\nCopyright: 2020 Ximin Luo \u003cinfinity0@debian.org>\nLicense: MIT\n\nLicense: CC0-1.0\n On Debian systems, the full text of the CC0 1.0 Universal License can be found\n in the file `/usr/share/common-licenses/CC0-1.0'.\n\nLicense: Apache-2.0\n Debian systems provide the Apache 2.0 license in\n /usr/share/common-licenses/Apache-2.0\n\n# Everything below here is for the embedded copy of musl, and is essentially\n# lifted off musl's debian/copyright.\n\nFiles: libc-top-half/musl/*\nCopyright: 2005-2019 Rich Felker \u003cdalias@aerifal.cx>\n           2005-2019 Many other contributors\nLicense: MIT\n\nFiles: libc-top-half/musl/include/*\n       libc-top-half/musl/arch/*/bits/*\n       libc-top-half/musl/crt/*\nCopyright: 2005-2014 Rich Felker \u003cdalias@aerifal.cx>\nLicense: public-domain\n The following files are trivial, in my opinion not copyrightable in\n the first place, and hereby explicitly released to the Public Domain:\n .\n All public headers: include/*, arch/*/bits/*\n Startup files: crt/*\n\nFiles: libc-top-half/musl/src/regex/reg*\n       libc-top-half/musl/src/regex/tre*\nCopyright: 2001-2008 Ville Laurikari \u003cvl@iki.fi>\n           2012 Rich Felker \u003cdalias@aerifal.cx>\nLicense: BSD-2-clause\n\nFiles: libc-top-half/musl/src/math/tgammal.c\n       libc-top-half/musl/src/math/lgammal.c\n       libc-top-half/musl/src/math/powl.c\n       libc-top-half/musl/src/math/logl.c\n       libc-top-half/musl/src/math/log2l.c\n       libc-top-half/musl/src/math/log1pl.c\n       libc-top-half/musl/src/math/log10l.c\n       libc-top-half/musl/src/math/erfl.c\n       libc-top-half/musl/src/math/expm1l.c\n       libc-top-half/musl/src/math/expl.c\n       libc-top-half/musl/src/math/__polevll.c\nCopyright: 2008 Stephen L. Moshier \u003csteve@moshier.net>\n           1993 Sun Microsystems, Inc.\nLicense: ISC\n\nFiles: libc-top-half/musl/src/math/fmal.c\n       libc-top-half/musl/src/math/fmaf.c\n       libc-top-half/musl/src/math/fma.c\n       libc-top-half/musl/src/math/exp2l.c\nCopyright: 2005-2011 David Schultz \u003cdas@freebsd.org>\n           1993 Sun Microsystems, Inc.\nLicense: BSD-2-clause\n\nFiles: libc-top-half/musl/src/math/tanf.c\n       libc-top-half/musl/src/math/tan.c\n       libc-top-half/musl/src/math/sqrtf.c\n       libc-top-half/musl/src/math/sqrt.c\n       libc-top-half/musl/src/math/sinf.c\n       libc-top-half/musl/src/math/sincosf.c\n       libc-top-half/musl/src/math/sincos.c\n       libc-top-half/musl/src/math/sin.c\n       libc-top-half/musl/src/math/scalbf.c\n       libc-top-half/musl/src/math/scalb.c\n       libc-top-half/musl/src/math/log1pf.c\n       libc-top-half/musl/src/math/log1p.c\n       libc-top-half/musl/src/math/log10f.c\n       libc-top-half/musl/src/math/log10.c\n       libc-top-half/musl/src/math/lgammaf_r.c\n       libc-top-half/musl/src/math/lgamma_r.c\n       libc-top-half/musl/src/math/j*.c\n       libc-top-half/musl/src/math/expm1f.c\n       libc-top-half/musl/src/math/expm1.c\n       libc-top-half/musl/src/math/erf.c\n       libc-top-half/musl/src/math/erff.c\n       libc-top-half/musl/src/math/cosf.c\n       libc-top-half/musl/src/math/cos.c\n       libc-top-half/musl/src/math/cbrt*.c\n       libc-top-half/musl/src/math/atanl.c\n       libc-top-half/musl/src/math/atanf.c\n       libc-top-half/musl/src/math/atan2*.c\n       libc-top-half/musl/src/math/atan.c\n       libc-top-half/musl/src/math/asinl.c\n       libc-top-half/musl/src/math/asinf.c\n       libc-top-half/musl/src/math/asin.c\n       libc-top-half/musl/src/math/acosl.c\n       libc-top-half/musl/src/math/acosf.c\n       libc-top-half/musl/src/math/acos.c\n       libc-top-half/musl/src/math/__tan*.c\n       libc-top-half/musl/src/math/__sin*.c\n       libc-top-half/musl/src/math/__rem*.c\n       libc-top-half/musl/src/math/__cos*.c\nCopyright: 1993, 2004 Sun Microsystems, Inc.\n           2008, 2009-2011 Bruce D. Evans\n           2008, 2009-2011 Steven G. Kargl\n           2008, 2009-2011 David Schultz\nLicense: permissive\n Developed at SunPro, a Sun Microsystems, Inc. business.\n Permission to use, copy, modify, and distribute this\n software is freely granted, provided that this notice\n is preserved.\n\nFiles: libc-top-half/musl/src/math/logf.c\n       libc-top-half/musl/src/math/logf_data.*\n       libc-top-half/musl/src/math/log2.c\n       libc-top-half/musl/src/math/log2_data.*\n       libc-top-half/musl/src/math/log2f.c\n       libc-top-half/musl/src/math/log2f_data.*\n       libc-top-half/musl/src/math/log.c\n       libc-top-half/musl/src/math/log_data.*\n       libc-top-half/musl/src/math/exp.c\n       libc-top-half/musl/src/math/exp_data.*\n       libc-top-half/musl/src/math/exp2.c\n       libc-top-half/musl/src/math/expf.c\n       libc-top-half/musl/src/math/exp2f.c\n       libc-top-half/musl/src/math/exp2f_data.*\n       libc-top-half/musl/src/math/pow.c\n       libc-top-half/musl/src/math/pow_data.c\n       libc-top-half/musl/src/math/powf.c\n       libc-top-half/musl/src/math/powf_data.*\nCopyright: 2017-2018 Arm Limited.\nLicense: MIT\n\nFiles: libc-top-half/musl/arch/riscv64/*\n       libc-top-half/musl/src/*/riscv64/*\nCopyright: Alex Suykov \u003calex.suykov@gmail.com>\n           Aric Belsito \u003clluixhi@gmail.com>\n           Drew DeVault \u003csir@cmpwn.com>\n           Michael Clark \u003cmjc@sifive.com>\n           Michael Forney \u003cmforney@mforney.org>\n           Stefan O'Rear \u003csorear2@gmail.com>\n           Rich Felker \u003cdalias@aerifal.cx>\nLicense: MIT\n \nFiles: libc-top-half/musl/src/crypt/crypt_blowfish.c\nCopyright: 1998-2012 Solar Designer \u003csolar@openwall.com>\n           2012 Rich Felker \u003cdalias@aerifal.cx>\nLicense: public-domain\n Written by Solar Designer \u003csolar at openwall.com> in 1998-2012.\n No copyright is claimed, and the software is hereby placed in the public\n domain.  In case this attempt to disclaim copyright and place the software\n in the public domain is deemed null and void, then the software is\n Copyright (c) 1998-2012 Solar Designer and it is hereby released to the\n general public under the following terms:\n .\n Redistribution and use in source and binary forms, with or without\n modification, are permitted.\n .\n There's ABSOLUTELY NO WARRANTY, express or implied.\n .\n It is my intent that you should be able to use this on your system,\n as part of a software package, or anywhere else to improve security,\n ensure compatibility, or for any other purpose.  I would appreciate\n it if you give credit where it is due and keep your modifications in\n the public domain as well, but I don't require that in order to let\n you place this code and any modifications you make under a license\n of your choice.\n\nFiles: libc-top-half/musl/src/crypt/crypt_des.c\nCopyright: 1994 David Burren\n           2000,2002,2010,2012 Solar Designer \u003csolar@openwall.com>\n           2012 Rich Felker \u003cdalias@aerifal.cx>\nLicense: BSD-3-clause\n \nFiles: libc-top-half/musl/src/stdlib/qsort.c\nCopyright: 2011 Valentin Ochs\nLicense: MIT\n\nFiles: libc-top-half/musl/src/setjmp/x32/longjmp.s\n       libc-top-half/musl/src/setjmp/x32/setjmp.s\n       libc-top-half/musl/src/setjmp/x86_64/longjmp.s\n       libc-top-half/musl/src/setjmp/x86_64/setjmp.s\n       libc-top-half/musl/src/thread/x32/__set_thread_area.s\n       libc-top-half/musl/src/thread/x32/__unmapself.s\n       libc-top-half/musl/src/thread/x86_64/__set_thread_area.s\n       libc-top-half/musl/src/thread/x86_64/__unmapself.s\nCopyright: 2011-2012 Nicholas J. Kain\nLicense: MIT\n\nFiles: libc-top-half/musl/arch/mips64/*\n       libc-top-half/musl/src/*/mips64/*\nCopyright: 2016 Mahesh Bodapati\n           2016 Jaydeep Patil\n           2016 Imagination Technologies\nLicense: MIT\n\nLicense: MIT\n Permission is hereby granted, free of charge, to any person obtaining a\n copy of this software and associated documentation files (the \"Software\"),\n to deal in the Software without restriction, including without limitation\n the rights to use, copy, modify, merge, publish, distribute, sublicense,\n and/or sell copies of the Software, and to permit persons to whom the\n Software is furnished to do so, subject to the following conditions:\n .\n The above copyright notice and this permission notice shall be included\n in all copies or substantial portions of the Software.\n .\n THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS\n OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF\n MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.\n IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY\n CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, \n TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE \n SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\n\nLicense: ISC\n Permission to use, copy, modify, and distribute this software for any\n purpose with or without fee is hereby granted, provided that the above\n copyright notice and this permission notice appear in all copies.\n .\n THE SOFTWARE IS PROVIDED \"AS IS\" AND THE AUTHOR DISCLAIMS ALL WARRANTIES\n WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF\n MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR\n ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES\n WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN\n ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF\n OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.\n\nLicense: BSD-2-clause\n Redistribution and use in source and binary forms, with or without\n modification, are permitted provided that the following conditions\n are met:\n .\n 1. Redistributions of source code must retain the above copyright\n    notice, this list of conditions and the following disclaimer.\n .\n 2. Redistributions in binary form must reproduce the above copyright\n    notice, this list of conditions and the following disclaimer in the\n    documentation and/or other materials provided with the distribution.\n .\n THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDER AND CONTRIBUTORS\n ``AS IS'' AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT\n LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR\n A PARTICULAR PURPOSE ARE DISCLAIMED.  IN NO EVENT SHALL THE COPYRIGHT\n HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,\n SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT\n LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,\n DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY\n THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT\n (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE\n OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.\n\nLicense: BSD-3-clause\n Redistribution and use in source and binary forms, with or without\n modification, are permitted provided that the following conditions\n are met:\n 1. Redistributions of source code must retain the above copyright\n    notice, this list of conditions and the following disclaimer.\n 2. Redistributions in binary form must reproduce the above copyright\n    notice, this list of conditions and the following disclaimer in the\n    documentation and/or other materials provided with the distribution.\n 3. Neither the name of the author nor the names of other contributors\n    may be used to endorse or promote products derived from this software\n    without specific prior written permission.\n .\n THIS SOFTWARE IS PROVIDED BY THE AUTHOR AND CONTRIBUTORS ``AS IS'' AND\n ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE\n IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE\n ARE DISCLAIMED.  IN NO EVENT SHALL THE AUTHOR OR CONTRIBUTORS BE LIABLE\n FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL\n DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS\n OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)\n HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT\n LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY\n OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF\n SUCH DAMAGE.\n\n\nLLVM 19.1.7 · compiler-rt builtins. Source: https://github.com/llvm/llvm-project/tree/llvmorg-19.1.7/compiler-rt\n\n==============================================================================\nThe LLVM Project is under the Apache License v2.0 with LLVM Exceptions:\n==============================================================================\n\n                                 Apache License\n                           Version 2.0, January 2004\n                        http://www.apache.org/licenses/\n\n    TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION\n\n    1. Definitions.\n\n      \"License\" shall mean the terms and conditions for use, reproduction,\n      and distribution as defined by Sections 1 through 9 of this document.\n\n      \"Licensor\" shall mean the copyright owner or entity authorized by\n      the copyright owner that is granting the License.\n\n      \"Legal Entity\" shall mean the union of the acting entity and all\n      other entities that control, are controlled by, or are under common\n      control with that entity. For the purposes of this definition,\n      \"control\" means (i) the power, direct or indirect, to cause the\n      direction or management of such entity, whether by contract or\n      otherwise, or (ii) ownership of fifty percent (50%) or more of the\n      outstanding shares, or (iii) beneficial ownership of such entity.\n\n      \"You\" (or \"Your\") shall mean an individual or Legal Entity\n      exercising permissions granted by this License.\n\n      \"Source\" form shall mean the preferred form for making modifications,\n      including but not limited to software source code, documentation\n      source, and configuration files.\n\n      \"Object\" form shall mean any form resulting from mechanical\n      transformation or translation of a Source form, including but\n      not limited to compiled object code, generated documentation,\n      and conversions to other media types.\n\n      \"Work\" shall mean the work of authorship, whether in Source or\n      Object form, made available under the License, as indicated by a\n      copyright notice that is included in or attached to the work\n      (an example is provided in the Appendix below).\n\n      \"Derivative Works\" shall mean any work, whether in Source or Object\n      form, that is based on (or derived from) the Work and for which the\n      editorial revisions, annotations, elaborations, or other modifications\n      represent, as a whole, an original work of authorship. For the purposes\n      of this License, Derivative Works shall not include works that remain\n      separable from, or merely link (or bind by name) to the interfaces of,\n      the Work and Derivative Works thereof.\n\n      \"Contribution\" shall mean any work of authorship, including\n      the original version of the Work and any modifications or additions\n      to that Work or Derivative Works thereof, that is intentionally\n      submitted to Licensor for inclusion in the Work by the copyright owner\n      or by an individual or Legal Entity authorized to submit on behalf of\n      the copyright owner. For the purposes of this definition, \"submitted\"\n      means any form of electronic, verbal, or written communication sent\n      to the Licensor or its representatives, including but not limited to\n      communication on electronic mailing lists, source code control systems,\n      and issue tracking systems that are managed by, or on behalf of, the\n      Licensor for the purpose of discussing and improving the Work, but\n      excluding communication that is conspicuously marked or otherwise\n      designated in writing by the copyright owner as \"Not a Contribution.\"\n\n      \"Contributor\" shall mean Licensor and any individual or Legal Entity\n      on behalf of whom a Contribution has been received by Licensor and\n      subsequently incorporated within the Work.\n\n    2. Grant of Copyright License. Subject to the terms and conditions of\n      this License, each Contributor hereby grants to You a perpetual,\n      worldwide, non-exclusive, no-charge, royalty-free, irrevocable\n      copyright license to reproduce, prepare Derivative Works of,\n      publicly display, publicly perform, sublicense, and distribute the\n      Work and such Derivative Works in Source or Object form.\n\n    3. Grant of Patent License. Subject to the terms and conditions of\n      this License, each Contributor hereby grants to You a perpetual,\n      worldwide, non-exclusive, no-charge, royalty-free, irrevocable\n      (except as stated in this section) patent license to make, have made,\n      use, offer to sell, sell, import, and otherwise transfer the Work,\n      where such license applies only to those patent claims licensable\n      by such Contributor that are necessarily infringed by their\n      Contribution(s) alone or by combination of their Contribution(s)\n      with the Work to which such Contribution(s) was submitted. If You\n      institute patent litigation against any entity (including a\n      cross-claim or counterclaim in a lawsuit) alleging that the Work\n      or a Contribution incorporated within the Work constitutes direct\n      or contributory patent infringement, then any patent licenses\n      granted to You under this License for that Work shall terminate\n      as of the date such litigation is filed.\n\n    4. Redistribution. You may reproduce and distribute copies of the\n      Work or Derivative Works thereof in any medium, with or without\n      modifications, and in Source or Object form, provided that You\n      meet the following conditions:\n\n      (a) You must give any other recipients of the Work or\n          Derivative Works a copy of this License; and\n\n      (b) You must cause any modified files to carry prominent notices\n          stating that You changed the files; and\n\n      (c) You must retain, in the Source form of any Derivative Works\n          that You distribute, all copyright, patent, trademark, and\n          attribution notices from the Source form of the Work,\n          excluding those notices that do not pertain to any part of\n          the Derivative Works; and\n\n      (d) If the Work includes a \"NOTICE\" text file as part of its\n          distribution, then any Derivative Works that You distribute must\n          include a readable copy of the attribution notices contained\n          within such NOTICE file, excluding those notices that do not\n          pertain to any part of the Derivative Works, in at least one\n          of the following places: within a NOTICE text file distributed\n          as part of the Derivative Works; within the Source form or\n          documentation, if provided along with the Derivative Works; or,\n          within a display generated by the Derivative Works, if and\n          wherever such third-party notices normally appear. The contents\n          of the NOTICE file are for informational purposes only and\n          do not modify the License. You may add Your own attribution\n          notices within Derivative Works that You distribute, alongside\n          or as an addendum to the NOTICE text from the Work, provided\n          that such additional attribution notices cannot be construed\n          as modifying the License.\n\n      You may add Your own copyright statement to Your modifications and\n      may provide additional or different license terms and conditions\n      for use, reproduction, or distribution of Your modifications, or\n      for any such Derivative Works as a whole, provided Your use,\n      reproduction, and distribution of the Work otherwise complies with\n      the conditions stated in this License.\n\n    5. Submission of Contributions. Unless You explicitly state otherwise,\n      any Contribution intentionally submitted for inclusion in the Work\n      by You to the Licensor shall be under the terms and conditions of\n      this License, without any additional terms or conditions.\n      Notwithstanding the above, nothing herein shall supersede or modify\n      the terms of any separate license agreement you may have executed\n      with Licensor regarding such Contributions.\n\n    6. Trademarks. This License does not grant permission to use the trade\n      names, trademarks, service marks, or product names of the Licensor,\n      except as required for reasonable and customary use in describing the\n      origin of the Work and reproducing the content of the NOTICE file.\n\n    7. Disclaimer of Warranty. Unless required by applicable law or\n      agreed to in writing, Licensor provides the Work (and each\n      Contributor provides its Contributions) on an \"AS IS\" BASIS,\n      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or\n      implied, including, without limitation, any warranties or conditions\n      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A\n      PARTICULAR PURPOSE. You are solely responsible for determining the\n      appropriateness of using or redistributing the Work and assume any\n      risks associated with Your exercise of permissions under this License.\n\n    8. Limitation of Liability. In no event and under no legal theory,\n      whether in tort (including negligence), contract, or otherwise,\n      unless required by applicable law (such as deliberate and grossly\n      negligent acts) or agreed to in writing, shall any Contributor be\n      liable to You for damages, including any direct, indirect, special,\n      incidental, or consequential damages of any character arising as a\n      result of this License or out of the use or inability to use the\n      Work (including but not limited to damages for loss of goodwill,\n      work stoppage, computer failure or malfunction, or any and all\n      other commercial damages or losses), even if such Contributor\n      has been advised of the possibility of such damages.\n\n    9. Accepting Warranty or Additional Liability. While redistributing\n      the Work or Derivative Works thereof, You may choose to offer,\n      and charge a fee for, acceptance of support, warranty, indemnity,\n      or other liability obligations and/or rights consistent with this\n      License. However, in accepting such obligations, You may act only\n      on Your own behalf and on Your sole responsibility, not on behalf\n      of any other Contributor, and only if You agree to indemnify,\n      defend, and hold each Contributor harmless for any liability\n      incurred by, or claims asserted against, such Contributor by reason\n      of your accepting any such warranty or additional liability.\n\n    END OF TERMS AND CONDITIONS\n\n    APPENDIX: How to apply the Apache License to your work.\n\n      To apply the Apache License to your work, attach the following\n      boilerplate notice, with the fields enclosed by brackets \"[]\"\n      replaced with your own identifying information. (Don't include\n      the brackets!)  The text should be enclosed in the appropriate\n      comment syntax for the file format. We also recommend that a\n      file or class name and description of purpose be included on the\n      same \"printed page\" as the copyright notice for easier\n      identification within third-party archives.\n\n    Copyright [yyyy] [name of copyright owner]\n\n    Licensed under the Apache License, Version 2.0 (the \"License\");\n    you may not use this file except in compliance with the License.\n    You may obtain a copy of the License at\n\n       http://www.apache.org/licenses/LICENSE-2.0\n\n    Unless required by applicable law or agreed to in writing, software\n    distributed under the License is distributed on an \"AS IS\" BASIS,\n    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n    See the License for the specific language governing permissions and\n    limitations under the License.\n\n\n---- LLVM Exceptions to the Apache 2.0 License ----\n\nAs an exception, if, as a result of your compiling your source code, portions\nof this Software are embedded into an Object form of such source code, you\nmay redistribute such embedded portions in such Object form without complying\nwith the conditions of Sections 4(a), 4(b) and 4(d) of the License.\n\nIn addition, if you combine or link compiled forms of this Software with\nsoftware that is licensed under the GPLv2 (\"Combined Software\") and if a\ncourt of competent jurisdiction determines that the patent provision (Section\n3), the indemnity provision (Section 9) or other Section of the License\nconflicts with the conditions of the GPLv2, you may retroactively and\nprospectively choose to deem waived or otherwise exclude such Section(s) of\nthe License, but only in their entirety and only with respect to the Combined\nSoftware.\n\n==============================================================================\nSoftware from third parties included in the LLVM Project:\n==============================================================================\nThe LLVM Project contains third party software which is under different license\nterms. All such code will be identified clearly using at least one of two\nmechanisms:\n1) It will be in a separate directory tree with its own `LICENSE.txt` or\n   `LICENSE` file at the top containing the specific license and restrictions\n   which apply to that software, or\n2) It will contain specific license and restriction terms at the top of every\n   file.\n\n==============================================================================\nLegacy LLVM License (https://llvm.org/docs/DeveloperPolicy.html#legacy):\n==============================================================================\n\nThe compiler_rt library is dual licensed under both the University of Illinois\n\"BSD-Like\" license and the MIT license.  As a user of this code you may choose\nto use it under either license.  As a contributor, you agree to allow your code\nto be used under both.\n\nFull text of the relevant licenses is included below.\n\n==============================================================================\n\nUniversity of Illinois/NCSA\nOpen Source License\n\nCopyright (c) 2009-2019 by the contributors listed in CREDITS.TXT\n\nAll rights reserved.\n\nDeveloped by:\n\n    LLVM Team\n\n    University of Illinois at Urbana-Champaign\n\n    http://llvm.org\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of\nthis software and associated documentation files (the \"Software\"), to deal with\nthe Software without restriction, including without limitation the rights to\nuse, copy, modify, merge, publish, distribute, sublicense, and/or sell copies\nof the Software, and to permit persons to whom the Software is furnished to do\nso, subject to the following conditions:\n\n    * Redistributions of source code must retain the above copyright notice,\n      this list of conditions and the following disclaimers.\n\n    * Redistributions in binary form must reproduce the above copyright notice,\n      this list of conditions and the following disclaimers in the\n      documentation and/or other materials provided with the distribution.\n\n    * Neither the names of the LLVM Team, University of Illinois at\n      Urbana-Champaign, nor the names of its contributors may be used to\n      endorse or promote products derived from this Software without specific\n      prior written permission.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS\nFOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE\nCONTRIBUTORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS WITH THE\nSOFTWARE.\n\n==============================================================================\n\nCopyright (c) 2009-2015 by the contributors listed in CREDITS.TXT\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in\nall copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN\nTHE SOFTWARE.\n",
  "hero": "assets/processor.webp"
};