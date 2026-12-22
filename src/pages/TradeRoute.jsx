import TradePage from './TradePage.jsx'
import NotFound from './NotFound.jsx'
import { tradePageBySlug } from '../data/tradePages.js'

export default function TradeRoute({ slug }) {
  const page = tradePageBySlug[slug]
  return page ? <TradePage page={page} /> : <NotFound />
}
