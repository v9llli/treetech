import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import { useTitle } from '../lib/useTitle';

export function NotFound() {
  const { t } = useLang();
  useTitle(t.notFound.title);
  return (
    <div className="wrap notfound">
      <svg width="200" height="150" viewBox="0 0 200 150" aria-hidden="true"><path d="M20 130 Q100 90 180 130 Z" fill="#41342A" /><ellipse cx="100" cy="108" rx="16" ry="10" fill="#A8A468" /><path d="M100 80 q0 -30 24 -30 q14 14 -4 24 q-12 6 -12 14" fill="none" stroke="#6B5A3E" strokeWidth="5" strokeLinecap="round" /></svg>
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.text}</p>
      <Link to="/" className="btn btn-primary">{t.notFound.home}</Link>
    </div>
  );
}
