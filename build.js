// Assembles the iPad web app: official fheroes2 Emscripten build (folder x) + our page (folder src).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
// run from the repository folder: node build.js
const out = __dirname;

// default icons (fheroes2, see LICENSE-ART) are kept as files in the repository

const engine = ['fheroes2.js', 'fheroes2.wasm', 'fheroes2.data', 'fheroes2.jpeg', 'LICENSE', 'LICENSE-ART'];

fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Heroes II iPad', short_name: 'Heroes II', lang: 'fr', start_url: './', scope: './', display: 'fullscreen', orientation: 'landscape',
  background_color: '#000000', theme_color: '#000000',
  icons: [192, 512].map(s => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
}, null, 1));

const files = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', ...engine.slice(0, 4),
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'];
const hash = crypto.createHash('sha1');
for (const f of ['index.html', 'icon-180.png', ...engine]) hash.update(fs.readFileSync(path.join(out, f)));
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
