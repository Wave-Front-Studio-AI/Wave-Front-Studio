import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const BUILD_TIME = process.env.BUILD_TIME || new Date().toISOString()
const LEAD_SERVICE = process.env.LEAD_SERVICE_URL || 'http://127.0.0.1:8787'
const BUILD_DATE = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10)

// The static demo sites in public/demos link between pages with folder URLs (/demos/templates/atlas/about/).
// Production hosts serve index.html for those; the dev server does not, so this does it locally.
const publicDir = fileURLToPath(new URL('./public', import.meta.url))
const demoFolderIndex = {
  name: 'demo-folder-index',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const path = (req.url || '').split('?')[0]
      if (path.startsWith('/demos/') && path.endsWith('/') && existsSync(`${publicDir}${path}index.html`)) {
        req.url = `${path}index.html${(req.url || '').slice(path.length)}`
      }
      next()
    })
  },
}

// Writes the post index and one module per post from posts.js before anything
// imports them (scripts/split-posts.mjs), and again when posts.js or a draft
// changes while the dev server runs. A child process, so it reads fresh files.
const rootDir = fileURLToPath(new URL('.', import.meta.url))
const runSplit = () => execFileSync(process.execPath, ['scripts/split-posts.mjs'], { cwd: rootDir, stdio: 'inherit' })
const splitPosts = {
  name: 'split-posts',
  config() {
    runSplit()
    const drafts = JSON.parse(readFileSync(`${rootDir}src/data/generated/split/drafts.json`, 'utf8'))
    // The addresses of the drafts a preview build shows; always empty in production.
    return { define: { __DRAFT_SLUGS__: JSON.stringify(drafts) } }
  },
  configureServer(server) {
    server.watcher.add(`${rootDir}blog-agent`)
    const again = (file) => {
      if (!/(data[\\/]generated[\\/]posts\.js|blog-agent[\\/](drafts|queue)[\\/][^_\\/][^\\/]*\.mjs)$/.test(file)) return
      try { runSplit() } catch (error) { server.config.logger.warn(`split-posts failed: ${error.message}`) }
    }
    server.watcher.on('change', again).on('add', again).on('unlink', again)
  },
}

// Every page arrives as finished HTML, so the text and its fonts matter more than
// the script. Asked for later, the script stops slowing them down on a phone:
// first text at 0.9s instead of 1.5s in Lighthouse.
const scriptLater = {
  name: 'script-later',
  apply: 'build',
  transformIndexHtml: { order: 'post', handler: (html) => html.replace('<script type="module" ', '<script type="module" fetchpriority="low" ') },
}

export default defineConfig({
  plugins: [splitPosts, demoFolderIndex, react(), tailwindcss(), scriptLater],
  // Lets shared components use the conventional "@/..." import path.
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // Production builds may run while the preview server is open. Ignoring
    // their output avoids Windows file-lock errors in Vite's watcher.
    watch: { ignored: ['**/dist/**', '**/dist-ssr/**'] },
    proxy: {
      // Reviews are public and read-only, so a local copy shows the live site's
      // answer. Forms still go to the local lead service below, never to the live one.
      '/api/reviews': { target: 'https://www.wavefrontstudiollc.com', changeOrigin: true },
      '/api': { target: LEAD_SERVICE, changeOrigin: true },
    },
  },
  // The day this build treats as today for scheduled pages (src/data/schedule.js),
// and the exact moment, which decides whether the $1 Website deal is still on.
  define: {
    __BUILD_DATE__: JSON.stringify(BUILD_DATE),
    __BUILD_TIME__: JSON.stringify(BUILD_TIME),
    // Hides work that is still waiting for a yes (src/lib/pending.js).
    __LIVE_SITE__: JSON.stringify(process.env.VERCEL_ENV === 'production'),
  },
  build: { outDir: 'dist', emptyOutDir: true },
})
