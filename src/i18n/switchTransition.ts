import { flushSync } from 'react-dom';
import type { Lang } from '../data/types';
import { MOTION_OK } from '../lib/motion';

export interface Point { x: number; y: number }

let running = false;

/** Load the other language's logo and fonts first, so nothing pops in halfway through the reveal. */
function assetsReady(lang: Lang) {
  const logo = new Image();
  logo.src = `/brand/logo-${lang}-horizontal-on-dark.svg`;
  const fonts = lang === 'ar'
    ? [document.fonts.load("400 16px 'IBM Plex Sans Arabic'", 'شتلة'), document.fonts.load("700 16px 'IBM Plex Sans Arabic'", 'شتلة')]
    : [document.fonts.load("400 16px 'IBM Plex Sans'", 'Seed'), document.fonts.load("400 16px 'Share Tech'", 'Seed')];
  const all = Promise.allSettled([logo.decode(), ...fonts]);
  // A slow asset must not hold the click hostage.
  return Promise.race([all, new Promise((done) => setTimeout(done, 400))]);
}

/**
 * The new language opens as a circle growing from the button, while the old page sinks back.
 * Browsers without View Transitions get a short fade instead.
 */
export async function switchWithTransition(next: Lang, apply: () => void, from?: Point) {
  if (running) return;
  if (!matchMedia(MOTION_OK).matches) return apply();
  running = true;
  const root = document.documentElement;
  try {
    await assetsReady(next);

    if (!document.startViewTransition) {
      const app = document.querySelector('.app');
      const out = app?.animate({ opacity: [1, 0] }, { duration: 180, fill: 'forwards' });
      await out?.finished;
      flushSync(apply);
      out?.cancel();
      await app?.animate({ opacity: [0, 1] }, { duration: 320 }).finished;
      return;
    }

    const x = from?.x ?? innerWidth / 2;
    const y = from?.y ?? 0;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('lang-switch');
    const transition = document.startViewTransition(() => flushSync(apply));
    await transition.ready;
    const timing: KeyframeAnimationOptions = { duration: 850, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both' };
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { ...timing, pseudoElement: '::view-transition-new(root)' },
    );
    root.animate(
      { transform: ['scale(1)', 'scale(.94)'], filter: ['blur(0) brightness(1)', 'blur(6px) brightness(.6)'] },
      { ...timing, pseudoElement: '::view-transition-old(root)' },
    );
    await transition.finished;
  } catch {
    // The browser skipped the animation (hidden tab, resize): the language must still change.
    apply();
  } finally {
    root.classList.remove('lang-switch');
    running = false;
  }
}
