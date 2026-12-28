import type { PlantType } from '../data/types';

const ART: Record<PlantType, { stem: string; leaves: string }> = {
  tree: { stem: 'M100 142 V70 M100 102 L78 82 M100 92 L124 72', leaves: 'M100 28c22 0 34 18 26 36 -12 12 -40 12 -52 0 -8-18 4-36 26-36z M76 66c12-4 22 8 16 18 -12 8-28 4-28-6 0-6 6-10 12-12z M126 54c14-4 26 6 20 18 -8 10-28 8-28-4 0-6 2-12 8-14z' },
  shrub: { stem: 'M100 142 V100 M100 130 L76 104 M100 124 L126 100', leaves: 'M70 108c-24-4-26-38 0-38 2-28 42-30 50-8 26-8 38 26 14 40 -16 12-44 14-64 6z' },
  herb: { stem: 'M100 142 V66 M100 128 Q76 118 72 92 M100 116 Q124 108 130 80', leaves: 'M100 66q-22-12-6-36 24 10 6 36z M72 92q-26-2-28-28 28 0 28 28z M130 80q-2-28 28-30 0 28-28 30z M100 108q-28 6-36-14 24-12 36 14z M100 100q26 8 38-12 -24-14-38 12z' },
  palm: { stem: 'M100 142 Q94 105 102 66', leaves: 'M102 66C80 36 50 40 38 66C62 54 84 56 102 66Z M102 66C96 30 70 18 48 26C72 32 90 46 102 66Z M102 66C110 28 138 18 160 28C132 34 114 46 102 66Z M102 66C126 38 154 42 168 70C144 56 122 56 102 66Z' },
};

interface Props { type: PlantType; leafColor: string; height: number; label?: string }

export function PlantArt({ type, leafColor, height, label }: Props) {
  return (
    <svg width="100%" height={height} viewBox="0 0 200 170" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ display: 'block' }}>
      <path d={ART[type].stem} fill="none" stroke="#6B5A3E" strokeWidth="5" strokeLinecap="round" />
      <path d={ART[type].leaves} fill={leafColor} />
      <path d="M55 148 Q100 128 145 148 Z" fill="#41342A" />
    </svg>
  );
}
