import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CITY_IDS, PLACE_IDS } from '../../data/catalog';
import { filterSeedlings, toQuery } from '../../data/logic';
import { useStore } from '../../data/store';
import type { CityId, PlaceId } from '../../data/types';
import { useLang } from '../../i18n/LanguageContext';
import { gsap, MOTION_OK, useGSAP } from '../../lib/motion';

const LEAF = 'M10 90 C10 40 40 10 90 10 C90 60 60 90 10 90 Z';

function QuickFinder() {
  const { t, lang } = useLang();
  const { seedlings } = useStore();
  const navigate = useNavigate();
  const [city, setCity] = useState<CityId | ''>('');
  const [place, setPlace] = useState<PlaceId | ''>('');
  const count = filterSeedlings(seedlings, { q: '', city, place, water: '' }, lang).length;
  return (
    <form className="finder rise" onSubmit={(e) => { e.preventDefault(); navigate(`/seedlings${toQuery({ city, place })}`); }}>
      <h2>{t.home.finderTitle}</h2>
      <label>
        <span>{t.home.imIn}</span>
        <select value={city} onChange={(e) => setCity(e.target.value as CityId | '')}>
          <option value="">{t.home.allCities}</option>
          {CITY_IDS.map((c) => <option key={c} value={c}>{t.cities[c]}</option>)}
        </select>
      </label>
      <label>
        <span>{t.home.plantingIn}</span>
        <select value={place} onChange={(e) => setPlace(e.target.value as PlaceId | '')}>
          <option value="">{t.home.anywhere}</option>
          {PLACE_IDS.map((p) => <option key={p} value={p}>{t.places[p]}</option>)}
        </select>
      </label>
      <button type="submit" className="finder-go">{t.home.show(count)}</button>
      <Link to="/recommend" className="link finder-help">{t.home.notSure}</Link>
    </form>
  );
}

export function Hero() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const range = () => ({ start: 0, end: 600, scrub: true });
      gsap.fromTo('.leaf-1', { y: 0, rotation: 0 }, { y: 210, rotation: 72, ease: 'none', scrollTrigger: range() });
      gsap.fromTo('.leaf-2', { y: 0, rotation: 0 }, { y: -150, rotation: -90, ease: 'none', scrollTrigger: range() });
    });
  }, { scope: ref });

  return (
    <section className="hero" ref={ref}>
      <svg className="leaf leaf-1" width="120" height="120" viewBox="0 0 100 100" aria-hidden="true"><path d={LEAF} fill="#A8A468" /></svg>
      <svg className="leaf leaf-2" width="70" height="70" viewBox="0 0 100 100" aria-hidden="true"><path d={LEAF} fill="#B5B175" /></svg>
      <div className="wrap hero-row">
        <div className="hero-copy rise">
          <h1>{t.home.title1}<span className="sage">{t.home.title2}</span></h1>
          <p>{t.home.lead}</p>
          <div className="hero-actions">
            <Link to="/seedlings" className="btn btn-hero">{t.home.browse}</Link>
            <Link to="/add" className="btn btn-hero-outline">{t.home.add}</Link>
          </div>
        </div>
        <QuickFinder />
      </div>
    </section>
  );
}

export function FurrowDivider() {
  return (
    <svg className="furrow" width="100%" height="44" viewBox="0 0 1200 44" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0 H1200 V8 Q900 44 600 22 Q300 0 0 36 Z" fill="#3A4427" />
      <path d="M0 42 Q300 8 600 30 Q900 50 1200 16" fill="none" stroke="#A8A468" strokeWidth="3" />
    </svg>
  );
}
