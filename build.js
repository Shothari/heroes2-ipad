// Assembles the iPad web app: official fheroes2 Emscripten build (folder x) + our page (folder src).
const fs = require('fs'), zlib = require('zlib'), path = require('path'), crypto = require('crypto');
const root = __dirname, out = path.join(root, 'site');
fs.mkdirSync(out, { recursive: true });

// original icon: a gold shield on a dark red field
function png(size) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size - .5, v = y / size;
    const half = v < .5 ? .3 : .3 * Math.sqrt(Math.max(0, 1 - ((v - .5) / .34) ** 2));
    let c = [88, 18, 24];
    if (v > .16 && v < .84 && Math.abs(u) < half) c = (Math.abs(u) < .045 || (v > .38 && v < .47)) ? [88, 18, 24] : [222, 178, 74];
    raw.set(c, y * (size * 3 + 1) + 1 + x * 3);
  }
  const crc = b => { let c = ~0; for (const n of b) { c ^= n; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return (~c) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4), body = Buffer.concat([Buffer.from(t), d]), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(body)); return Buffer.concat([l, body, e]); };
  const h = Buffer.alloc(13); h.writeUInt32BE(size, 0); h.writeUInt32BE(size, 4); h[8] = 8; h[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const s of [180, 192, 512]) fs.writeFileSync(path.join(out, `icon-${s}.png`), png(s));

const engine = ['fheroes2.js', 'fheroes2.wasm', 'fheroes2.data', 'fheroes2.jpeg', 'LICENSE', 'LICENSE-ART'];
for (const f of engine) fs.copyFileSync(path.join(root, 'x', f), path.join(out, f));
fs.copyFileSync(path.join(root, 'src', 'index.html'), path.join(out, 'index.html'));
fs.copyFileSync(__filename, path.join(out, 'build.js'));

fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Heroes II iPad', short_name: 'Heroes II', lang: 'fr', start_url: './', scope: './', display: 'fullscreen', orientation: 'landscape',
  background_color: '#000000', theme_color: '#000000',
  icons: [192, 512].map(s => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
}, null, 1));

const files = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', ...engine.slice(0, 4),
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'];
const hash = crypto.createHash('sha1');
for (const f of ['index.html', ...engine]) hash.update(fs.readFileSync(path.join(out, f)));
fs.writeFileSync(path.join(out, 'sw.js'), `const P="heroes2-ipad-",C=P+"${hash.digest('hex').slice(0, 8)}";
const FILES=${JSON.stringify(files)};
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
const cached=()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
e.respondWith(e.request.mode==="navigate"?fetch(e.request,{cache:"no-cache"}).then(r=>r.ok?r:cached().then(c=>c||r)).catch(cached):cached().then(r=>r||fetch(e.request)))});
`);
fs.writeFileSync(path.join(out, 'README.md'), `# Heroes II pour iPad

Version web de [fheroes2](https://github.com/ihhub/fheroes2) (GPL-2.0), installable sur l'écran d'accueil.
\`fheroes2.js\`, \`.wasm\` et \`.data\` sont la compilation Emscripten officielle, non modifiée.
Aucun fichier de Heroes of Might and Magic II n'est fourni : il faut posséder le jeu.
`);
console.log('ok', fs.readdirSync(out));
