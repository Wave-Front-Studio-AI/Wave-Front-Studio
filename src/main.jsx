import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import { rememberAttribution } from './formSubmission.js'
import { listenForClicks } from './lib/track.js'
import './styles.css'
import './styles/system.css'
import './styles/home.css'
import './styles/film.css'
import './styles/audit.css'
import './styles/routing.css'
import './styles/proof.css'
import './styles/upgrade.css'
import './styles/search.css'
import './styles/blog.css'
import './styles/free-ads.css'

// Scroll reveals only hide content once JavaScript is running, so the
// prerendered HTML stays readable if the bundle never loads.
document.documentElement.classList.add('js')

// A page left open across a deploy still points at the old build's hashed
// files, which no longer exist: the next lazy page or the chat's content then
// fails to load. Reloading fetches the new build. Once per minute at most, so a
// genuinely missing file cannot cause a reload loop.
//
// Firefox and Safari also cancel files that are still loading when a visitor
// follows a link, which looks the same from here. Reloading then would undo
// their click, so the page is asked for again first: only a page that no longer
// names this script comes from a newer build.
const thisScript = new URL(import.meta.url).pathname
let loadFailed = false

async function newBuildIsOut() {
  try {
    const response = await fetch(window.location.pathname, { cache: 'no-store' })
    return response.ok && !(await response.text()).includes(thisScript)
  } catch {
    return false // offline, or already on the way to another page
  }
}

// The error is left alone, so the caller sees the failure. (Calling
// preventDefault() makes Vite resolve the import with nothing.)
window.addEventListener('vite:preloadError', async () => {
  loadFailed = true
  try {
    if (Date.now() - Number(window.sessionStorage.getItem('wf-stale-reload') || 0) < 60000) return
    if (!(await newBuildIsOut())) return
    window.sessionStorage.setItem('wf-stale-reload', String(Date.now()))
  } catch {
    return // storage blocked: without the once a minute limit, do not reload
  }
  window.location.reload()
})

// Back to a page that was left before it finished loading.
window.addEventListener('pageshow', (event) => {
  if (event.persisted && loadFailed) window.location.reload()
})

// Note which ad or site brought the visitor, before anything can change the URL.
rememberAttribution()
listenForClicks()

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
