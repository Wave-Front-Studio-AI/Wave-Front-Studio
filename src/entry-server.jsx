import { renderToReadableStream } from 'react-dom/server'
import App from './App.jsx'
import { ssrSeo } from './routeContext.js'

// Called once per route by scripts/prerender.mjs.
export async function render(path) {
  ssrSeo.current = null
  // React replaces a page part that crashes with its loading state and carries
  // on, which would publish an empty page. Pass the crash on instead.
  let failure = null
  const stream = await renderToReadableStream(<App path={path} />, { onError: (error) => (failure ??= error) })
  await stream.allReady
  const html = await new Response(stream).text()
  if (failure) throw failure
  return { html, seo: ssrSeo.current || {} }
}
