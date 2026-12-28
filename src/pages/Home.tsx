import { Link } from 'react-router-dom';
import { GrowthStory } from '../components/home/GrowthStory';
import { FurrowDivider, Hero } from '../components/home/Hero';
import { StatsBand } from '../components/home/StatsBand';
import { SeedlingCard } from '../components/SeedlingCard';
import { useStore } from '../data/store';
import { useLang } from '../i18n/LanguageContext';
import { useTitle } from '../lib/useTitle';

export function Home() {
  const { t } = useLang();
  const { seedlings } = useStore();
  useTitle();
  return (
    <>
      <Hero />
      <FurrowDivider />
      <GrowthStory />
      <StatsBand />
      <section className="wrap latest">
        <div className="latest-head">
          <h2>{t.home.latest}</h2>
          <Link to="/seedlings" className="link">{t.home.viewAll}</Link>
        </div>
        <div className="cards">{seedlings.slice(0, 4).map((s, i) => <SeedlingCard key={s.id} seedling={s} index={i} />)}</div>
      </section>
    </>
  );
}
