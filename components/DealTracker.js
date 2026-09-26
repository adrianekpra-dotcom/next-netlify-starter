import { useState } from 'react'
import useStoredState from '../lib/useStoredState'
import { buildLotUrl, calculateDeal, formatMoney } from '../lib/copart'
import styles from './CarFinder.module.css'

// Placeholder rates: replace them with the fees on your own Copart account.
const DEFAULT_SETTINGS = { buyerFeePercent: 12, fixedFees: 175, targetProfit: 1500 }

const EMPTY_DEAL = { lot: '', title: '', bid: '', transport: '', repairs: '', other: '', resale: '', notes: '' }

export default function DealTracker() {
  const [settings, setSettings] = useStoredState('copart.feeSettings', DEFAULT_SETTINGS)
  const [deals, setDeals] = useStoredState('copart.deals', [])
  const [draft, setDraft] = useState(EMPTY_DEAL)

  const updateDraft = (field) => (e) => setDraft({ ...draft, [field]: e.target.value })
  const updateSetting = (field) => (e) => setSettings({ ...settings, [field]: e.target.value })
  const updateDeal = (id, field) => (e) =>
    setDeals(deals.map((d) => (d.id === id ? { ...d, [field]: e.target.value } : d)))

  const preview = calculateDeal(draft, settings)

  function addDeal(e) {
    e.preventDefault()
    if (!draft.lot && !draft.title) return
    setDeals([{ ...draft, id: Date.now() }, ...deals])
    setDraft(EMPTY_DEAL)
  }

  return (
    <section className={styles.card}>
      <h2>Deal tracker</h2>
      <p className={styles.hint}>
        Save lots you're watching and see your real cost and profit before you bid.
      </p>

      <details className={styles.settings}>
        <summary>Fee settings</summary>
        <p className={styles.hint}>
          Copart's buyer fee depends on your account type and payment method. Check the fee schedule
          in your Copart account and enter your numbers here.
        </p>
        <div className={styles.grid}>
          <label>
            Buyer fee (% of bid)
            <input type="number" inputMode="decimal" value={settings.buyerFeePercent} onChange={updateSetting('buyerFeePercent')} />
          </label>
          <label>
            Flat fees per car ($)
            <input type="number" inputMode="decimal" value={settings.fixedFees} onChange={updateSetting('fixedFees')} />
          </label>
          <label>
            Profit you want per car ($)
            <input type="number" inputMode="decimal" value={settings.targetProfit} onChange={updateSetting('targetProfit')} />
          </label>
        </div>
      </details>

      <form onSubmit={addDeal}>
        <div className={styles.grid}>
          <label>
            Lot number
            <input inputMode="numeric" value={draft.lot} onChange={updateDraft('lot')} placeholder="12345678" />
          </label>
          <label>
            Vehicle
            <input value={draft.title} onChange={updateDraft('title')} placeholder="2018 Toyota Camry SE" />
          </label>
          <label>
            Your bid ($)
            <input type="number" inputMode="decimal" value={draft.bid} onChange={updateDraft('bid')} />
          </label>
          <label>
            Transport ($)
            <input type="number" inputMode="decimal" value={draft.transport} onChange={updateDraft('transport')} />
          </label>
          <label>
            Repairs ($)
            <input type="number" inputMode="decimal" value={draft.repairs} onChange={updateDraft('repairs')} />
          </label>
          <label>
            Other costs ($)
            <input type="number" inputMode="decimal" value={draft.other} onChange={updateDraft('other')} placeholder="Title, inspection…" />
          </label>
          <label>
            Expected resale ($)
            <input type="number" inputMode="decimal" value={draft.resale} onChange={updateDraft('resale')} />
          </label>
          <label>
            Notes
            <input value={draft.notes} onChange={updateDraft('notes')} />
          </label>
        </div>

        {draft.resale && (
          <p className={styles.summary}>
            Fees ≈ {formatMoney(preview.fees)} · Total cost {formatMoney(preview.totalCost)} · Profit{' '}
            <strong className={preview.profit >= 0 ? styles.good : styles.bad}>{formatMoney(preview.profit)}</strong>
            {' '}· Bid no more than <strong>{formatMoney(preview.maxBid)}</strong>
          </p>
        )}

        <div className={styles.actions}>
          <button type="submit" className={styles.button} disabled={!draft.lot && !draft.title}>
            Add to tracker
          </button>
        </div>
      </form>

      {deals.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Bid</th>
                <th>Total cost</th>
                <th>Resale</th>
                <th>Profit</th>
                <th>Max bid</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {deals.map((d) => {
                const r = calculateDeal(d, settings)
                const lotUrl = buildLotUrl(d.lot)
                return (
                  <tr key={d.id}>
                    <td>
                      {lotUrl ? (
                        <a href={lotUrl} target="_blank" rel="noopener noreferrer">
                          {d.title || `Lot ${d.lot}`}
                        </a>
                      ) : (
                        d.title
                      )}
                      {d.notes && <div className={styles.note}>{d.notes}</div>}
                    </td>
                    <td>
                      <input
                        className={styles.cellInput}
                        type="number"
                        inputMode="decimal"
                        aria-label="Bid"
                        value={d.bid}
                        onChange={updateDeal(d.id, 'bid')}
                      />
                    </td>
                    <td>{formatMoney(r.totalCost)}</td>
                    <td>{formatMoney(parseFloat(d.resale) || 0)}</td>
                    <td className={r.profit >= 0 ? styles.good : styles.bad}>
                      {formatMoney(r.profit)} ({r.margin.toFixed(0)}%)
                    </td>
                    <td>{formatMoney(r.maxBid)}</td>
                    <td>
                      <button
                        type="button"
                        className={styles.link}
                        onClick={() => setDeals(deals.filter((x) => x.id !== d.id))}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
