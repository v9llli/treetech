import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { PLANT_TYPES } from '../data/catalog';
import { matchRange, searchSeedlings, toQuery } from '../data/logic';
import { useStore } from '../data/store';
import type { PlantType, Seedling } from '../data/types';
import { useLang } from '../i18n/LanguageContext';
import { EASE, gsap, MOTION_OK } from '../lib/motion';
import { PlantArt } from './PlantArt';

const motionOk = () => matchMedia(MOTION_OK).matches;
const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

const Glass = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.8-3.8" />
  </svg>
);

/** The name with the typed part marked. */
function Name({ text, query }: { text: string; query: string }) {
  const range = matchRange(text, query);
  if (!range) return <>{text}</>;
  const [from, to] = range;
  return <>{text.slice(0, from)}<mark>{text.slice(from, to)}</mark>{text.slice(to)}</>;
}

function Thumb({ s, size }: { s: Seedling; size: number }) {
  return (
    <span className="search-thumb" style={{ background: s.tintColor, width: size, height: size }}>
      {s.photos[0] ? <img src={s.photos[0]} alt="" /> : <PlantArt type={s.type} leafColor={s.leafColor} height={size} />}
    </span>
  );
}

/** Seedling names take turns inside the closed search field. */
function Ticker({ names }: { names: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!motionOk()) return;
    const timer = setInterval(() => setI((n) => n + 1), 2600);
    return () => clearInterval(timer);
  }, []);
  const name = names[i % names.length];
  return <span key={name} className="search-ticker">{name}</span>;
}

