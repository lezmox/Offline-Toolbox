import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const run = (script) => {
  console.log(`\n=== Running ${script} ===`);
  execFileSync(process.execPath, [path.join(__dirname, script)], { stdio: 'inherit' });
};

run('download-core.mjs');
run('download-maps-extra.mjs');
run('compress-maps.mjs');
run('download-ebooks.mjs');
run('download-pctools.mjs');
run('optimize-assets.mjs');
run('build-index.mjs');
console.log('\n=== Setup Complete ===');
