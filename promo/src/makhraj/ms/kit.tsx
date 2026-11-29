import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ScreenAsset} from '../../components/ScreenPanel';
import {Rect} from '../../data/mutashabihatPage';
import {mix, progress} from '../../lib/motion';
import {ease} from '../../styles/brand';
import {MS, MS_TYPE} from './theme';

/** Visibility window with eased fades (absolute frames). */
export const win = (frame: number, a: number, b: number, fin = 12, fout = 12) =>
  Math.min(progress(frame, a, fin, ease.out), 1 - progress(frame, b - fout, fout, ease.in));

// ───────────────────────── Paper ─────────────────────────

/** An eight-point star (two squares), the geometric motif of this version. */
export const starPath = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (Math.PI / 8) * k - Math.PI / 2;
    const rr = k % 2 === 0 ? r : r * 0.72;
    pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return `M${pts.join('L')}Z`;
};

/** Warm ivory paper with a faint star lattice that drifts slowly. */
export const Paper: React.FC<{tone?: 'paper' | 'forest'}> = ({tone = 'paper'}) => {
  const frame = useCurrentFrame();
  const forest = tone === 'forest';
  const line = forest ? 'rgba(200,164,93,0.10)' : 'rgba(13,56,46,0.055)';
  const cell = 150;
  const off = (frame * 0.25) % cell;
  return (
    <AbsoluteFill
      style={{
        background: forest
          ? `radial-gradient(ellipse at 50% 40%, ${MS.green} 0%, ${MS.forest} 70%, #061F19 100%)`
          : `radial-gradient(ellipse at 50% 35%, #FBF8F1 0%, ${MS.paper} 55%, ${MS.paperDeep} 100%)`,
      }}
    >
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id={`ms-star-${tone}`} width={cell} height={cell} patternUnits="userSpaceOnUse" patternTransform={`translate(${off} ${off * 0.5})`}>
            <path d={starPath(cell / 2, cell / 2, cell * 0.3)} fill="none" stroke={line} strokeWidth={1.2} />
            <path d={`M0,${cell / 2}H${cell * 0.2}M${cell * 0.8},${cell / 2}H${cell}M${cell / 2},0V${cell * 0.2}M${cell / 2},${cell * 0.8}V${cell}`} stroke={line} strokeWidth={1.2} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#ms-star-${tone})`} />
      </svg>
      {/* soft vignette */}
      <AbsoluteFill style={{background: forest ? 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)' : 'radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(60,45,20,0.10) 100%)'}} />
    </AbsoluteFill>
  );
};

// ───────────────────────── Kinetic words ─────────────────────────

export type Token = {t: string; at: number; accent?: boolean};

/**
 * Words rise into place from behind a mask, each on its spoken word.
 * Accent words are set in gold italic.
 */
