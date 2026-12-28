import { useLang } from '../i18n/LanguageContext';

export function EmptyState({ onReset }: { onReset: () => void }) {
  const { t } = useLang();
  return (
    <section className="wrap section-top">
      <div className="state state-empty">
        <h2>{t.list.emptyTitle}</h2>
        <p>{t.list.emptyText}</p>
        <button type="button" className="btn btn-primary" onClick={onReset}>{t.list.clearFilters}</button>
      </div>
    </section>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useLang();
  return (
    <section className="wrap section-top">
      <div className="state state-error" role="alert">
        <h2>{t.list.errorTitle}</h2>
        <p>{t.list.errorText}</p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>{t.list.retry}</button>
      </div>
    </section>
  );
}

export function SkeletonCards() {
  const { t } = useLang();
  return (
    <section className="wrap section-top" aria-busy="true">
      <div role="status">{t.list.loading}</div>
      <div className="cards skeletons">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" />)}</div>
    </section>
  );
}
