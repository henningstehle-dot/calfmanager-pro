import { join } from 'node:path';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function precacheAppAssets(): Plugin {
  return {
    name: 'calfmanager-precache-app-assets',
    apply: 'build',
    enforce: 'post',
    writeBundle(_options, bundle) {
      const assets = Object.keys(bundle)
        .filter(path => path.startsWith('assets/'))
        .sort()
        .map(path => `./${path}`);
      const worker = readFileSync(new URL('./public/sw.js', import.meta.url), 'utf8');
      assets.push('./login-poster.jpg');
      if (!_options.dir || !assets.some(x => x.endsWith('.js'))) throw Error('Offline-Dateien fehlen');
      const output = worker.replace('const PRECACHE_ASSETS = [];', `const PRECACHE_ASSETS = ${JSON.stringify(assets)};`);
      if (output === worker) throw Error('Offline-Liste fehlt');
      writeFileSync(join(_options.dir, 'sw.js'), output);
    },
  };
}

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
export default defineConfig(({mode})=>{
 const mobile = mode === 'android'
 return {
  plugins: [react(), mobile ? {
    name:'android-local-assets',
    transformIndexHtml(html:string){return html.replace(/<link rel="manifest"[^>]*>/,'')},
    writeBundle(){rmSync(join('dist-android','sw.js'),{force:true});rmSync(join('dist-android','manifest.webmanifest'),{force:true})}
  } : precacheAppAssets()],
  build: { ...(mobile ? {outDir:"dist-android"} : {}), rollupOptions: { output: { manualChunks(id) {
    if (id.includes('/node_modules/@supabase/')) return 'supabase';
    if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-runtime';
  } } } },
  base: mobile ? "/" : repository ? `/${repository}/` : '/',
}});
