import { lazy, Suspense, useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import { matchRoute } from './routes.js'
import { showElevated } from './lib/pending.js'
import { RouteContext } from './routeContext.js'

const AboutPage = lazy(() => import('./pages/CompanyPages.jsx').then((module) => ({ default: module.AboutPage })))
const ContactPage = lazy(() => import('./pages/CompanyPages.jsx').then((module) => ({ default: module.ContactPage })))
const FaqsPage = lazy(() => import('./pages/CompanyPages.jsx').then((module) => ({ default: module.FaqsPage })))
const PortfolioPage = lazy(() => import('./pages/CompanyPages.jsx').then((module) => ({ default: module.PortfolioPage })))
const GrowthAudit = lazy(() => import('./pages/GrowthAudit.jsx'))
const Teardown = lazy(() => import('./pages/Teardown.jsx'))
const LostLeadAnalysis = lazy(() => import('./pages/LostLeadAnalysis.jsx'))
const FreeSetup = lazy(() => import('./pages/FreeSetup.jsx'))
const WebsiteUpgrade = lazy(() => import('./pages/WebsiteUpgrade.jsx'))
const BuildYourPackage = lazy(() => import('./pages/BuildYourPackage.jsx'))
const OneDollarTerms = lazy(() => import('./pages/OneDollarTerms.jsx'))
const RepReferral = lazy(() => import('./pages/RepReferral.jsx'))
const FreeAds = lazy(() => import('./pages/FreeAds.jsx'))
const NewYear = lazy(() => import('./pages/NewYear.jsx'))
const WebsitePlan = lazy(() => import('./pages/WebsitePlan.jsx'))
const TradeRoute = lazy(() => import('./pages/TradeRoute.jsx'))
const CaseStudy = lazy(() => import('./pages/CaseStudy.jsx'))
// Null on the live site until it is approved, so its code is not built there either.
const ElevatedCaseStudy = showElevated ? lazy(() => import('./pages/ElevatedCaseStudy.jsx')) : null
const ComparePage = lazy(() => import('./pages/ComparePage.jsx'))
const ServicesHubPage = lazy(() => import('./pages/HubPages.jsx').then((module) => ({ default: module.ServicesHubPage })))
const CustomWorksHubPage = lazy(() => import('./pages/HubPages.jsx').then((module) => ({ default: module.CustomWorksHubPage })))
const ServiceRoute = lazy(() => import('./pages/ServiceRoute.jsx'))
const CustomWorkRoute = lazy(() => import('./pages/CustomWorkRoute.jsx'))
const LongformRoute = lazy(() => import('./pages/LongformRoute.jsx'))
const GuidePage = lazy(() => import('./pages/GuidePage.jsx'))
const PlatformPage = lazy(() => import('./pages/PlatformPage.jsx'))
const DoNotSell = lazy(() => import('./pages/DoNotSell.jsx'))
const DataDeletion = lazy(() => import('./pages/DataDeletion.jsx'))

// `path` is supplied by the prerenderer; in the browser the route comes from the
// address bar.
export default function App({ path }) {
  const pathname = path || (typeof window === 'undefined' ? '/' : window.location.pathname)
  const route = matchRoute(pathname)

  // Deep links with a hash need the target to exist before scrolling, so the
  // jump waits two frames for the route's first paint.
  useEffect(() => {
    if (!window.location.hash) return undefined
    let id
    try {
      id = decodeURIComponent(window.location.hash.slice(1))
    } catch {
      return undefined // a malformed hash such as #% is ignored, not fatal
    }
    let second
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'auto' })
      })
    })
    return () => {
      window.cancelAnimationFrame(first)
      if (second) window.cancelAnimationFrame(second)
    }
  }, [pathname])

  const page = renderRoute(route)
  return (
    <>
      <RouteContext.Provider value={pathname}>
        <Suspense fallback={null}>{page}</Suspense>
      </RouteContext.Provider>
      <Analytics />
    </>
  )
}

function renderRoute(route) {
  if (!route) return <NotFound />

  switch (route.kind) {
    case 'home':
      return <Home />
    case 'about':
      return <AboutPage />
    case 'portfolio':
      return <PortfolioPage />
    case 'contact':
      return <ContactPage />
    case 'faqs':
      return <FaqsPage />
    case 'blog':
      return <LongformRoute kind={route.kind} />
    case 'blog-topic':
    case 'author':
      return <LongformRoute kind={route.kind} slug={route.slug} />
    case 'growth-audit':
      return <GrowthAudit />
    case 'teardown':
      return <Teardown />
    case 'elevated':
      return <ElevatedCaseStudy />
    case 'compare':
      return <ComparePage />
    case 'lost-leads':
      return <LostLeadAnalysis />
    case 'free-setup':
      return <FreeSetup />
    case 'packages':
      return <BuildYourPackage />
    case 'website-upgrade':
      return <WebsiteUpgrade />
    case 'rep-referral':
      return <RepReferral />
    case 'free-ads':
      return <FreeAds />
    case 'website-plan':
      return <WebsitePlan />
    case 'trade':
      return <TradeRoute slug={route.slug} />
    case 'case-study':
      return <CaseStudy />
    case 'new-year':
      return <NewYear />
    case 'one-dollar-terms':
      return <OneDollarTerms />
    case 'locations':
      return <LongformRoute kind={route.kind} />
    case 'platform':
      return <PlatformPage />
    case 'do-not-sell':
      return <DoNotSell />
    case 'data-deletion':
      return <DataDeletion />
    case 'services-hub':
      return <ServicesHubPage />
    case 'custom-works-hub':
      return <CustomWorksHubPage />
    case 'service':
      return <ServiceRoute slug={route.slug} />
    case 'custom-work':
      return <CustomWorkRoute slug={route.slug} />
    case 'state':
    case 'location':
      return <LongformRoute kind={route.kind} slug={route.slug} />
    case 'legal':
      return <LongformRoute kind={route.kind} slug={route.slug} />
    case 'guide':
      return <GuidePage slug={route.slug} />
    case 'post':
      return <LongformRoute kind={route.kind} slug={route.slug} />
    default:
      return <NotFound />
  }
}
