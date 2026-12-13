// Bundles the Electron main process, the preload script and the React interface into dist/.
import { build } from 'esbuild';
import { mkdirSync, copyFileSync } from 'node:fs';

const prod = process.env.NODE_ENV !== 'development';
mkdirSync('dist', { recursive: true });

await build({
  entryPoints: ['src/main/main.ts', 'src/main/preload.ts'],
  outdir: 'dist',
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  external: ['electron', 'electron-updater'],
  minify: prod,
  logLevel: 'info',
});

await build({
  entryPoints: ['src/renderer/main.tsx'],
  outfile: 'dist/renderer.js',
  bundle: true,
  platform: 'browser',
  target: 'chrome120',
  format: 'iife',
  jsx: 'automatic',
  minify: prod,
  define: { 'process.env.NODE_ENV': prod ? '"production"' : '"development"' },
  logLevel: 'info',
});

copyFileSync('src/renderer/index.html', 'dist/index.html');
copyFileSync('src/renderer/styles.css', 'dist/styles.css');
copyFileSync('build/icon.png', 'dist/icon.png');
mkdirSync('dist/fonts', { recursive: true });
copyFileSync('src/renderer/fonts/UnifrakturMaguntia-Book.ttf', 'dist/fonts/UnifrakturMaguntia-Book.ttf');
copyFileSync('src/renderer/fonts/UnifrakturMaguntia-OFL.txt', 'dist/fonts/UnifrakturMaguntia-OFL.txt');
console.log('Build complete → dist/');
