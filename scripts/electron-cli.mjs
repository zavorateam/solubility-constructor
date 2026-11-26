import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const COMPILE_TARGET_SPECS = {
  win_32: {
    id: 'win_32',
    label: 'Windows 32-bit (ia32)',
    platformFlag: '--win',
    targets: ['portable', 'dir'],
    archFlags: ['--ia32'],
    // Modern Electron no longer publishes win32-ia32 binaries (404). Pin the
    // last LTS line that still ships 32-bit Windows artifacts for this target.
    electronVersion: '22.3.27',
    outputSubdir: 'dist/desktop/win_32',
  },
  win_64: {
    id: 'win_64',
    label: 'Windows 64-bit (x64)',
    platformFlag: '--win',
    targets: ['portable', 'dir'],
    archFlags: ['--x64'],
    outputSubdir: 'dist/desktop/win_64',
  },
  arm_64: {
    id: 'arm_64',
    label: 'ARM64 (Linux + Windows portable)',
    platformFlag: '--linux',
    targets: ['AppImage', 'tar.gz'],
    archFlags: ['--arm64'],
    extraPlatformRuns: [
      {
        platformFlag: '--win',
        targets: ['portable', 'dir'],
        archFlags: ['--arm64'],
      },
    ],
    outputSubdir: 'dist/desktop/arm_64',
  },
  linux_multilib: {
    id: 'linux_multilib',
    label: 'Linux multilib (x86_64/multilib AppImage + tar.gz)',
    platformFlag: '--linux',
    targets: ['AppImage', 'tar.gz'],
    archFlags: ['--x64'],
    outputSubdir: 'dist/desktop/linux_multilib',
  },
  linux_64: {
    id: 'linux_64',
    label: 'Linux 64-bit (x64 AppImage + tar.gz)',
    platformFlag: '--linux',
    targets: ['AppImage', 'tar.gz'],
    archFlags: ['--x64'],
    outputSubdir: 'dist/desktop/linux_64',
  },
};

export function detectPackageManager(argv = process.argv, env = process.env, rootDir = ROOT_DIR) {
  const explicit = argv.find((arg) => arg.startsWith('--pm='));
  if (explicit) {
    const val = explicit.slice(5).trim().toLowerCase();
    if (val === 'pnpm' || val === 'npm') {
      return val;
    }
  }
  const execPath = (env.npm_execpath || env.npm_config_user_agent || '').toLowerCase();
  if (execPath.includes('pnpm')) {
    return 'pnpm';
  }
  if (fs.existsSync(path.join(rootDir, 'pnpm-lock.yaml')) && !fs.existsSync(path.join(rootDir, 'package-lock.json'))) {
    return 'pnpm';
  }
  return 'npm';
}

export function resolveBinary(binName, rootDir = ROOT_DIR) {
  const exe = process.platform === 'win32' ? `${binName}.cmd` : binName;
  const localPath = path.join(rootDir, 'node_modules', '.bin', exe);
  if (fs.existsSync(localPath)) {
    return localPath;
  }
  return null;
}

export function buildElectronBuilderArgs(targetId) {
  const spec = COMPILE_TARGET_SPECS[targetId];
  if (!spec) {
    throw new Error(
      `Unknown compile target "${targetId}". Supported targets: ${Object.keys(COMPILE_TARGET_SPECS).join(', ')}, all`,
    );
  }
  const baseRun = [
    '--config',
    'electron-builder.config.cjs',
    '--publish',
    'never',
    spec.platformFlag,
    ...spec.targets,
    ...spec.archFlags,
    `-c.directories.output=${spec.outputSubdir}`,
  ];
  if (spec.electronVersion) {
    baseRun.push(`-c.electronVersion=${spec.electronVersion}`);
  }
  const runs = [baseRun];
  if (Array.isArray(spec.extraPlatformRuns)) {
    for (const extra of spec.extraPlatformRuns) {
      const extraRun = [
        '--config',
        'electron-builder.config.cjs',
        '--publish',
        'never',
        extra.platformFlag,
        ...extra.targets,
        ...extra.archFlags,
        `-c.directories.output=${spec.outputSubdir}`,
      ];
      if (spec.electronVersion) {
        extraRun.push(`-c.electronVersion=${spec.electronVersion}`);
      }
      runs.push(extraRun);
    }
  }
  return runs;
}

export function resolveCompileTargets(args) {
  const requested = args.filter((a) => !a.startsWith('-'));
  if (requested.length === 0 || requested.includes('all')) {
    return Object.keys(COMPILE_TARGET_SPECS);
  }
  for (const target of requested) {
    if (!(target in COMPILE_TARGET_SPECS)) {
      throw new Error(
        `Unknown target "${target}". Valid targets: ${Object.keys(COMPILE_TARGET_SPECS).join(', ')}, all`,
      );
    }
  }
  return requested;
}

