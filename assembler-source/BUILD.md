# NASM 3.02 browser build

The browser API is `await NasmAssembler.assemble(source, {bits:64})`. It returns `{ok, bytes:Uint8Array, diagnostics}`. The engine assembles a flat binary in a new, memory-only WASI filesystem per invocation. Only the compiler executes in the browser worker.

The build used the NASM 3.02 source release, Clang/LLD/llvm-ar 19.1.7, wasi-libc 574b88d, @bjorn3/browser_wasi_shim 0.4.2 and esbuild. The compiler binary is included as assembler-core.wasm. The standalone JavaScript embeds a gzip-compressed copy.

## Rebuilding the compiler

Unpack the NASM 3.02 source release. In nasmlib/path.c, add `defined(__wasi__) ||` to the preprocessor branch beginning `#elif defined(unix) ||` to select Unix-style slash-separated paths. With a working WASI toolchain on PATH, configure with:

```sh
CC="clang --target=wasm32-wasi --sysroot=$WASI_SYSROOT" \
  AR=llvm-ar RANLIB=llvm-ranlib CFLAGS="-Oz -fno-ident -Wno-unused" \
  LDFLAGS="-Wl,-z,stack-size=1048576 -Wl,--max-memory=134217728 -Wl,--strip-all" \
  ./configure --host=wasm32-wasi --build=x86_64-linux-gnu --disable-debug --disable-gdb
make -j8 nasm
```

The resulting `nasm` is a WebAssembly binary. Copy it as `assembler-core.wasm`. To regenerate the JavaScript, place `@bjorn3/browser_wasi_shim` in `shim/` next to these source files and run `esbuild worker.mjs --bundle --minify --format=iife --platform=browser --outfile=worker.bundle.js`. Run `python3 pack.py` to embed the binary, worker and adjacent notices. Bounds in this browser playground are 128 KiB source, 256 KiB output, 5 seconds per invocation, 128 MiB linear memory, 20,000 preprocessor repeats, 100,000 source lines, and 100 assembler passes.
