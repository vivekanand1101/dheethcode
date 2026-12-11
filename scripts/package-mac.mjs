import { execFileSync } from 'node:child_process';
import { packager } from '@electron/packager';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const dir = await mkdtemp(path.join(tmpdir(), 'dheethcode-package-'));
const manifest = JSON.parse(await readFile('package.json', 'utf8'));
try {
  await cp('dist/index.html', path.join(dir, 'workspace.html'));
  await cp('dist/assets', path.join(dir, 'assets'), { recursive: true });
  for (const file of ['main.cjs', 'preload.cjs', 'store.cjs']) await cp(path.join('desktop', file), path.join(dir, file));
  await writeFile(path.join(dir, 'package.json'), JSON.stringify({
    name: 'dheethcode', productName: 'dheethcode',
    version: manifest.version, main: 'main.cjs',
  }));
  const destinations = await packager({
    dir, out: 'release', platform: 'darwin', arch: process.arch,
    name: 'dheethcode', appBundleId: 'com.dheethcode.practice',
    electronVersion: manifest.devDependencies.electron,
    icon: path.resolve('desktop/icon.icns'), overwrite: true, asar: true,
    prune: false, osxSign: false,
  });
  const bundle = path.join(destinations[0], 'dheethcode.app');
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', bundle]);
  execFileSync('codesign', ['--verify', '--deep', '--strict', bundle]);
  console.log(bundle);
} finally {
  await rm(dir, { recursive: true, force: true });
}
