import type Ridges from '@/components/Ridges';
import type { ComponentProps } from 'react';

type Scene = Pick<ComponentProps<typeof Ridges>, 'layers' | 'height'>;

export const DAWN_FAR: Scene = {
  height: 620,
  layers: [{ seed: 11, base: 330, peak: 250, gap: 190, lit: '#8fb0f4', shade: '#6f94e6', fade: '#dfe6f8' }],
};

export const DAWN_MIDDLE: Scene = {
  height: 620,
  layers: [{ seed: 23, base: 430, peak: 260, gap: 250, jag: 9, lit: '#4a74d8', shade: '#3259c0', fade: '#9db8f2' }],
};

/** Ends in the night tone. */
export const NIGHT_FOOTHILLS: Scene = {
  height: 250,
  layers: [
    { seed: 5, base: 132, peak: 128, gap: 270, jag: 8, lit: '#1f4196', shade: '#152f76', fade: '#12265e' },
    { seed: 42, base: 196, peak: 110, gap: 230, jag: 8, lit: '#101f4c', shade: '#0b1638', fade: '#0b1433' },
  ],
};

/** Night giving way to the ice tone. */
export const ICE_EDGE: Scene = {
  height: 150,
  layers: [
    { seed: 71, base: 92, peak: 74, gap: 240, lit: '#2a4796', shade: '#1b3378', fade: '#2a4796' },
    { seed: 13, base: 142, peak: 84, gap: 210, lit: '#f1f5fe', shade: '#cfdcf8', fade: '#f1f5fe' },
  ],
};

export const DAY_FAR: Scene = {
  height: 520,
  layers: [
    { seed: 31, base: 300, peak: 200, gap: 210, lit: '#a9c3f8', shade: '#8aabf0', fade: '#e8effd' },
    { seed: 64, base: 390, peak: 210, gap: 260, lit: '#5d86e2', shade: '#426bd0', fade: '#8fadf0' },
  ],
};

/** Ends in the night tone. */
export const DAY_FOOTHILLS: Scene = {
  height: 300,
  layers: [
    { seed: 9, base: 190, peak: 150, gap: 250, lit: '#1b3781', shade: '#132961', fade: '#0f2050' },
    { seed: 58, base: 270, peak: 130, gap: 210, lit: '#0f1d47', shade: '#0b1638', fade: '#0b1433' },
  ],
};

export const PHONE_WALLPAPER: Scene = {
  height: 300,
  layers: [
    { seed: 23, base: 180, peak: 170, gap: 330, lit: '#6f95ea', shade: '#4f78da', fade: '#a9c3f8' },
    { seed: 5, base: 270, peak: 170, gap: 300, lit: '#24479f', shade: '#19357f', fade: '#14295f' },
  ],
};

/** Behind and in front of the mountain the trail climbs, in a 1440 by 860 scene. */
export const CLIMB_BACK: Scene & { width: number } = {
  width: 1440,
  height: 860,
  layers: [{ seed: 88, base: 600, peak: 330, gap: 210, lit: '#b9cdf8', shade: '#9db8f2', fade: '#eef3fe' }],
};

export const CLIMB_FRONT: Scene & { width: number } = {
  width: 1440,
  height: 860,
  layers: [{ seed: 17, base: 850, peak: 120, gap: 190, lit: '#ffffff', shade: '#dbe5fb', fade: '#ffffff' }],
};
