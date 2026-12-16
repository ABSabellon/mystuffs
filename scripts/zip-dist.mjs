// Zips the contents of dist/ into release/up-team.zip (index.html at the zip root).
import AdmZip from 'adm-zip';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const dist = resolve('dist');
const out = resolve('release', 'up-team.zip');

if (!existsSync(dist)) {
  console.error('dist/ not found. Run the Vite build first.');
  process.exit(1);
}

mkdirSync(dirname(out), { recursive: true });
rmSync(out, { force: true });

const zip = new AdmZip();
zip.addLocalFolder(dist);
zip.writeZip(out);

const kb = (statSync(out).size / 1024).toFixed(1);
console.log(`Created ${out} (${kb} kB)`);
