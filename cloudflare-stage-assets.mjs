import { cp, lstat, mkdir, readdir, rm } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const output = join(root, '.safod-assets');
const files = ['index.html', 'style.css', 'app.js'];
const collections = ['data', 'plots'];

async function verifyCollection(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await verifyCollection(path);
    else if (!entry.isFile()) throw new Error(`Unexpected non-regular static asset: ${path}`);
  }
}

for (const name of files) {
  if (!(await lstat(join(root, name))).isFile()) throw new Error(`Expected a regular file: ${name}`);
}
for (const name of collections) {
  const directory = join(root, name);
  if (!(await lstat(directory)).isDirectory()) throw new Error(`Expected a directory: ${name}`);
  await verifyCollection(directory);
}

await rm(output, { recursive: true, force: true });
await mkdir(output);
for (const name of [...files, ...collections]) {
  await cp(join(root, name), join(output, name), { recursive: true, mode: constants.COPYFILE_FICLONE });
}
console.log('Staged Explorer HTML, CSS, JS, catalog and plots.');
