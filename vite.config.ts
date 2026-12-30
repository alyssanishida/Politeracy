import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Changes the page head for the phone app. The install files are only for a hosted copy, not the one-file demo. */
const appHead = (hosted: boolean): Plugin => ({
  name: 'app-head',
  transformIndexHtml: (html) => html
    .replace('initial-scale=1"', 'initial-scale=1, viewport-fit=cover"').replace('<title>PoLiteracy</title>', '<title>PoLiteracy phone app</title>')
    .replace('A nonpartisan U.S. voter-information app with', 'The phone app format of a nonpartisan U.S. voter-information app, with bottom tabs, swipe cards, and slide-up panels. It has')
    .replace('</head>', `  <meta name="theme-color" content="#000000" />\n${hosted ? '    <link rel="manifest" href="/app.webmanifest" />\n    <link rel="apple-touch-icon" href="/app-icon-180.png" />\n    <meta name="apple-mobile-web-app-title" content="PoLiteracy" />\n' : ''}  </head>`),
})

// `npm run build` makes the website, and `npm run build:app` makes the phone app.
// `--mode preview` and `--mode app-preview` make each one as a single index.html for sharing a demo.
export default defineConfig(({ mode }) => {
  const app = mode.startsWith('app')
  const single = mode.endsWith('preview')
  return {
    plugins: [react(), tailwindcss(), ...(app ? [appHead(!single)] : []), ...(single ? [viteSingleFile()] : [])],
    resolve: { alias: app ? [{ find: /^\.\/index\.css$/, replacement: fileURLToPath(new URL('./src/app/app.css', import.meta.url)) }] : [] },
    build: { outDir: `dist${app ? '-app' : ''}${single ? '-preview' : ''}` },
  }
})
