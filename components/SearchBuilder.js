import { useState } from 'react'
import useStoredState from '../lib/useStoredState'
import { buildSearchQuery, buildSearchUrl } from '../lib/copart'
import styles from './CarFinder.module.css'

const EMPTY_SEARCH = { name: '', yearFrom: '', yearTo: '', make: '', model: '', keywords: '' }

export default function SearchBuilder() {
  const [search, setSearch] = useState(EMPTY_SEARCH)
  const [saved, setSaved] = useStoredState('copart.savedSearches', [])

  const query = buildSearchQuery(search)
  const update = (field) => (e) => setSearch({ ...search, [field]: e.target.value })

  function saveSearch() {
    if (!query) return
    const name = search.name.trim() || query
    setSaved([{ ...search, name, id: Date.now() }, ...saved])
    setSearch(EMPTY_SEARCH)
  }

  return (
    <section className={styles.card}>
      <h2>Find cars on Copart</h2>
      <p className={styles.hint}>
        Pick what you're looking for and open the matching search on Copart. Set damage type,
        location and sale date with Copart's own filters on the results page.
      </p>

      <div className={styles.grid}>
        <label>
          Year from
          <input type="number" inputMode="numeric" value={search.yearFrom} onChange={update('yearFrom')} placeholder="2015" />
        </label>
        <label>
          Year to
          <input type="number" inputMode="numeric" value={search.yearTo} onChange={update('yearTo')} placeholder="2020" />
        </label>
        <label>
          Make
          <input value={search.make} onChange={update('make')} placeholder="Toyota" />
        </label>
        <label>
          Model
          <input value={search.model} onChange={update('model')} placeholder="Camry" />
        </label>
        <label className={styles.wide}>
          Keywords
          <input value={search.keywords} onChange={update('keywords')} placeholder="run and drive, clean title…" />
        </label>
        <label className={styles.wide}>
          Name this search (optional)
          <input value={search.name} onChange={update('name')} placeholder="Camrys for resale" />
        </label>
      </div>

      <div className={styles.actions}>
        <a
          className={`${styles.button} ${query ? '' : styles.disabled}`}
          href={query ? buildSearchUrl(search) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!query}
        >
          Search Copart
        </a>
        <button type="button" className={styles.secondary} onClick={saveSearch} disabled={!query}>
          Save search
        </button>
      </div>

      {saved.length > 0 && (
        <>
          <h3>Saved searches</h3>
          <ul className={styles.list}>
            {saved.map((s) => (
              <li key={s.id}>
                <a href={buildSearchUrl(s)} target="_blank" rel="noopener noreferrer">
                  {s.name}
                </a>
                <button
                  type="button"
                  className={styles.link}
                  onClick={() => setSaved(saved.filter((x) => x.id !== s.id))}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
