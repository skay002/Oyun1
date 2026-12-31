import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const [html, css, prototype, art, game] = await Promise.all([
  read('index.html'),
  read('styles.css'),
  read('src/prototype.js'),
  read('src/art.js'),
  read('src/game.js'),
]);

const bundle = (source) => source
  .replace(/^export /gm, '')
  .replace(/import\s*\{[\s\S]*?\}\s*from\s*'\.\/[^']+';/g, '');
const bundledScript = [prototype, art, game].map(bundle).join('\n');
const standalone = html
  .replace('<link rel="stylesheet" href="./styles.css">', `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="./src/game.js"></script>', `<script>\n${bundledScript}\n</script>`);

if (!standalone.includes('<style>') || !standalone.includes('<script>')) {
  throw new Error('Standalone HTML üretimi sırasında stil veya script eklenemedi.');
}

if (standalone.includes('./src/game.js') || bundledScript.includes('</script>') || bundledScript.includes("from './")) {
  throw new Error('Standalone HTML üretimi sırasında beklenmeyen bir bağlantı bulundu.');
}

await writeFile(new URL('bir-zamanlar.html', root), standalone);
console.log('bir-zamanlar.html oluşturuldu.');
