import { cp, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const destination = resolve(root, 'dist');
await mkdir(destination, { recursive: true });
await cp(resolve(root, 'index.html'), resolve(destination, 'index.html'));
await cp(resolve(root, 'styles.css'), resolve(destination, 'styles.css'));
await cp(resolve(root, 'src'), resolve(destination, 'src'), { recursive: true });
console.log('Built static site in dist/');
