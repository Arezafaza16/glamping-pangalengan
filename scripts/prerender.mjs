// Injects server-rendered HTML into dist/index.html so crawlers see real content.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const { render } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);
const file = path.join(dist, 'index.html');
const html = fs.readFileSync(file, 'utf-8');
if (!html.includes('<!--app-html-->')) throw new Error('placeholder missing in dist/index.html');
let out = html.replace('<!--app-html-->', render());
// Inline the (small, ~9 KB gzipped) stylesheet so first paint needs no extra request.
out = out.replace(/<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/, (_, href) =>
  `<style>${fs.readFileSync(path.join(dist, href), 'utf-8')}</style>`);
// Start the app bundle only after the prerendered page has loaded, so JS never
// delays first paint. Without JS the page is fully readable and links still work.
out = out.replace(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/, (_, src) =>
  `<script>(function(){function go(){var s=document.createElement('script');s.type='module';s.src='${src}';document.head.appendChild(s)}` +
  `if(document.readyState==='complete')go();else addEventListener('load',go)})()</script>`);
if (/<script type="module"[^>]*src=/.test(out)) throw new Error('app script was not deferred');
fs.writeFileSync(file, out);
fs.rmSync(path.resolve('dist-ssr'), { recursive: true, force: true });
console.log('Prerendered dist/index.html');
