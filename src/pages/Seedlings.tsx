import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterBar } from '../components/FilterBar';
import { SeedlingCard } from '../components/SeedlingCard';
import { EmptyState, ErrorState, SkeletonCards } from '../components/States';
import { filterSeedlings, readFilters } from '../data/logic';
import { useStore } from '../data/store';
import { useLang } from '../i18n/LanguageContext';
import { useTitle } from '../lib/useTitle';

export function Seedlings() {
  const { t, lang } = useLang();
  const { seedlings } = useStore();
  const [params, setParams] = useSearchParams();
  useTitle(t.list.title);

  // Data is local, so loading and error only appear on demand: ?state=loading|error|empty
  const forced = params.get('state');
  const [retrying, setRetrying] = useState(false);
  useEffect(() => {
    if (!retrying) return;
    const timer = setTimeout(() => {
      setRetrying(false);
      setParams((p) => { p.delete('state'); return p; }, { replace: true });
    }, 900);
    return () => clearTimeout(timer);
  }, [retrying, setParams]);

  const matched = forced === 'empty' ? [] : filterSeedlings(seedlings, readFilters(params), lang);
  const view = retrying || forced === 'loading' ? 'loading' : forced === 'error' ? 'error' : matched.length ? 'ok' : 'empty';

  return (
    <>
      <div className="wrap page-head">
        <h1>{t.list.title}</h1>
        <p role="status" className="muted">{t.list.count(matched.length)}</p>
      </div>
      <FilterBar />
      {view === 'loading' && <SkeletonCards />}
      {view === 'error' && <ErrorState onRetry={() => setRetrying(true)} />}
      {view === 'empty' && <EmptyState onReset={() => setParams({}, { replace: true })} />}
      {view === 'ok' && (
        <section className="wrap section-top">
          <div className="cards">{matched.map((s, i) => <SeedlingCard key={s.id} seedling={s} index={i} />)}</div>
        </section>
      )}
    </>
  );
}
