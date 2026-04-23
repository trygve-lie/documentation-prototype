import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { build } from 'esbuild';

const start = performance.now();

const require = createRequire(import.meta.url);

await mkdir('./assets/css', { recursive: true });
await mkdir('./assets/js', { recursive: true });

const hljsThemePath = require.resolve('highlight.js/styles/a11y-light.css');

await build({
    resolveExtensions: ['.js', '.ts'],
    legalComments: 'none',
    entryPoints: ['lit'],
    charset: 'utf8',
    target: 'esnext',
    platform: 'browser',
    format: 'esm',
    outdir: 'assets/js/libs/',
    treeShaking: false,
    minify: true,
    bundle: true,
});

await build({
    resolveExtensions: ['.js', '.ts'],
    legalComments: 'none',
    entryPoints: ['./elements/lib.js'],
    charset: 'utf8',
    external: ['lit'],
    target: 'esnext',
    platform: 'browser',
    format: 'esm',
    outfile: 'assets/js/components.js',
    treeShaking: true,
    minify: true,
    bundle: true,
});

await build({
  resolveExtensions: ['.js', '.ts'],
  entryPoints: ['./bin/templates/client/js/main.js'],
  outdir: 'assets/js',
  legalComments: 'none',
  treeShaking: true,
  charset: 'utf8',
  minify: true,
  target: 'esnext',
  format: 'esm',
  bundle: true,
});

await build({
  entryPoints: ['./bin/templates/client/css/main.css'],
  outfile: 'assets/css/main.css',
  legalComments: 'none',
  charset: 'utf8',
  minify: true,
  bundle: true,
});

await build({
  entryPoints: [hljsThemePath],
  outfile: 'assets/css/highlight.css',
  legalComments: 'none',
  charset: 'utf8',
  minify: true,
  bundle: true,
});

console.log(`Build complete in ${Math.round(performance.now() - start)}ms`);
