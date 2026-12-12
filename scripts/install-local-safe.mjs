import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(SCRIPT_DIR, '..');
const APP_NAME = 'solubility-constructor';
const EXECUTABLE = 'ai-studio-angular-app';

function exists(filePath) {
  try {
    fs.lstatSync(filePath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

function atomicWrite(filePath, contents, mode = 0o644) {
  const temporary = path.join(path.dirname(filePath), `.${path.basename(filePath)}.${randomUUID()}.tmp`);
  try {
    fs.writeFileSync(temporary, contents, { mode, flag: 'wx' });
    fs.renameSync(temporary, filePath);
  } catch (error) {
    fs.rmSync(temporary, { force: true });
    throw error;
  }
}

function atomicCopy(source, destination) {
  const temporary = path.join(path.dirname(destination), `.${path.basename(destination)}.${randomUUID()}.tmp`);
  try {
    fs.copyFileSync(source, temporary, fs.constants.COPYFILE_EXCL);
    fs.renameSync(temporary, destination);
  } catch (error) {
    fs.rmSync(temporary, { force: true });
    throw error;
  }
}

function verifyInstall(directory) {
  const executable = path.join(directory, EXECUTABLE);
  const resources = path.join(directory, 'resources');
  const archive = path.join(resources, 'app.asar');
  const executableStat = fs.lstatSync(executable);
  if (!executableStat.isFile() || (executableStat.mode & 0o111) === 0) {
    throw new Error(`Installed Electron executable is missing or not executable: ${executable}`);
  }
  const resourcesStat = fs.lstatSync(resources);
  if (!resourcesStat.isDirectory()) throw new Error(`Electron resources directory is invalid: ${resources}`);
  if (!fs.lstatSync(archive).isFile()) throw new Error(`Electron app archive is invalid: ${archive}`);
}

function quoteDesktopArg(value) {
  return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}

function replaceAtomicallySymlink(target, linkPath) {
  const temporary = path.join(path.dirname(linkPath), `.${path.basename(linkPath)}.${randomUUID()}.tmp`);
  try {
    fs.symlinkSync(target, temporary);
    fs.renameSync(temporary, linkPath);
  } catch (error) {
    fs.rmSync(temporary, { force: true });
    throw error;
  }
}

function installWithPaths(sourcePath, { dataHome, homeDir, projectDir, renameSync = fs.renameSync }) {
  const source = path.resolve(sourcePath);
  if (!exists(source) || !fs.statSync(source).isDirectory()) {
    throw new Error(`Install source directory does not exist: ${source}`);
  }

  fs.mkdirSync(dataHome, { recursive: true, mode: 0o755 });
  const actualDataHome = fs.realpathSync(dataHome);
  const appDir = path.join(actualDataHome, APP_NAME);
  const stage = fs.mkdtempSync(path.join(actualDataHome, `.${APP_NAME}.stage-`));
  const backup = path.join(actualDataHome, `${APP_NAME}.backup-${new Date().toISOString().replaceAll(':', '-')}-${randomUUID()}`);
  let newInstallAttempted = false;

  try {
    fs.cpSync(source, stage, { recursive: true, preserveTimestamps: true, dereference: false, errorOnExist: true });
    verifyInstall(stage);

    if (exists(appDir)) {
      renameSync(appDir, backup);
    }
    newInstallAttempted = true;
    renameSync(stage, appDir);

    const binDir = path.join(homeDir, '.local', 'bin');
    const applicationsDir = path.join(actualDataHome, 'applications');
    const iconDir = path.join(actualDataHome, 'icons', 'hicolor', '512x512', 'apps');
    fs.mkdirSync(binDir, { recursive: true, mode: 0o755 });
    fs.mkdirSync(applicationsDir, { recursive: true, mode: 0o755 });
    fs.mkdirSync(iconDir, { recursive: true, mode: 0o755 });

    const launcher = path.join(binDir, APP_NAME);
    replaceAtomicallySymlink(path.join(appDir, EXECUTABLE), launcher);

    const desktopTemplate = path.join(projectDir, 'packaging', `${APP_NAME}.desktop`);
    const desktop = fs.readFileSync(desktopTemplate, 'utf8');
    if (!desktop.includes('@EXEC@')) throw new Error(`Desktop template has no @EXEC@ placeholder: ${desktopTemplate}`);
    atomicWrite(path.join(applicationsDir, `${APP_NAME}.desktop`), desktop.replaceAll('@EXEC@', quoteDesktopArg(launcher)));

    const iconSource = path.join(projectDir, 'packaging', `${APP_NAME}.png`);
    if (exists(iconSource)) atomicCopy(iconSource, path.join(iconDir, `${APP_NAME}.png`));
    return { appDir, backup: exists(backup) ? backup : null, launcher, desktopFile: path.join(applicationsDir, `${APP_NAME}.desktop`) };
  } catch (error) {
    // Determine what actually moved rather than trusting a flag set after renameSync:
    // a filesystem operation can complete and still surface an error to its caller.
    if (exists(backup)) {
      if (exists(appDir)) fs.rmSync(appDir, { recursive: true, force: true });
      renameSync(backup, appDir);
    } else if (newInstallAttempted && exists(appDir)) {
      fs.rmSync(appDir, { recursive: true, force: true });
    }
    throw new Error(`Safe local installation failed: ${error.message}`, { cause: error });
  } finally {
    if (exists(stage)) fs.rmSync(stage, { recursive: true, force: true });
  }
}

export function installLocal(sourcePath, env = process.env) {
  const homeDir = env.HOME || os.homedir();
  const dataHome = env.XDG_DATA_HOME || path.join(homeDir, '.local', 'share');
  return installWithPaths(sourcePath, { dataHome, homeDir, projectDir: PROJECT_DIR });
}

// Test-only entry point: all writable paths are confined to a fresh test root.
export function installLocalForTest(sourcePath, testRoot, { renameSync = fs.renameSync } = {}) {
  const requestedRoot = path.resolve(testRoot);
  const root = fs.realpathSync(requestedRoot);
  const relativeToTemp = path.relative(fs.realpathSync(os.tmpdir()), root);
  if (!relativeToTemp || relativeToTemp === '..' || relativeToTemp.startsWith(`..${path.sep}`) || path.isAbsolute(relativeToTemp)) {
    throw new Error('Test installation root must be a dedicated directory inside os.tmpdir()');
  }
  return installWithPaths(sourcePath, {
    dataHome: path.join(root, 'data'),
    homeDir: root,
    projectDir: PROJECT_DIR,
    renameSync,
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const source = process.argv[2];
  if (!source) {
    console.error('Usage: node scripts/install-local-safe.mjs <linux-unpacked-directory>');
    process.exitCode = 2;
  } else {
    try {
      const result = installLocal(source);
      console.log(`Installed: ${result.appDir}`);
      if (result.backup) console.log(`Previous installation preserved: ${result.backup}`);
      console.log(`Launcher: ${result.launcher}`);
      console.log(`Desktop entry: ${result.desktopFile}`);
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