export const Words: React.FC<{
  tokens: Token[];
  size: number;
  color?: string;
  accentColor?: string;
  align?: 'left' | 'center' | 'right';
  style?: React.CSSProperties;
  weight?: 'bold' | 'regular' | 'note';
  exit?: number;
  lineHeight?: number;
}> = ({tokens, size, color = MS.ink, accentColor = MS.gold, align = 'left', style, weight = 'bold', exit, lineHeight = 1.08}) => {
  const frame = useCurrentFrame();
  const out = exit === undefined ? 0 : progress(frame, exit, 12, ease.in);
  const base = weight === 'bold' ? MS_TYPE.bold : weight === 'note' ? MS_TYPE.note : MS_TYPE.regular;
  return (
    <div style={{textAlign: align, lineHeight, fontSize: size, opacity: 1 - out, transform: `translateY(${-out * 20}px)`, ...style}}>
      {tokens.map((tk, i) => {
        const p = progress(frame, tk.at - 3, 12, ease.out);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: size * 0.14, marginBottom: -size * 0.14, marginRight: size * 0.24}}>
            <span
              style={{
                display: 'inline-block',
                ...base,
                ...(tk.accent ? MS_TYPE.accent : {}),
                lineHeight,
                color: tk.accent ? accentColor : color,
                transform: `translateY(${(1 - p) * 105}%)`,
                opacity: p > 0 ? 1 : 0,
              }}
            >
              {tk.t}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Split a phrase into tokens that share a list of start frames (one per word). */
export const tok = (phrase: string, ats: number[], accents: number[] = []): Token[] =>
  phrase.split(' ').map((t, i) => ({t, at: ats[Math.min(i, ats.length - 1)], accent: accents.includes(i)}));

// ───────────────────────── Labels ─────────────────────────

export const Pill: React.FC<{text: string; appear: number; dark?: boolean; size?: number; style?: React.CSSProperties; index?: string}> = ({text, appear, dark = true, size = 30, style, index}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: size * 0.5,
      padding: `${size * 0.42}px ${size * 0.8}px`,
      borderRadius: 999,
      background: dark ? MS.ink : MS.paper,
      color: dark ? MS.ivory : MS.ink,
      boxShadow: dark ? '0 14px 30px -12px rgba(9,43,35,0.55)' : '0 14px 30px -12px rgba(0,0,0,0.35)',
      ...MS_TYPE.regular,
      fontSize: size,
      whiteSpace: 'nowrap',
      opacity: appear,
      transform: `translateY(${(1 - appear) * 14}px) scale(${mix(0.9, 1, appear)})`,
      ...style,
    }}
  >
    {index ? <span style={{...MS_TYPE.accent, color: MS.gold}}>{index}</span> : null}
    {text}
  </div>
);

// ───────────────────────── Screens ─────────────────────────

export type Box = {x: number; y: number; w: number; h: number};

/**
 * Place a screenshot so that `focus` (source px) fills the box's width and is
 * centred, while the image still covers the whole box. Returns the transform.
 */
export const fitScreen = (natural: {width: number; height: number}, box: Box, focus: Rect) => {
  const s = Math.max(box.w / focus.w, box.h / natural.height, box.w / natural.width);
  const W = natural.width * s;
  const H = natural.height * s;
  const fx = (focus.x + focus.w / 2) * s;
  const fy = (focus.y + focus.h / 2) * s;
  const left = Math.min(0, Math.max(box.w - W, box.w / 2 - fx));
  const top = Math.min(0, Math.max(box.h - H, box.h / 2 - fy));
  return {s, W, H, left, top, at: (x: number, y: number) => ({x: left + x * s, y: top + y * s})};
};

/** Full-bleed screenshot inside a box, with an SVG overlay in source coordinates. */
export const ScreenView: React.FC<{screen: ScreenAsset; box: Box; focus: Rect; children?: React.ReactNode; style?: React.CSSProperties; radius?: number}> = ({screen, box, focus, children, style, radius = 0}) => {
  const ft = fitScreen(screen.natural, box, focus);
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden', borderRadius: radius, background: '#F7F4EC', ...style}}>
      <Img src={screen.src} style={{position: 'absolute', left: ft.left, top: ft.top, width: ft.W, height: ft.H, maxWidth: 'none'}} />
      {children ? (
        <svg style={{position: 'absolute', left: ft.left, top: ft.top, width: ft.W, height: ft.H, overflow: 'visible'}} viewBox={`0 0 ${screen.natural.width} ${screen.natural.height}`}>
          {children}
        </svg>
      ) : null}
    </div>
  );
};

/** Full-bleed video take inside a box (cover). */
export const VideoView: React.FC<{src: string; from: number; frames: number; box: Box; zoom?: number; alignX?: number; alignY?: number; style?: React.CSSProperties; radius?: number}> = ({src, from, frames, box, zoom = 1, alignX = 0.5, alignY = 0.5, style, radius = 0}) => {
  const s = Math.max(box.w / 768, box.h / 1260) * zoom;
  const W = 768 * s;
  const H = 1260 * s;
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden', borderRadius: radius, background: '#F3EFE6', ...style}}>
      <Sequence from={from} durationInFrames={frames} layout="none">
        <OffthreadVideo src={staticFile(src)} muted style={{position: 'absolute', left: (box.w - W) * alignX, top: (box.h - H) * alignY, width: W, height: H, maxWidth: 'none'}} />
      </Sequence>
    </div>
  );
};

/** Gold outline drawn around a region (SVG, source coordinates). */
export const DrawRing: React.FC<{rect: Rect; draw: number; r?: number; fill?: boolean}> = ({rect, draw, r = 22, fill = true}) =>
  draw > 0 ? (
    <rect
      x={rect.x}
      y={rect.y}
      width={rect.w}
      height={rect.h}
      rx={r}
      fill={fill ? `rgba(200,164,93,${0.12 * draw})` : 'none'}
      stroke={MS.gold}
      strokeWidth={3.2}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - draw}
      style={{filter: 'drop-shadow(0 0 8px rgba(200,164,93,0.55))'}}
    />
  ) : null;

/** Gold underline drawn under a region (SVG, source coordinates). */
export const DrawUnderline: React.FC<{rect: Rect; draw: number}> = ({rect, draw}) =>
  draw > 0 ? <rect x={rect.x} y={rect.y + rect.h - 2} width={rect.w * draw} height={5} rx={2.5} fill={MS.gold} /> : null;

/** A tap on a touch screen: a soft ripple (screen coordinates). */
export const Tap: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const frame = useCurrentFrame();
  const t = progress(frame, at, 18, ease.out);
  if (t <= 0 || t >= 1) return null;
  const r = mix(12, 74, t);
  return (
    <>
      <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `rgba(13,56,46,${0.18 * (1 - t)})`, border: `2.5px solid rgba(200,164,93,${0.8 * (1 - t)})`}} />
      <div style={{position: 'absolute', left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: '50%', background: `rgba(13,56,46,${0.45 * (1 - progress(frame, at, 9))})`}} />
    </>
  );
};
