import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { installLocalForTest } from './install-local-safe.mjs';

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sol-install-safe-'));
  const source = path.join(root, 'source');
  fs.mkdirSync(path.join(source, 'resources'), { recursive: true });
  fs.writeFileSync(path.join(source, 'ai-studio-angular-app'), 'electron executable');
  fs.chmodSync(path.join(source, 'ai-studio-angular-app'), 0o755);
  fs.writeFileSync(path.join(source, 'resources', 'app.asar'), 'archive');
  const userData = path.join(root, 'config', 'ai-studio-angular-app');
  fs.mkdirSync(userData, { recursive: true });
  fs.writeFileSync(path.join(userData, 'sentinel'), 'must survive');
  return { root, source, userData };
}

test('new installation stages and installs a verified Electron tree', (t) => {
  const f = fixture();
  t.after(() => fs.rmSync(f.root, { recursive: true, force: true }));

  const result = installLocalForTest(f.source, f.root);
  assert.equal(fs.readFileSync(path.join(result.appDir, 'resources', 'app.asar'), 'utf8'), 'archive');
  assert.equal(fs.statSync(path.join(result.appDir, 'ai-studio-angular-app')).mode & 0o111, 0o111);
  assert.equal(fs.readlinkSync(result.launcher), path.join(result.appDir, 'ai-studio-angular-app'));
  assert.equal(fs.existsSync(result.desktopFile), true);
  assert.equal(fs.readFileSync(path.join(f.userData, 'sentinel'), 'utf8'), 'must survive');
  assert.equal(result.backup, null);
});

test('update preserves the previous installation in a timestamped backup', (t) => {
  const f = fixture();
  t.after(() => fs.rmSync(f.root, { recursive: true, force: true }));
  const first = installLocalForTest(f.source, f.root);
  fs.writeFileSync(path.join(f.source, 'resources', 'app.asar'), 'updated archive');

  const updated = installLocalForTest(f.source, f.root);
  assert.notEqual(updated.backup, null);
  assert.equal(fs.readFileSync(path.join(updated.appDir, 'resources', 'app.asar'), 'utf8'), 'updated archive');
  assert.equal(fs.readFileSync(path.join(updated.backup, 'resources', 'app.asar'), 'utf8'), 'archive');
  assert.equal(fs.existsSync(first.appDir), true);
  assert.equal(fs.readFileSync(path.join(f.userData, 'sentinel'), 'utf8'), 'must survive');
});

test('missing source fails before changing the current installation', (t) => {
  const f = fixture();
  t.after(() => fs.rmSync(f.root, { recursive: true, force: true }));
  const installed = installLocalForTest(f.source, f.root);

  assert.throws(() => installLocalForTest(path.join(f.root, 'missing'), f.root), /source directory does not exist/);
  assert.equal(fs.readFileSync(path.join(installed.appDir, 'resources', 'app.asar'), 'utf8'), 'archive');
  assert.equal(fs.readFileSync(path.join(f.userData, 'sentinel'), 'utf8'), 'must survive');
});

test('failed staged verification leaves the previous installation in place', (t) => {
  const f = fixture();
  t.after(() => fs.rmSync(f.root, { recursive: true, force: true }));
  const installed = installLocalForTest(f.source, f.root);
  const invalidSource = path.join(f.root, 'invalid-source');
  fs.mkdirSync(invalidSource, { recursive: true });
  fs.writeFileSync(path.join(invalidSource, 'ai-studio-angular-app'), 'not executable');
  fs.chmodSync(path.join(invalidSource, 'ai-studio-angular-app'), 0o644);
  fs.mkdirSync(path.join(invalidSource, 'resources'));
  fs.writeFileSync(path.join(invalidSource, 'resources', 'app.asar'), 'archive');

  assert.throws(() => installLocalForTest(invalidSource, f.root), /not executable/);
  assert.equal(fs.readFileSync(path.join(installed.appDir, 'resources', 'app.asar'), 'utf8'), 'archive');
  assert.equal(fs.readdirSync(path.join(f.root, 'data')).filter((name) => name.includes('.stage-')).length, 0);
  assert.equal(fs.readFileSync(path.join(f.userData, 'sentinel'), 'utf8'), 'must survive');
});

