// Run with npm run build:standalone. This only consumes the normal web build.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, 'dist', file), 'utf8');
const git = (...args) => execFileSync('git', args, {
  cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
}).trim();

function revision() {
  // A checkout with local edits must not claim to be a clean release.
  try {
    const sha = git('rev-parse', 'HEAD');
    const dirty = git('status', '--porcelain', '--untracked-files=normal');
    return [sha, dirty ? '-local' : ''];
  } catch {
    return ['local', '']; // e.g. a source ZIP
  }
}

const [sha, suffix] = revision();
const mime = {jpg:'image/jpeg', mp3:'audio/mpeg', wasm:'application/wasm', ttf:'font/ttf'};
const files = {};
const licenses = [];
for (const name of readdirSync(join(root, 'dist/assets')).sort()) {
  // New York är för stort för en enda fil. Där visas det platta kapitlet.
  if (name === 'folk' || name === 'night' || /^(v-)?ny-/.test(name)) continue;
  const ext = name.split('.').pop();
  if (ext === 'txt') {
    licenses.push(read('assets/' + name));
    continue;
  }
  assert(mime[ext], 'Okänt filformat i dist/assets: ' + name);
  const bytes = readFileSync(join(root, 'dist/assets', name));
  assert(bytes.length, 'Tom fil: ' + name);
  files[name] = 'data:' + mime[ext] + ';base64,' + bytes.toString('base64');
}

// Människorna i Stjärnenatt. Kropparna är redan text och läggs in som de är.
for (const name of readdirSync(join(root, 'dist/assets/night')).sort()) {
  const bytes = readFileSync(join(root, 'dist/assets/night', name));
  assert(bytes.length && /\.(json|webp)$/.test(name), 'Okänd fil i dist/assets/night: ' + name);
  files['night/' + name] = name.endsWith('.json')
    ? 'data:application/json,' + bytes.toString('latin1').trim().replaceAll('"', '%22')
    : 'data:image/webp;base64,' + bytes.toString('base64');
}

for (const name of ['night/hero.json','night/vincent.json','night/muscles.json','night/touch.webp','soft.wasm','s-foley.mp3','boogie.mp3','night.jpg','cormorant.ttf']) {
  assert(files[name], 'Saknar ' + name);
}
const font = files['cormorant.ttf'];
delete files['cormorant.ttf'];
const js = read('efterbild.js');
const worker = read('toile.js');
assert(js.includes('efterbild-archive') && worker.length, 'Kör npm run build:standalone');
const notices = licenses.join('\n\n');
assert(!/<\/script/i.test(js + notices), 'Oväntad avslutande skripttagg');
const archive = JSON.stringify({files, worker}).replaceAll('<', '\\u003c');

let html = read('index.html')
  .replace('<head>', '<head>\n<meta name="artspel-commit" content="' + sha + suffix + '">')
  .replace(/<link rel="preload"[^>]+>/g, '')
  .replace(/<link rel="stylesheet" href="([\w.-]+\.css)">/g, (_, file) => {
    const css = read(file)
      .replaceAll('url(assets/night.jpg)', 'var(--efterbild-night)')
      .replaceAll('url(assets/cormorant.ttf)', 'url("' + font + '")');
    assert(!/url\((?!["']?data:|#)/i.test(css), 'Extern resurs i ' + file);
    return '<style>' + css + '</style>';
  });
const entry = '<script type="module" src="efterbild.js"></script>';
assert(html.includes(entry), 'Hittar inte spelets startskript');
const template = html.replace(entry, '');
assert(!/<(?:link|script|img)\b[^>]*\b(?:src|href)=/i.test(template),
  'Webbsidan har fortfarande externa filer');
html = html.replace(entry, () => [
  '<script type="text/plain" id="licenses">' + notices + '</script>',
  '<script type="application/json" id="efterbild-archive">' + archive + '</script>',
  '<script type="module">' + js + '</script>'
].join('\n'));

const name = 'Efterbild-' + sha.slice(0,7) + suffix + '.html';
const out = join(root, 'build', name);
mkdirSync(join(root, 'build'), {recursive:true});
writeFileSync(out + '.part', html);
renameSync(out + '.part', out);
console.log('build/' + name, '(' + Buffer.byteLength(html) + ' bytes)');
