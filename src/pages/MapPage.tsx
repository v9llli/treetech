import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FilterBar } from '../components/FilterBar';
import { MapView } from '../components/MapView';
import { EmptyState } from '../components/States';
import { filterSeedlings, pinPositions, readFilters } from '../data/logic';
import { useStore } from '../data/store';
import { useLang } from '../i18n/LanguageContext';
import { useTitle } from '../lib/useTitle';

export function MapPage() {
  const { t, lang } = useLang();
  const { seedlings } = useStore();
  const [params, setParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState('3');
  useTitle(t.map.title);

  const matched = filterSeedlings(seedlings, readFilters(params), lang);
  // Positions come from the full list, so a pin doesn't move when filters change.
  const shown = pinPositions(seedlings).filter((p) => matched.includes(p.seedling));
  const selected = matched.find((s) => s.id === selectedId) ?? matched[0];

  return (
    <>
      <div className="wrap page-head">
        <h1>{t.map.title}</h1>
        <p role="status" className="muted">{t.map.count(matched.length)}</p>
      </div>
      <FilterBar />
      {!selected && <EmptyState onReset={() => setParams({}, { replace: true })} />}
      <section className="wrap map-row">
        <MapView
          wide
          pins={shown.map(({ seedling: s, at }) => ({
            id: s.id, at, label: `${s.name[lang]}${t.card.sep}${t.cities[s.city]}`,
            selected: s.id === selected?.id, onPick: () => setSelectedId(s.id),
          }))}
        />
        {selected && (
          <div className="map-card" aria-live="polite">
            <strong>{selected.name[lang]}</strong>
            <span>{t.cities[selected.city]} · {t.card.available} {selected.quantity}</span>
            <span className="muted">{selected.places.map((p) => t.places[p]).join(t.card.sep)} · {t.card.water}: {t.water[selected.water]}</span>
            <Link to={`/seedlings/${selected.id}`} className="btn btn-primary">{t.map.details}</Link>
          </div>
        )}
      </section>
    </>
  );
}
