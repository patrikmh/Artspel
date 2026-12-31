// The regular site uses relative URLs. The single-file build supplies the same
// resources in an inert JSON block, so opening the game needs no file server.
const node = globalThis.document?.getElementById?.('efterbild-archive');
const archive = node?.textContent ? JSON.parse(node.textContent) : null;

// The single file has no room for New York. There the flat board is played.
export const roomy = !archive || !!archive.files['ny-stone.webp'];

export function assetURL(name) {
  if (!archive) return 'assets/' + name;
  const url = archive.files[name];
  if (!url) throw new Error('Missing from the game file: ' + name);
  return url;
}

if (archive) {
  node.remove();
  document.documentElement.style.setProperty('--efterbild-night', 'url("' + assetURL('night.jpg') + '")');
}

export function printWorkerURL() {
  if (!archive) return new URL('./toile.js', import.meta.url);
  return URL.createObjectURL(new Blob([archive.worker], {type:'text/javascript'}));
}
