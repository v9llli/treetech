import { useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { gsap, MOTION_OK, REDUCED, ScrollTrigger, useGSAP } from '../../lib/motion';

const clamp = gsap.utils.clamp(0, 1);
const at = (x: number, y: number, k: number) => `translate(${x} ${y}) scale(${k.toFixed(3)})`;
/** Every growing part of the drawing as a function of scroll progress g (0–1). */
const frame = (g: number) => ({
  dash: 100 - 100 * clamp(0.3 + g * 1.1),
  sunY: 150 - g * 80,
  low: at(200, 290, 0.5 + 0.5 * clamp(g * 3)),
  mid: at(202, 222, clamp((g - 0.25) * 3)),
  crown: at(200, 130, clamp((g - 0.6) * 2.8)),
});
const START = frame(0);

export function GrowthStory() {
  const { t } = useLang();
  const section = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useGSAP(() => {
    const q = gsap.utils.selector(section);
    const draw = (g: number) => {
      const f = frame(g);
      q('.g-stem')[0].setAttribute('stroke-dashoffset', String(f.dash));
      q('.g-sun')[0].setAttribute('cy', String(f.sunY));
      q('.g-low')[0].setAttribute('transform', f.low);
      q('.g-mid')[0].setAttribute('transform', f.mid);
      q('.g-crown')[0].setAttribute('transform', f.crown);
    };
    const mm = gsap.matchMedia();
    mm.add({ full: MOTION_OK, reduced: REDUCED }, (context) => {
      const reduced = !!context.conditions?.reduced;
      const update = (self: ScrollTrigger) => {
        const g = self.progress;
        if (!reduced) draw(g);
        setStep(g < 0.34 ? 0 : g < 0.67 ? 1 : 2);
      };
      if (reduced) draw(1);
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top 80px',
        end: () => `+=${Math.max(1, section.current!.offsetHeight - 620)}`,
        onUpdate: update,
        onRefresh: update,
      });
    });
  }, { scope: section });

  return (
    <section className="growth" ref={section} aria-label={t.home.stepsTitle}>
      <div className="growth-stick">
        <div className="wrap growth-row">
          <div className="growth-copy">
            <h2>{t.home.stepsTitle}</h2>
            <p className="muted">{t.home.stepsHint}</p>
            <ol>
              {t.home.steps.map(([title, text], i) => (
                <li key={i} className="step" data-on={i === step}><h3>{title}</h3>{text}</li>
              ))}
            </ol>
          </div>
          <div className="growth-art">
            <svg viewBox="0 0 400 420" role="img" aria-label={t.home.growthAlt}>
              <circle cx="200" cy="210" r="180" fill="#E2DDD3" />
              <circle className="g-sun" cx="90" cy={START.sunY} r="34" fill="#D9B45F" />
              <g className="g-low" transform={START.low}><path d="M0 0 C-20 10 -62 4 -76 -34 C-40 -46 -6 -34 0 0 Z M0 0 C20 10 62 4 76 -34 C40 -46 6 -34 0 0 Z" fill="#3A5540" /></g>
              <path className="g-stem" d="M200 336 C192 280 212 220 200 130" pathLength={100} strokeDasharray="100" strokeDashoffset={START.dash} fill="none" stroke="#6B5A3E" strokeWidth="10" strokeLinecap="round" />
              <g className="g-mid" transform={START.mid}><path d="M0 0 C-20 10 -66 4 -82 -36 C-42 -50 -6 -36 0 0 Z M0 0 C20 10 66 4 82 -36 C42 -50 6 -36 0 0 Z" fill="#A8A468" /></g>
              <g className="g-crown" transform={START.crown}><circle cx="0" cy="-30" r="54" fill="#3A4427" /><circle cx="-46" cy="6" r="38" fill="#3A5540" /><circle cx="46" cy="4" r="40" fill="#3A5540" /><circle cx="0" cy="4" r="34" fill="#A8A468" /></g>
              <path d="M50 352 Q200 290 350 352 Q290 392 200 400 Q110 392 50 352 Z" fill="#41342A" />
              <g fill="none" stroke="#E2DDD3" strokeWidth="5" strokeLinecap="round"><path d="M96 352 Q170 362 196 394" /><path d="M152 334 Q250 348 272 382" /><path d="M236 326 Q296 334 320 358" /></g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
