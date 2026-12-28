import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Field, focusFirstInvalid } from '../components/Field';
import { MapView } from '../components/MapView';
import { CITIES, CITY_IDS, PLACE_IDS, PLANT_TYPES, WATER_LEVELS } from '../data/catalog';
import { validateSeedling, type SeedlingDraft, type SeedlingErrors, type SeedlingField } from '../data/logic';
import { useStore } from '../data/store';
import { useLang } from '../i18n/LanguageContext';
import { shrinkImage } from '../lib/image';
import { useTitle } from '../lib/useTitle';

const EMPTY: SeedlingDraft = { name: '', type: '', quantity: '', city: '', place: '', water: '', notes: '', photos: [], location: null };

export function Add() {
  const { t } = useLang();
  const { addSeedling } = useStore();
  const [draft, setDraft] = useState(EMPTY);
  const [errors, setErrors] = useState<SeedlingErrors>({});
  const [problem, setProblem] = useState<'city' | 'image' | 'save' | null>(null);
  const [busy, setBusy] = useState(false);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  useTitle(t.add.title);

  const patch = (p: Partial<SeedlingDraft>) => {
    setDraft((d) => ({ ...d, ...p }));
    setPublishedId(null);
    setProblem(null);
    setErrors((e) => {
      const next = { ...e };
      (Object.keys(p) as SeedlingField[]).forEach((k) => delete next[k]);
      return next;
    });
  };
  const bind = <K extends 'name' | 'type' | 'quantity' | 'city' | 'place' | 'water' | 'notes'>(k: K) => ({
    name: k,
    value: draft[k],
    onChange: (e: { target: { value: string } }) => patch({ [k]: e.target.value } as Partial<SeedlingDraft>),
  });
  const err = (k: SeedlingField) => (errors[k] ? t.add.err[k] : undefined);

  const addPhotos = async (input: HTMLInputElement) => {
    const files = Array.from(input.files ?? []).slice(0, 4);
    input.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      const photos = await Promise.all(files.map(shrinkImage));
      patch({ photos });
    } catch {
      setProblem('image');
    } finally {
      setBusy(false);
    }
  };

  const useCityCentre = () => {
    if (!draft.city) return setProblem('city');
    const c = CITIES[draft.city];
    patch({ location: { x: c.x, y: c.y } });
  };

  const publish = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const found = validateSeedling(draft);
    setErrors(found);
    setProblem(null);
    if (Object.keys(found).length) return void focusFirstInvalid(e.currentTarget);
    const item = addSeedling(draft);
    if (!item) return setProblem('save');
    setDraft(EMPTY);
    setPublishedId(item.id);
  };

  const locationError = problem === 'city' ? t.add.errCityFirst : err('location');

  return (
    <form className="wrap add" onSubmit={publish} noValidate>
      <h1>{t.add.title}</h1>
      <div className="add-row">
        <div className="add-fields">
          <Field label={t.add.name} error={err('name')}>{(a) => <input {...a} {...bind('name')} maxLength={60} />}</Field>
          <Field label={t.add.type} error={err('type')}>
            {(a) => <select {...a} {...bind('type')}><option value="">{t.add.select}</option>{PLANT_TYPES.map((x) => <option key={x} value={x}>{t.types[x]}</option>)}</select>}
          </Field>
          <Field label={t.add.qty} error={err('quantity')}>{(a) => <input {...a} {...bind('quantity')} type="number" min="1" inputMode="numeric" />}</Field>
          <Field label={t.add.city} error={err('city')}>
            {(a) => <select {...a} {...bind('city')}><option value="">{t.add.select}</option>{CITY_IDS.map((x) => <option key={x} value={x}>{t.cities[x]}</option>)}</select>}
          </Field>
          <Field label={t.add.place} error={err('place')}>
            {(a) => <select {...a} {...bind('place')}><option value="">{t.add.select}</option>{PLACE_IDS.map((x) => <option key={x} value={x}>{t.places[x]}</option>)}</select>}
          </Field>
          <Field label={t.add.water} error={err('water')}>
            {(a) => <select {...a} {...bind('water')}><option value="">{t.add.select}</option>{WATER_LEVELS.map((x) => <option key={x} value={x}>{t.water[x]}</option>)}</select>}
          </Field>
          <Field label={t.add.photo} hint={t.add.photoHint} error={problem === 'image' ? t.add.errImage : err('photos')} wide>
            {(a) => (
              <div className="file">
                <input {...a} className="sr-only" type="file" accept="image/*" multiple onChange={(e) => addPhotos(e.target)} />
                <label htmlFor={a.id} className="btn btn-outline">{t.add.choosePhoto}</label>
                {draft.photos.map((src, i) => <img key={i} src={src} alt="" />)}
                {draft.photos.length > 0 && <button type="button" className="link" onClick={() => patch({ photos: [] })}>{t.add.removePhotos}</button>}
                <span role="status" className="muted">{busy ? t.add.processing : ''}</span>
              </div>
            )}
          </Field>
          <Field label={t.add.notes} wide>{(a) => <textarea {...a} {...bind('notes')} rows={3} maxLength={400} />}</Field>
          <div className="field-wide">
            <strong>{t.add.location}</strong>
            <p className="muted">{t.add.locationHint}</p>
            <button type="button" className="btn btn-outline" aria-invalid={!!locationError} aria-describedby="loc-error" onClick={useCityCentre}>{t.add.useCity}</button>
            <p role="status" className="ok-text">{draft.location ? t.add.locationSet : ''}</p>
            <span className="error" id="loc-error">{locationError}</span>
          </div>
        </div>

        <aside className="add-side">
          <strong>{t.add.preview}</strong>
          <div className="preview">
            <div className="preview-media">
              {draft.photos[0] ? <img src={draft.photos[0]} alt={t.add.uploadedAlt} /> : <span className="muted">{t.add.photoHere}</span>}
            </div>
            <div className="preview-body">
              <div className="row-between"><strong className="card-name">{draft.name || t.add.name}</strong><span>{draft.city ? t.cities[draft.city] : t.add.city}</span></div>
              <div className="muted">{draft.place ? t.places[draft.place] : t.add.place}</div>
              <div className="card-foot">{t.card.available}: <strong>{draft.quantity || '—'}</strong></div>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-publish" disabled={busy}>{t.add.publish}</button>
          {problem === 'save' && <p className="error" role="alert">{t.add.errSave}</p>}
          <div role="status">
            {publishedId && <div className="success"><strong>{t.add.published}</strong><Link to={`/seedlings/${publishedId}`}>{t.add.view}</Link><span>{t.demoNote}</span></div>}
          </div>
        </aside>
      </div>
      <MapView
        onPickPoint={(location) => patch({ location })}
        pins={draft.location ? [{ id: 'chosen', at: draft.location, label: t.add.chosen, selected: true }] : []}
      />
    </form>
  );
}
