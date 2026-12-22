module.exports = {
  appId: 'ru.solubility.constructor',
  productName: 'SolubilityConstructor',
  asar: true,
  npmRebuild: false,
  directories: {
    output: 'dist/desktop',
  },
  files: [
    'electron/**/*',
    'dist/standalone/index.html',
    'dist/standalone/solubility-table.html',
    'package.json',
    '!**/node_modules/**/*',
  ],
  win: {
    target: ['portable', 'dir'],
  },
  portable: {
    artifactName: 'SolubilityConstructor-${os}-${arch}.${ext}',
  },
  linux: {
    category: 'Education',
    syncDesktopName: true,
    target: ['AppImage', 'tar.gz'],
    artifactName: 'SolubilityConstructor-${os}-${arch}.${ext}',
  },
  mac: {
    category: 'public.app-category.education',
    target: ['dir'],
  },
};
