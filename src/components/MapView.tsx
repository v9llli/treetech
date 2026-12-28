import type { MouseEvent } from 'react';
import type { MapPoint } from '../data/types';
import { useLang } from '../i18n/LanguageContext';

export interface Pin { id: string; at: MapPoint; label: string; selected?: boolean; onPick?: () => void }

interface Props {
  pins: Pin[];
  /** Draws the "somewhere around here" circle instead of implying an exact spot. */
  area?: MapPoint;
  onPickPoint?: (p: MapPoint) => void;
  wide?: boolean;
}

const clamp = (v: number) => Math.min(100, Math.max(0, Math.round(v)));

export function MapView({ pins, area, onPickPoint, wide }: Props) {
  const { t } = useLang();
  const pick = (e: MouseEvent<SVGSVGElement>) => {
    if (!onPickPoint) return;
    const b = e.currentTarget.getBoundingClientRect();
    onPickPoint({ x: clamp(((e.clientX - b.left) / b.width) * 100), y: clamp(((e.clientY - b.top) / b.height) * 100) });
  };
  return (
    <div className={`map${wide ? ' map-wide' : ''}${onPickPoint ? ' map-pickable' : ''}`} dir="ltr">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" onClick={pick} role="img" aria-label={t.map.alt}>
        <path d="M10 10 L30 6 L52 20 L66 21 L74 30 L82 38 L96 45 L90 62 L64 73 L46 77 L38 92 L30 80 L22 62 L12 44 L3 22 Z" fill="#E2DDD3" stroke="#6B5A3E" strokeWidth=".4" />
        <g fill="none" stroke="#D8CDB6" strokeWidth=".5"><path d="M14 30 Q45 45 88 46" /><path d="M20 48 Q48 62 84 60" /><path d="M28 68 Q45 74 62 70" /></g>
        {area && <ellipse cx={area.x} cy={area.y} rx="6" ry="7.5" fill="#A8A468" fillOpacity=".3" stroke="#6B5A3E" strokeWidth=".3" strokeDasharray="1.2 1" />}
      </svg>
      {pins.map((p) => (
        <button key={p.id} type="button" className="pin" style={{ left: `${p.at.x}%`, top: `${p.at.y}%` }} aria-label={p.label} aria-pressed={p.onPick ? !!p.selected : undefined} onClick={p.onPick} tabIndex={p.onPick ? 0 : -1}>
          <span className={p.selected ? 'pin-dot pin-on' : 'pin-dot'} />
        </button>
      ))}
      <span className="map-note" dir="auto">{t.map.note}</span>
    </div>
  );
}
