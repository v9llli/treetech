import { Link, useLocation } from 'react-router-dom';
import type { Seedling } from '../data/types';
import { useLang } from '../i18n/LanguageContext';
import { PlantArt } from './PlantArt';
import { Reveal } from './Reveal';

export function SeedlingCard({ seedling: s, index }: { seedling: Seedling; index: number }) {
  const { t, lang } = useLang();
  const { search } = useLocation();
  return (
    <Reveal delay={(index % 4) * 90} className="card-cell">
      <Link to={`/seedlings/${s.id}`} state={{ search }} className="card">
        <span className="card-media" style={{ background: s.tintColor }}>
          <span className="card-hole" aria-hidden="true" />
          {s.photos[0] ? <img src={s.photos[0]} alt="" loading="lazy" /> : <PlantArt type={s.type} leafColor={s.leafColor} height={170} />}
        </span>
        <span className="card-body">
          <span className="row-between"><strong className="card-name">{s.name[lang]}</strong><span className="muted">{t.cities[s.city]}</span></span>
          <span className="muted small">{s.places.map((p) => t.places[p]).join(t.card.sep)}</span>
          <span className="row-between card-foot"><span>{t.card.available}: <strong>{s.quantity}</strong></span><span className="water">{t.card.water}: {t.water[s.water]}</span></span>
        </span>
      </Link>
    </Reveal>
  );
}
