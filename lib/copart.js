// Helpers for linking out to Copart and working out the numbers on a lot.
// Copart has no public buyer API, so we build links to its own search pages
// instead of pulling listings into this site.

const COPART_BASE = 'https://www.copart.com'

// Copart's free-text search understands year, make, model and keywords
// ("2018 honda civic front end"). Filters it can't take from a URL
// (damage type, yard, sale date) are set on Copart's results page.
export function buildSearchQuery({ yearFrom, yearTo, make, model, keywords }) {
  const years =
    yearFrom && yearTo && yearFrom !== yearTo
      ? `${yearFrom}-${yearTo}`
      : yearFrom || yearTo || ''
  return [years, make, model, keywords]
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(' ')
}

export function buildSearchUrl(search) {
  const query = buildSearchQuery(search)
  const params = new URLSearchParams({ free: 'true', query })
  return `${COPART_BASE}/lotSearchResults?${params.toString()}`
}

export function buildLotUrl(lotNumber) {
  const lot = String(lotNumber || '').replace(/\D/g, '')
  return lot ? `${COPART_BASE}/lot/${lot}` : null
}

function num(value) {
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

// Copart's buyer fee depends on your account type, payment method and the
// current fee schedule, so the rates here come from the user's settings
// rather than being hard-coded.
export function estimateCopartFees(bid, settings) {
  const b = num(bid)
  if (b <= 0) return 0
  return b * (num(settings.buyerFeePercent) / 100) + num(settings.fixedFees)
}

export function calculateDeal(deal, settings) {
  const bid = num(deal.bid)
  const fees = estimateCopartFees(bid, settings)
  const transport = num(deal.transport)
  const repairs = num(deal.repairs)
  const other = num(deal.other)
  const resale = num(deal.resale)
  const totalCost = bid + fees + transport + repairs + other
  const profit = resale - totalCost
  const margin = resale > 0 ? (profit / resale) * 100 : 0

  // Highest bid that still leaves the target profit after all costs.
  const pct = num(settings.buyerFeePercent) / 100
  const room =
    resale - transport - repairs - other - num(settings.fixedFees) - num(settings.targetProfit)
  const maxBid = Math.max(0, Math.floor(room / (1 + pct)))

  return { bid, fees, totalCost, profit, margin, maxBid }
}

export function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value || 0)
}
