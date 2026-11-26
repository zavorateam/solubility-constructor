import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectPackageManager } from './electron-cli.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function run(cmd, args) {
  const res = spawnSync(cmd, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

const args = process.argv.slice(2);
const pm = detectPackageManager(args);
const withElectron = args.includes('--electron') || args.includes('--compile');
const compileTargetArg = args.find((a) => !a.startsWith('-') && a !== 'all') ?? 'all';

console.log(`[build-local] Package manager: ${pm}`);

if (!fs.existsSync(path.join(ROOT_DIR, 'node_modules'))) {
  console.log(`[build-local] Installing dependencies with ${pm}...`);
  run(pm, ['install']);
}

console.log(`[build-local] Running single-HTML build with ${pm}...`);
run(pm, ['run', 'build']);

if (withElectron) {
  console.log(`[build-local] Compiling Electron bundles (${compileTargetArg})...`);
  run(pm, ['run', 'compile', '--', compileTargetArg]);
}

console.log('[build-local] Done. Standalone HTML: dist/standalone/solubility-table.html');
