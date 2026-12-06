/*! NASM 3.02, WASI build. Third-party notices accompany this distribution. */
(() => {
  'use strict';
  const wasmGzip = '__GZIP__';
  const workerCode = __WORKER__;
  let modulePromise;
  let workerURL;

  async function getModule() {
    if (!modulePromise) {
      modulePromise = (async () => {
        const text = atob(wasmGzip);
        const blob = new Blob([Uint8Array.from(text, char => char.charCodeAt(0))]);
        const stream = blob.stream().pipeThrough(new DecompressionStream('gzip'));
        return WebAssembly.compile(await new Response(stream).arrayBuffer());
      })();
    }
    return modulePromise;
  }

  function failure(message) {
    return {ok:false, bytes:new Uint8Array(), diagnostics:message};
  }

  async function assemble(source, options = {}) {
    if (typeof source !== 'string') return failure('Մուտքը պետք է լինի NASM կոդի տեքստ։');
    const bits = Number(options.bits ?? 64);
    if (![16,32,64].includes(bits)) return failure('Ընտրիր 16, 32 կամ 64 բիթ։');
    if (new TextEncoder().encode(source).length > 128 * 1024) return failure('Մուտքային ֆայլի սահմանը 128 KiB է։');
    try {
      const module = await getModule();
      if (!workerURL) workerURL = URL.createObjectURL(new Blob([workerCode], {type:'text/javascript'}));
      return await new Promise(resolve => {
        const worker = new Worker(workerURL);
        const timeout = setTimeout(() => finish(failure('Հավաքումը գերազանցեց 5 վայրկյանի սահմանը։')), 5000);
        function finish(result) {
          clearTimeout(timeout);
          worker.terminate();
          resolve(result);
        }
        worker.onmessage = event => finish(event.data);
        worker.onerror = event => finish(failure(event.message || 'Հավաքիչի վեբ միջավայրում սխալ առաջացավ։'));
        try { worker.postMessage({module,source,bits}); }
        catch (error) { finish(failure(String(error.message || error))); }
      });
    } catch (error) {
      return failure(String(error.message || error));
    }
  }
  globalThis.NasmAssembler = Object.freeze({version:'3.02', format:'bin', assemble});
})();
