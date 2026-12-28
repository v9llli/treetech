import { useState, type FormEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Field, focusFirstInvalid } from '../components/Field';
import { MapView } from '../components/MapView';
import { PlantArt } from '../components/PlantArt';
import { pinPositions, validateRequest, type RequestDraft, type RequestErrors } from '../data/logic';
import { useStore } from '../data/store';
import type { Seedling } from '../data/types';
import { useLang } from '../i18n/LanguageContext';
import { useTitle } from '../lib/useTitle';
import { NotFound } from './NotFound';

function RequestForm({ seedling }: { seedling: Seedling }) {
  const { t } = useLang();
  const { addRequest } = useStore();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [draft, setDraft] = useState<RequestDraft>({ name: '', quantity: '1', message: '' });
  const [errors, setErrors] = useState<RequestErrors>({});
  const set = (k: keyof RequestDraft) => (e: { target: { value: string } }) => {
    setDraft({ ...draft, [k]: e.target.value });
    setErrors({ ...errors, [k]: undefined });
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateRequest(draft, seedling.quantity);
    setErrors(found);
    if (Object.keys(found).length) return void focusFirstInvalid(e.currentTarget);
    const ok = addRequest({ seedlingId: seedling.id, name: draft.name.trim(), quantity: Number(draft.quantity), message: draft.message.trim() });
    setSaveFailed(!ok);
    if (ok) {
      setOpen(false);
      setSent(true);
      setDraft({ name: '', quantity: '1', message: '' });
    }
  };

  return (
    <>
      <button type="button" className="btn btn-primary btn-request" aria-expanded={open} onClick={() => { setOpen(true); setSent(false); }}>{t.detail.request}</button>
      {open && (
        <form className="request" onSubmit={submit} noValidate>
          <Field label={t.detail.yourName} error={errors.name && t.detail.errName}>
            {(a) => <input {...a} autoFocus autoComplete="name" value={draft.name} onChange={set('name')} />}
          </Field>
          <Field label={t.detail.qty} error={errors.quantity && t.detail.errQty(seedling.quantity)}>
            {(a) => <input {...a} type="number" min="1" max={seedling.quantity} inputMode="numeric" value={draft.quantity} onChange={set('quantity')} />}
          </Field>
          <Field label={t.detail.message} error={errors.message && t.detail.errMessage}>
            {(a) => <textarea {...a} rows={3} value={draft.message} onChange={set('message')} />}
          </Field>
          {saveFailed && <p className="error" role="alert">{t.detail.errSave}</p>}
          <button type="submit" className="btn btn-primary">{t.detail.send}</button>
        </form>
      )}
      <div role="status">{sent && <div className="success"><strong>{t.detail.sent}</strong><span>{t.detail.sentNote}</span></div>}</div>
    </>
  );
}

function DetailView({ seedling: s }: { seedling: Seedling }) {
  const { t, lang } = useLang();
  const { seedlings } = useStore();
  const { state } = useLocation();
  const [photo, setPhoto] = useState(0);
  useTitle(s.name[lang]);
  const point = pinPositions(seedlings).find((p) => p.seedling.id === s.id)!.at;
  const facts = [[t.detail.soil, s.soil], [t.detail.climate, s.climate], [t.detail.irrigation, s.irrigation], [t.detail.season, s.season]] as const;

  return (
    <div className="wrap detail">
      <Link to={{ pathname: '/seedlings', search: state?.search }} className="back">{t.detail.back}</Link>
      <div className="detail-row">
        <div className="detail-media">
          <div className="detail-main" style={{ background: s.tintColor }}>
            {s.photos.length
              ? <img src={s.photos[photo]} alt={`${s.name[lang]} — ${t.detail.photo(photo + 1)}`} />
              : <PlantArt type={s.type} leafColor={s.leafColor} height={340} label={t.detail.art} />}
          </div>
          {s.photos.length > 1 && (
            <div className="thumbs">
              {s.photos.map((src, i) => (
                <button key={i} type="button" aria-pressed={i === photo} aria-label={t.detail.photo(i + 1)} onClick={() => setPhoto(i)}><img src={src} alt="" /></button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-info">
          <h1>{s.name[lang]}</h1>
          <p>{t.cities[s.city]} · {t.card.available} <strong>{s.quantity}</strong> · {s.places.map((p) => t.places[p]).join(t.card.sep)}</p>
          <p>{s.description?.[lang] ?? t.detail.noNotes}</p>
          <dl className="facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value?.[lang] ?? t.detail.unknown}</dd></div>)}
          </dl>
          <RequestForm seedling={s} />
        </div>
      </div>
      <h2>{t.detail.location}</h2>
      <MapView area={point} pins={[{ id: s.id, at: point, label: `${s.name[lang]}${t.card.sep}${t.cities[s.city]}`, selected: true }]} />
    </div>
  );
}

export function Detail() {
  const { id } = useParams();
  const { seedlings } = useStore();
  const seedling = seedlings.find((s) => s.id === id);
  return seedling ? <DetailView key={seedling.id} seedling={seedling} /> : <NotFound />;
}