function runSyncOrThrow(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    ...opts,
  });
  if (res.status !== 0) {
    throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}`);
  }
}

function ensureElectronPackages(pm, { needBuilder = false, dryRun = false } = {}) {
  const missing = [];
  if (!resolveBinary('electron')) {
    missing.push('electron');
  }
  if (needBuilder && !resolveBinary('electron-builder')) {
    missing.push('electron-builder');
  }
  if (missing.length === 0) {
    return;
  }
  const installArgs =
    pm === 'pnpm' ? ['add', '-D', ...missing] : ['install', '--no-save', '-D', ...missing];
  console.log(`[electron-cli] Installing ${missing.join(', ')} via ${pm}...`);
  if (dryRun) {
    console.log(`[dry-run] ${pm} ${installArgs.join(' ')}`);
    return;
  }
  runSyncOrThrow(pm, installArgs);
}

function ensureStandaloneBuilt(pm, { dryRun = false, force = false } = {}) {
  const standaloneHtml = path.join(ROOT_DIR, 'dist', 'standalone', 'index.html');
  if (!force && fs.existsSync(standaloneHtml)) {
    return;
  }
  console.log(`[electron-cli] Building single-file offline bundle via ${pm} run build...`);
  if (dryRun) {
    console.log(`[dry-run] ${pm} run build`);
    return;
  }
  runSyncOrThrow(pm, ['run', 'build']);
}

function waitForUrl(url, timeoutMs = 45000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) {
          resolve();
        } else {
          retry();
        }
      });
      req.on('error', retry);
      req.setTimeout(1500, () => {
        req.destroy();
        retry();
      });
    };
    const retry = () => {
      if (Date.now() - started > timeoutMs) {
        reject(new Error(`Timed out waiting for dev server at ${url}`));
        return;
      }
      setTimeout(check, 500);
    };
    check();
  });
}

async function handleRun(pm, { dryRun }) {
  ensureStandaloneBuilt(pm, { dryRun });
  ensureElectronPackages(pm, { needBuilder: false, dryRun });
  const electronBin = resolveBinary('electron') ?? 'electron';
  if (dryRun) {
    console.log(`[dry-run] ${electronBin} electron/main.cjs`);
    return;
  }
  const child = spawn(electronBin, ['electron/main.cjs'], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  await new Promise((resolve, reject) => {
    child.on('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`Electron exited with code ${code}`)),
    );
    child.on('error', reject);
  });
}

async function handleRunDev(pm, { dryRun }) {
  ensureElectronPackages(pm, { needBuilder: false, dryRun });
  const devUrl = 'http://127.0.0.1:3000';
  const electronBin = resolveBinary('electron') ?? 'electron';
  if (dryRun) {
    console.log(`[dry-run] ${pm} run dev (background)`);
    console.log(`[dry-run] ELECTRON_DEV_URL=${devUrl} ${electronBin} electron/main.cjs`);
    return;
  }

  const devProc = spawn(pm, ['run', 'dev'], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  const stopDev = () => {
    if (!devProc.killed) {
      devProc.kill('SIGTERM');
    }
  };
  process.on('SIGINT', stopDev);
  process.on('SIGTERM', stopDev);

  try {
    await waitForUrl(devUrl);
    const electronProc = spawn(electronBin, ['electron/main.cjs'], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env: { ...process.env, ELECTRON_DEV_URL: devUrl },
    });
    await new Promise((resolve) => {
      electronProc.on('exit', () => resolve());
      electronProc.on('error', () => resolve());
    });
  } finally {
    stopDev();
  }
}

function handleCompile(pm, restArgs, { dryRun }) {
  const targets = resolveCompileTargets(restArgs);
  ensureStandaloneBuilt(pm, { dryRun, force: true });
  ensureElectronPackages(pm, { needBuilder: true, dryRun });
  const builderBin = resolveBinary('electron-builder') ?? 'electron-builder';

  for (const targetId of targets) {
    const spec = COMPILE_TARGET_SPECS[targetId];
    const invocations = buildElectronBuilderArgs(targetId);
    console.log(`[electron-cli] Compiling target "${targetId}" (${spec.label}) -> ${spec.outputSubdir}`);
    for (const args of invocations) {
      if (dryRun) {
        console.log(`[dry-run] ${builderBin} ${args.join(' ')}`);
      } else {
        runSyncOrThrow(builderBin, args);
      }
    }
  }
}

export async function main(argv = process.argv.slice(2)) {
  const command = argv[0] ?? 'run';
  const rest = argv.slice(1);
  const dryRun = argv.includes('--dry-run');
  const pm = detectPackageManager(argv);

  switch (command) {
    case 'run':
      await handleRun(pm, { dryRun });
      return;
    case 'run-dev':
      await handleRunDev(pm, { dryRun });
      return;
    case 'compile':
      handleCompile(pm, rest, { dryRun });
      return;
    default:
      throw new Error(`Unknown command "${command}". Expected: run, run-dev, compile`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`[electron-cli] ${err.message}`);
    process.exit(1);
  });
}
