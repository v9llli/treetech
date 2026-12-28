import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CITY_IDS, PLACE_IDS, WATER_LEVELS } from '../data/catalog';
import { readFilters } from '../data/logic';
import { useLang } from '../i18n/LanguageContext';

/** Filters live in the URL so they survive reloads, language switches and the list/map jump. */
export function FilterBar() {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const f = readFilters(params);

  // The input keeps its own text so the caret never jumps while the URL catches up.
  const [q, setQ] = useState(f.q);
  const written = useRef(f.q);
  useEffect(() => {
    if (f.q !== written.current) {
      written.current = f.q;
      setQ(f.q);
    }
  }, [f.q]);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.delete('state');
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <div className="wrap filters-wrap">
      <form className="filters" role="search" aria-label={t.filters.aria} onSubmit={(e) => e.preventDefault()}>
        <label className="filter-q">
          {t.filters.search}
          <input type="search" value={q} placeholder={t.filters.placeholder} onChange={(e) => { setQ(e.target.value); written.current = e.target.value; set('q', e.target.value); }} />
        </label>
        <label>
          {t.filters.city}
          <select value={f.city} onChange={(e) => set('city', e.target.value)}>
            <option value="">{t.filters.all}</option>
            {CITY_IDS.map((c) => <option key={c} value={c}>{t.cities[c]}</option>)}
          </select>
        </label>
        <label>
          {t.filters.place}
          <select value={f.place} onChange={(e) => set('place', e.target.value)}>
            <option value="">{t.filters.all}</option>
            {PLACE_IDS.map((p) => <option key={p} value={p}>{t.places[p]}</option>)}
          </select>
        </label>
        <label>
          {t.filters.water}
          <select value={f.water} onChange={(e) => set('water', e.target.value)}>
            <option value="">{t.filters.all}</option>
            {WATER_LEVELS.map((w) => <option key={w} value={w}>{t.water[w]}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-cream filters-clear" onClick={() => { setQ(''); written.current = ''; setParams({}, { replace: true }); }}>
          {t.filters.clear}
        </button>
      </form>
    </div>
  );
}
