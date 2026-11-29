import {interpolate} from 'remotion';
import {MS_CUE as C, MS_DURATION} from './theme';

type Sfx = 'whoosh-soft' | 'whoosh-wide' | 'whoosh-short' | 'page-turn' | 'chime-low' | 'shimmer' | 'tick' | 'tick-soft' | 'tap' | 'pop' | 'pop-high' | 'sweep-line' | 'impact-low' | 'gold-ping' | 'light-sweep';

const cues: Array<{frame: number; sfx: Sfx; volume: number}> = [];
const add = (frame: number, sfx: Sfx, volume: number) => cues.push({frame: Math.max(0, Math.round(frame)), sfx, volume});

// 1–2 · the alphabet pops in, then wāw comes forward
for (let i = 0; i < 28; i += 3) add(C.mengenal + i * 1.15, 'tick-soft', 0.08);
add(C.namun - 2, 'whoosh-short', 0.2);
add(C.berasal, 'gold-ping', 0.12);
// 3 · the drawing and the three labels
add(238, 'sweep-line', 0.16);
[C.lidah, C.bibir, C.tekak].forEach((c) => add(c - 2, 'pop', 0.2));
// 4 · reveal
add(C.memperkenalkan - 14, 'whoosh-wide', 0.22);
add(C.makhraj - 4, 'impact-low', 0.42);
add(C.makhraj + 2, 'shimmer', 0.16);
// 5 · theory struck out, cut to 3D
add(C.kini - 10, 'whoosh-soft', 0.2);
add(C.teori + 10, 'sweep-line', 0.2);
add(C.anda4 - 4, 'whoosh-short', 0.22);
add(C.tiga - 2, 'pop-high', 0.16);
// 6 · feed
add(C.kenali - 12, 'whoosh-soft', 0.18);
[C.fahami, C.pelajari, C.uji].forEach((c) => add(c - 8, 'whoosh-short', 0.18));
add(C.latihan - 10, 'tap', 0.3);
// 7 · heritage, then the tiles
add(C.berpandukan - 10, 'page-turn', 0.2);
add(C.ulama, 'chime-low', 0.14);
add(C.kini2 - 6, 'whoosh-soft', 0.16);
[C.visual2, C.interaktif2, C.mudah].forEach((c) => add(c - 6, 'pop', 0.18));
// 8 · CTA
add(C.terokai - 10, 'whoosh-wide', 0.2);
[C.terokai, C.fahami2, C.perhalusi].forEach((c) => add(c - 3, 'tick', 0.2));
add(C.ctaName - 8, 'impact-low', 0.36);
add(C.ctaName - 2, 'chime-low', 0.22);
add(C.ctaKenali, 'shimmer', 0.14);

export const MS_SFX = cues.sort((a, b) => a.frame - b.frame);

export const MS_MUSIC = {
  src: 'audio/music/makhraj-bed-ms.mp3',
  volume: (f: number) => {
    const base = 0.2;
    const lifts = [
      [Math.round(14.9 * 30), C.memperkenalkan + 6, 0.36],
      [C.voEnd, MS_DURATION, 0.4],
    ] as const;
    let v = base;
    for (const [a, b, lvl] of lifts) v = Math.max(v, interpolate(f, [a - 8, a, b, b + 12], [base, lvl, lvl, base], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    return v * interpolate(f, [0, 12, MS_DURATION - 40, MS_DURATION], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  },
};
