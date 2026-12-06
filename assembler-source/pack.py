from pathlib import Path
import base64, gzip, json
here = Path(__file__).resolve().parent
wasm = (here / 'assembler-core.wasm').read_bytes()
encoded = base64.b64encode(gzip.compress(wasm, compresslevel=9, mtime=0)).decode('ascii')
worker = json.dumps((here / 'worker.bundle.js').read_text())
engine = (here / 'api-template.js').read_text().replace('__GZIP__', encoded).replace('__WORKER__', worker)
notices = (here / 'assembler-NOTICES.txt').read_text().replace('*/', '* /')
(here.parent / 'assets' / 'assembler-engine.js').write_text(engine + '\n/*!\n' + notices + '\n*/\n')
