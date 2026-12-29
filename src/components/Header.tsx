import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import { Search } from './Search';

function useScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const queue = () => { raf ||= requestAnimationFrame(update); };
    addEventListener('scroll', queue, { passive: true });
    const resize = new ResizeObserver(queue);
    resize.observe(document.body);
    return () => {
      removeEventListener('scroll', queue);
      resize.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return bar;
}

export function Header() {
  const { t, lang, toggle } = useLang();
  const bar = useScrollProgress();
  const links = [
    ['/', t.nav.home],
    ['/seedlings', t.nav.list],
    ['/map', t.nav.map],
    ['/recommend', t.nav.recommend],
  ];
  return (
    <header className="header">
      <div className="wrap header-row">
        <Link to="/" className="brand" aria-label={t.homeAria}>
          <img src={`/brand/logo-${lang}-horizontal-on-dark.svg`} alt="" />
        </Link>
        <nav className="nav" aria-label={t.navAria}>
          {links.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
        </nav>
        <Search />
        <button type="button" className="lang" lang={lang === 'ar' ? 'en' : 'ar'} aria-label={t.switchAria} onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>
          <span className="lang-full">{t.otherLang}</span>
          <span className="lang-short">{t.otherLangShort}</span>
        </button>
        <Link to="/add" className="add-cta">{t.addCta}</Link>
      </div>
      <div className="progress" aria-hidden="true"><div ref={bar} /></div>
    </header>
  );
}