export function Search() {
  const { t, lang } = useLang();
  const { seedlings } = useStore();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const id = useId();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<PlantType | ''>('');
  const [active, setActive] = useState(0);

  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const glide = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const results = searchSeedlings(seedlings, query, type);
  const index = Math.min(active, Math.max(0, results.length - 1));
  const current = results[index];
  const names = [...new Set(seedlings.map((s) => s.name[lang]))];

  const show = useCallback(() => {
    setQuery('');
    setType('');
    setActive(0);
    setOpen(true);
  }, []);

  /** The panel folds back into the field it came from, then the dialog closes. */
  const hide = useCallback(() => {
    const el = dialog.current;
    if (!el?.open || closing.current) return;
    if (!motionOk()) return el.close();
    closing.current = true;
    gsap.to(panel.current, { autoAlpha: 0, y: -12, scale: 0.97, duration: 0.18, ease: 'power2.in', onComplete: () => el.close() });
    gsap.to(el, { '--shade': 0, duration: 0.18 });
  }, []);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    closing.current = false;
    el.showModal();
    if (!motionOk() || !panel.current || !trigger.current) return;
    const from = trigger.current.getBoundingClientRect();
    const to = panel.current.getBoundingClientRect();
    const tweens = [
      gsap.fromTo(el, { '--shade': 0 }, { '--shade': 1, duration: 0.3 }),
      gsap.fromTo(
        panel.current,
        { autoAlpha: 0, x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top - to.top, scale: 0.35, transformOrigin: '50% 0%' },
        { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.45, ease: EASE, clearProps: 'transform' },
      ),
    ];
    return () => tweens.forEach((tween) => tween.kill());
  }, [open]);

  // ⌘K / Ctrl+K anywhere, or "/" outside a field. Key codes so it works on an Arabic layout too.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]');
      const combo = (e.metaKey || e.ctrlKey) && e.code === 'KeyK';
      const slash = e.code === 'Slash' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
      if (!combo && !slash) return;
      e.preventDefault();
      if (dialog.current?.open) hide();
      else show();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [show, hide]);

  useEffect(() => { dialog.current?.close(); }, [pathname, search]);

  // The highlight slides to the active row; the row is kept in view.
  useLayoutEffect(() => {
    const row = list.current?.children[index] as HTMLElement | undefined;
    if (!glide.current) return;
    glide.current.style.opacity = row ? '1' : '0';
    if (!row) return;
    glide.current.style.transform = `translateY(${row.offsetTop}px)`;
    glide.current.style.height = `${row.offsetHeight}px`;
    row.scrollIntoView({ block: 'nearest' });
  }, [index, open, query, type, lang, results.length]);

  const go = (to: string) => {
    dialog.current?.close();
    navigate(to);
  };
  const all = () => go(`/seedlings${toQuery({ q: query.trim() })}`);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length) setActive((index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (current) go(`/seedlings/${current.id}`);
    }
  };

  const pick = (next: PlantType | '') => {
    setType(next);
    setActive(0);
  };

  return (
    <>
      <button ref={trigger} type="button" className="search-trigger" aria-label={t.search.open} aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K /" onClick={show}>
        <Glass />
        <span className="search-hint" aria-hidden="true">{t.search.hint} <Ticker names={names} /></span>
        <kbd aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>

      {createPortal(
        <dialog
          ref={dialog}
          className="search-dialog"
          aria-label={t.search.open}
          onClose={() => { closing.current = false; setOpen(false); }}
          onCancel={(e) => { e.preventDefault(); hide(); }}
          onClick={(e) => e.target === e.currentTarget && hide()}
        >
          {open && (
            <div ref={panel} className="search-panel">
              <div className="search-bar">
                <Glass />
                <input
                  autoFocus
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={`${id}-list`}
                  aria-activedescendant={current ? `${id}-${current.id}` : undefined}
                  aria-autocomplete="list"
                  aria-label={t.search.open}
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  placeholder={t.search.placeholder}
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                  onKeyDown={onKeyDown}
                />
                <button type="button" className="search-close" onClick={hide}>{t.search.close}</button>
              </div>

              <div className="search-chips" role="group" aria-label={t.add.type}>
                {(['', ...PLANT_TYPES] as const).map((p) => (
                  <button key={p || 'all'} type="button" aria-pressed={type === p} onClick={() => pick(p)}>{p ? t.types[p] : t.filters.all}</button>
                ))}
              </div>

              <p className="search-count muted small" role="status">{query.trim() || type ? t.search.found(results.length) : t.search.popular}</p>

              <div className="search-body">
                <div className="search-scroll">
                  <div ref={glide} className="search-glide" aria-hidden="true" />
                  <ul ref={list} id={`${id}-list`} role="listbox" aria-label={t.search.open}>
                    {results.map((s, i) => (
                      <li
                        key={s.id}
                        id={`${id}-${s.id}`}
                        role="option"
                        aria-selected={i === index}
                        style={{ '--i': Math.min(i, 8) } as CSSProperties}
                        onPointerMove={() => i !== index && setActive(i)}
                        onClick={() => go(`/seedlings/${s.id}`)}
                      >
                        <Thumb s={s} size={52} />
                        <span className="search-text">
                          <strong><Name text={s.name[lang]} query={query} /></strong>
                          <span className="muted small">
                            {t.cities[s.city]} · {t.types[s.type]}
                            {!matchRange(s.name[lang], query) && <> · <Name text={s.name[lang === 'ar' ? 'en' : 'ar']} query={query} /></>}
                          </span>
                        </span>
                        <span className="search-qty">{s.quantity}</span>
                      </li>
                    ))}
                  </ul>
                  {!results.length && (
                    <div className="search-empty">
                      <PlantArt type="herb" leafColor="#B5B175" height={110} />
                      <strong>{t.search.none}</strong>
                      <span className="muted small">{t.search.noneHint}</span>
                      <button type="button" className="btn btn-primary" onClick={() => go('/add')}>{t.addCta}</button>
                    </div>
                  )}
                </div>

                {current && (
                  <aside key={current.id} className="search-preview" aria-hidden="true" style={{ background: current.tintColor }}>
                    <span className="search-art">
                      {current.photos[0] ? <img src={current.photos[0]} alt="" /> : <PlantArt type={current.type} leafColor={current.leafColor} height={150} />}
                    </span>
                    <strong>{current.name[lang]}</strong>
                    <dl>
                      <div><dt>{t.card.available}</dt><dd>{current.quantity}</dd></div>
                      <div><dt>{t.card.water}</dt><dd>{t.water[current.water]}</dd></div>
                      <div><dt>{t.filters.place}</dt><dd>{current.places.map((p) => t.places[p]).join(t.card.sep)}</dd></div>
                    </dl>
                  </aside>
                )}
              </div>

              <div className="search-foot">
                <span className="search-keys muted small" aria-hidden="true">
                  <span><kbd>↑</kbd><kbd>↓</kbd> {t.search.move}</span>
                  <span><kbd>↵</kbd> {t.search.select}</span>
                  <span><kbd>Esc</kbd> {t.search.close}</span>
                </span>
                <button type="button" className="link" onClick={all}>{t.search.all}</button>
              </div>
            </div>
          )}
        </dialog>,
        document.body,
      )}
    </>
  );
}
