import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);

/** The design's main curve, --ease. */
export const EASE = CustomEase.create('tt', '0.2,0.7,0.2,1');
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const REDUCED = '(prefers-reduced-motion: reduce)';

export { gsap, ScrollTrigger, useGSAP };
