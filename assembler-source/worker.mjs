import { WASI, File, OpenFile, ConsoleStdout, PreopenDirectory } from './shim/dist/index.js';

const maximumOutput = 256 * 1024;
const diagnosticsMaximum = 8192;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function checkLength(position) {
  if (BigInt(position) > BigInt(maximumOutput)) {
    throw new Error('Երկուական արդյունքը գերազանցում է 256 KiB սահմանը։');
  }
}
const originalWrite = OpenFile.prototype.fd_write;
OpenFile.prototype.fd_write = function (data) {
  checkLength(this.file_pos + BigInt(data.length));
  return originalWrite.call(this, data);
};
const originalResize = OpenFile.prototype.fd_filestat_set_size;
OpenFile.prototype.fd_filestat_set_size = function (size) {
  checkLength(size);
  return originalResize.call(this, size);
};

export async function assembleModule(module, source, bits) {
  let diagnostics = '';
  const capture = new ConsoleStdout(data => {
    if (diagnostics.length >= diagnosticsMaximum) return;
    diagnostics += textDecoder.decode(data).slice(0, diagnosticsMaximum - diagnostics.length);
  });
  const directory = new PreopenDirectory('.', [
    ['main.asm', new File(textEncoder.encode(source), {readonly: true})],
  ]);
  const fds = [new OpenFile(new File([])), capture, capture, directory];
  const args = ['nasm', '-f', 'bin', '--bits', String(bits),
    '--limit-rep', '20000', '--limit-lines', '100000', '--limit-passes', '100',
    '-o', 'main.bin', 'main.asm'];
  const wasi = new WASI(args, [], fds, {debug:false});
  const instance = await WebAssembly.instantiate(module, {wasi_snapshot_preview1: wasi.wasiImport});
  const status = wasi.start(instance);
  if (status !== 0) return {ok:false, bytes:new Uint8Array(), diagnostics:diagnostics.trim() || 'NASM-ն ավարտվել է սխալով։'};
  const binary = directory.dir.contents.get('main.bin');
  if (!binary) throw new Error('NASM-ը չստեղծեց ելքային ֆայլը։');
  return {ok:true, bytes:binary.data.slice(), diagnostics:diagnostics.trim()};
}

if (typeof self !== 'undefined') {
  self.onmessage = async event => {
    try {
      const {module,source,bits} = event.data;
      const result = await assembleModule(module, source, bits);
      self.postMessage(result, [result.bytes.buffer]);
    } catch (error) {
      self.postMessage({ok:false, bytes:new Uint8Array(), diagnostics:String(error.message || error)});
    }
  };
}
