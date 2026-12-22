import { build } from 'vite';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outDir = 'docs';
await build({ base: '/kr5-react-shop/', build: { outDir, emptyOutDir: true } });
await writeFile(join(outDir, '.nojekyll'), '');
await copyFile(join(outDir, 'index.html'), join(outDir, '404.html'));

const products = JSON.parse(await readFile('public/products.json', 'utf8'));
const routes = ['catalog', 'cart', 'order', 'favorites',
  ...products.map(product => 'catalog/' + product.id)];

for (const route of routes) {
  const dir = join(outDir, route);
  await mkdir(dir, { recursive: true });
  await copyFile(join(outDir, 'index.html'), join(dir, 'index.html'));
}
