import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const sourceHtml = readFileSync(resolve(dist, 'index.html'), 'utf8');
const css = readFileSync(resolve(dist, 'styles.css'), 'utf8');
const js = readFileSync(resolve(dist, 'app.js'), 'utf8');
const template = readFileSync(resolve(root, 'worker', 'entry.template.js'), 'utf8');
const workerJs = ['3hreeto8ighty', 'threetimess', 'mschf', 'pleasenofollow_official'].reduce((source, handle) => {
  const assetPath = `/assets/brand-avatars/${handle}.jpg`;
  const asset = readFileSync(resolve(dist, 'assets', 'brand-avatars', `${handle}.jpg`));
  if (!source.includes(assetPath)) throw new Error(`Worker avatar reference was not found: ${handle}`);
  return source.replaceAll(assetPath, `data:image/jpeg;base64,${asset.toString('base64')}`);
}, js);
const html = sourceHtml
  .replace('<link rel="stylesheet" href="styles.css">', () => `<style>\n${css}\n</style>`)
  .replace('<script src="app.js"></script>', () => `<script>\n${workerJs}\n</script>`);
if (html.includes('href="styles.css"') || html.includes('src="app.js"')) {
  throw new Error('Could not inline the site assets into the Worker page.');
}
const output = template.replace('__PAGE_JSON__', () => JSON.stringify(html));
if (output === template) throw new Error('Worker page placeholder was not replaced.');
mkdirSync(resolve(dist, 'server'), { recursive: true });
writeFileSync(resolve(dist, 'server', 'index.js'), output, 'utf8');
console.log('Built the Worker-compatible API runtime bundle.');