test('restores the previous installation when backup rename completes then reports an error', (t) => {
  const f = fixture();
  t.after(() => fs.rmSync(f.root, { recursive: true, force: true }));
  const installed = installLocalForTest(f.source, f.root);
  const launcherTarget = fs.readlinkSync(path.join(f.root, '.local', 'bin', 'solubility-constructor'));
  fs.writeFileSync(path.join(f.source, 'resources', 'app.asar'), 'replacement archive');
  const realRename = fs.renameSync;
  let injected = false;
  let backupPath;
  let backupRestored = false;

  assert.throws(() => installLocalForTest(f.source, f.root, {
    renameSync(from, to) {
      realRename(from, to);
      if (!injected && from === installed.appDir && path.basename(to).includes('.backup-')) {
        injected = true;
        backupPath = to;
        throw new Error('injected failure after old installation moved to backup');
      }
      if (from === backupPath && to === installed.appDir) backupRestored = true;
    },
  }), /injected failure after old installation moved to backup/);

  assert.equal(injected, true);
  assert.equal(backupRestored, true, 'backup must be restored by rename, not deleted');
  assert.equal(fs.existsSync(backupPath), false, 'the backup path is consumed by restoration, not recursive deletion');
  assert.equal(fs.readFileSync(path.join(installed.appDir, 'resources', 'app.asar'), 'utf8'), 'archive');
  assert.equal(fs.readlinkSync(path.join(f.root, '.local', 'bin', 'solubility-constructor')), launcherTarget);
  assert.equal(fs.readFileSync(launcherTarget, 'utf8'), 'electron executable');
  assert.equal(fs.readFileSync(path.join(f.userData, 'sentinel'), 'utf8'), 'must survive');
});

test('removes a partially switched new tree and restores backup when install rename completes then reports an error', (t) => {
  const f = fixture();
  t.after(() => fs.rmSync(f.root, { recursive: true, force: true }));
  const installed = installLocalForTest(f.source, f.root);
  const launcherTarget = fs.readlinkSync(path.join(f.root, '.local', 'bin', 'solubility-constructor'));
  fs.writeFileSync(path.join(f.source, 'resources', 'app.asar'), 'replacement archive');
  const realRename = fs.renameSync;
  let injected = false;
  let backupPath;
  let backupRestored = false;

  assert.throws(() => installLocalForTest(f.source, f.root, {
    renameSync(from, to) {
      realRename(from, to);
      if (from === installed.appDir && path.basename(to).includes('.backup-')) backupPath = to;
      if (from === backupPath && to === installed.appDir) backupRestored = true;
      if (!injected && path.basename(from).includes('.stage-') && to === installed.appDir) {
        injected = true;
        throw new Error('injected failure after new installation switched into place');
      }
    },
  }), /injected failure after new installation switched into place/);

  assert.equal(injected, true);
  assert.equal(backupRestored, true, 'the backup must be restored with rename');
  assert.equal(fs.existsSync(backupPath), false, 'the backup must not be discarded; its original tree must be restored');
  assert.equal(fs.readFileSync(path.join(installed.appDir, 'resources', 'app.asar'), 'utf8'), 'archive');
  assert.equal(fs.readdirSync(path.join(f.root, 'data')).some((name) => name.includes('.stage-')), false);
  assert.equal(fs.readlinkSync(path.join(f.root, '.local', 'bin', 'solubility-constructor')), launcherTarget);
  assert.equal(fs.readFileSync(launcherTarget, 'utf8'), 'electron executable');
  assert.equal(fs.readFileSync(path.join(f.userData, 'sentinel'), 'utf8'), 'must survive');
});
