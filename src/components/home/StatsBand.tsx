import { useRef, useState } from 'react';
import { useStore } from '../../data/store';
import { useLang } from '../../i18n/LanguageContext';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../../lib/motion';

export function StatsBand() {
  const { t } = useLang();
  const { seedlings } = useStore();
  const ref = useRef<HTMLElement>(null);
  const [k, setK] = useState(1);
  const totals = [
    seedlings.length,
    seedlings.reduce((a, s) => a + s.quantity, 0),
    new Set(seedlings.map((s) => s.city)).size,
  ];

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      let tween: gsap.core.Tween | undefined;
      const n = { k: 0 };
      ScrollTrigger.create({
        trigger: ref.current,
        start: '15% bottom',
        once: true,
        onEnter: () => {
          setK(0);
          tween = gsap.to(n, { k: 1, duration: 1.2, ease: 'power2.out', onUpdate: () => setK(n.k) });
        },
      });
      return () => { tween?.kill(); setK(1); };
    });
  }, { scope: ref });

  return (
    <section className="stats" ref={ref}>
      <dl className="wrap stats-grid">
        {totals.map((n, i) => (
          <div key={i}>
            <dt>{t.home.stats[i]}</dt>
            <dd><span aria-hidden="true">{Math.round(n * k)}</span><span className="sr-only">{n}</span></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
