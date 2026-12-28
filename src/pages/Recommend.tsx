import { Link, useSearchParams } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import { CITIES, CITY_IDS, PLACE_IDS, WATER_LEVELS } from '../data/catalog';
import { readFilters, recommend } from '../data/logic';
import { useStore } from '../data/store';
import { useLang } from '../i18n/LanguageContext';
import { useTitle } from '../lib/useTitle';

export function Recommend() {
  const { t, lang } = useLang();
  const { seedlings } = useStore();
  const [params, setParams] = useSearchParams();
  useTitle(t.rec.title);
  // Answers live in the URL, so "back" from a listing keeps them.
  const { city, place, water } = readFilters(params);
  const answer = (key: string, value: string) => setParams((p) => { p.set(key, value); return p; }, { replace: true });

  const questions = [
    { key: 'city', title: t.rec.qCity, chosen: city, options: CITY_IDS.map((v) => [v, t.cities[v]]) },
    { key: 'place', title: t.rec.qPlace, chosen: place, options: PLACE_IDS.map((v) => [v, t.places[v]]) },
    { key: 'water', title: t.rec.qWater, chosen: String(water), options: WATER_LEVELS.map((v) => [String(v), t.water[v]]) },
  ];
  const ready = city && place && water;
  const results = ready ? recommend(seedlings, city, place, water) : [];

  return (
    <div className="wrap recommend">
      <h1>{t.rec.title}</h1>
      <p className="muted">{t.rec.lead}</p>
      {questions.map((q) => (
        <fieldset key={q.key}>
          <legend>{q.title}</legend>
          <div className="chips">
            {q.options.map(([value, label]) => (
              <button key={value} type="button" className="chip" aria-pressed={q.chosen === value} onClick={() => answer(q.key, value)}>{label}</button>
            ))}
          </div>
        </fieldset>
      ))}
      <div role="status">
        {!ready && <p className="muted center">{t.rec.waiting}</p>}
        {ready && <h2>{results.length ? t.rec.suggest : t.rec.none}</h2>}
      </div>
      {ready && results.map((s, i) => (
        <Reveal key={`${s.id}-${city}-${place}-${water}`}>
          <article className="result">
            <strong className="rank" aria-hidden="true">{t.rec.ranks[i]}</strong>
            <div>
              <h3>{s.name[lang]}</h3>
              <p>{t.rec.why(t.climates[CITIES[city].climate], t.places[place], t.water[s.water], t.cities[s.city])}</p>
            </div>
            <Link to={`/seedlings/${s.id}`} className="btn btn-primary">{t.rec.see}</Link>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
