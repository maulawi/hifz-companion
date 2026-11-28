import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraRig} from '../components/CameraRig';
import {GoldFrame} from '../components/GoldFrame';
import {ScreenPanel} from '../components/ScreenPanel';
import {Rect} from '../data/mutashabihatPage';
import {useLayout} from '../lib/layout';
import {float, mix, progress} from '../lib/motion';
import {ease} from '../styles/brand';
import {LightSweepText, MakhrajIcon, ManuscriptBayt, VideoPanel, Wordmark} from './components';
import {Caption, DARK_PANEL, win} from './scenesA';
import {CUE, MK, MK_REGIONS, MK_SCREENS, MK_TYPE} from './theme';

const R = MK_REGIONS;
const union = (a: Rect, b: Rect): Rect => {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y};
};

// ───────────────────────── 6 · Letters ─────────────────────────

/** "See where each letter is formed. Learn how it is articulated." */
export const SceneLetters: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const v = win(frame, 862, 1000, 20, 18);
  if (v <= 0) return null;
  const enter = progress(frame, 862, 30, ease.out);
  const toLesson = progress(frame, CUE.learnHow - 6, 26, ease.inOut);
  const tileLit = progress(frame, CUE.eachLetter, 16, ease.out);
  const zoom = progress(frame, CUE.formed - 10, 40, ease.inOut);

  const gridW = L.landscape ? 1460 : 1020;
  const gridX = L.cx;
  const gridY = L.landscape ? L.cy + 20 : 820;
  const g = R.letters.grid;
  const k = gridW / g.w;
  const waw = R.letters.tileWaw;
  const wawX = gridX - gridW / 2 + (waw.x + waw.w / 2 - g.x) * k;
  const wawY = gridY - (g.h * k) / 2 + (waw.y + waw.h / 2 - g.y) * k;

  const lessonCrop = union(R.waw.header, R.waw.whereHeading);
  const lessonW = L.landscape ? 560 : 860;

  return (
    <AbsoluteFill style={{opacity: v}}>
      <CameraRig zoom={1 + zoom * 0.5} focusX={wawX} focusY={wawY}>
        <ScreenPanel
          screen={MK_SCREENS.letters}
          crop={g}
          width={gridW}
          x={gridX}
          y={gridY + (1 - enter) * 50}
          opacity={enter * (1 - toLesson)}
          radius={22}
          shadow={0}
          edge={0}
          style={DARK_PANEL}
        >
          <rect x={g.x} y={g.y} width={g.w} height={g.h} fill={`rgba(9,43,35,${0.35 * tileLit})`} />
          <GoldFrame rect={{x: waw.x - 2, y: waw.y - 2, w: waw.w + 4, h: waw.h + 4}} draw={tileLit} radius={18} color={MK.gold} stroke={2.4} glow={14} />
        </ScreenPanel>
      </CameraRig>
      {/* the wāw tile itself stays bright above the dimmed grid */}
      {tileLit > 0 && toLesson < 1 ? (
        <CameraRig zoom={1 + zoom * 0.5} focusX={wawX} focusY={wawY}>
          <ScreenPanel screen={MK_SCREENS.letters} crop={waw} width={waw.w * k} x={wawX} y={wawY - tileLit * 8} opacity={(1 - toLesson) * tileLit} radius={14} shadow={tileLit} edge={0} />
        </CameraRig>
      ) : null}

      {toLesson > 0 ? (
        <ScreenPanel
          screen={MK_SCREENS.waw}
          crop={lessonCrop}
          width={lessonW}
          x={L.landscape ? 1180 : L.cx}
          y={L.landscape ? L.cy : 820}
          scale={mix(0.9, 1, toLesson)}
          opacity={toLesson}
          radius={30}
          shadow={0}
          edge={0}
          style={DARK_PANEL}
        >
          <GoldFrame rect={{x: R.waw.whereHeading.x + 4, y: R.waw.whereHeading.y + 4, w: R.waw.whereHeading.w - 8, h: R.waw.whereHeading.h - 8}} draw={progress(frame, CUE.learnHow + 16, 18, ease.out)} radius={16} color={MK.gold} stroke={2} glow={10} />
        </ScreenPanel>
      ) : null}

      <div style={{position: 'absolute', left: L.landscape ? 170 : 0, right: L.landscape ? undefined : 0, top: L.landscape ? L.cy - 70 : 1500, textAlign: L.landscape ? 'left' : 'center'}}>
        <Caption text="Where each letter is formed" appear={win(frame, CUE.see, CUE.learnHow + 2, 14, 10)} size={L.landscape ? 22 : 26} />
      </div>
      <div style={{position: 'absolute', left: L.landscape ? 170 : 0, right: L.landscape ? undefined : 0, top: L.landscape ? L.cy - 70 : 1500, textAlign: L.landscape ? 'left' : 'center'}}>
        <Caption text="How it is articulated" appear={win(frame, CUE.learnHow + 4, 996, 14, 12)} size={L.landscape ? 22 : 26} />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 7 · Ṣifāt & compare ─────────────────────────

/** "Understand its characteristics. Compare letters that sound similar but are formed differently." */
export const SceneSifat: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const v = win(frame, 988, 1172, 18, 18);
  if (v <= 0) return null;
  const card = progress(frame, CUE.understand - 4, 26, ease.out);
  const line = progress(frame, CUE.compare + 6, 22, ease.out);
  const tilesIn = progress(frame, CUE.compare, 24, ease.out);
  const together = progress(frame, CUE.similar - 6, 18, ease.inOut) - progress(frame, CUE.differently - 8, 20, ease.inOut);
  const labels = progress(frame, CUE.differently - 4, 16, ease.out);

  const cardW = L.landscape ? 720 : 960;
  const cardX = L.landscape ? 620 : L.cx;
  const cardY = L.landscape ? L.cy : 640;
  const tileW = L.landscape ? 250 : 300;
  const tilesY = L.landscape ? L.cy : 1290;
  const base = L.landscape ? 1440 : L.cx;
  const gap = mix(L.landscape ? 170 : 190, L.landscape ? 128 : 150, Math.max(0, together));
  const th = (t: Rect) => ({x: t.x, y: t.y + t.h * 0.62, w: t.w, h: t.h * 0.34});

  return (
    <AbsoluteFill style={{opacity: v}}>
      <ScreenPanel
        screen={MK_SCREENS.glossary}
        crop={R.glossary.sifah}
        width={cardW}
        x={cardX}
        y={cardY + (1 - card) * 40 + float(frame, 4, 140) * card}
        opacity={card}
        radius={28}
        shadow={0}
        edge={0}
        style={DARK_PANEL}
      >
        <rect x={R.glossary.sifahLine.x + 2} y={R.glossary.sifahLine.y + R.glossary.sifahLine.h - 4} width={(R.glossary.sifahLine.w - 4) * line} height={3} fill={MK.gold} />
      </ScreenPanel>

      {/* ḥāʾ and hāʾ — two throat letters often confused, from different points */}
      {tilesIn > 0
        ? [R.letters.tileHaa, R.letters.tileHa].map((t, i) => (
            <ScreenPanel
              key={i}
              screen={MK_SCREENS.letters}
              crop={t}
              width={tileW}
              x={base + (i === 0 ? -gap : gap) + (1 - tilesIn) * (i === 0 ? -60 : 60)}
              y={tilesY + float(frame, 5, 120, i)}
              opacity={tilesIn}
              radius={22}
              shadow={0}
              edge={0}
              style={DARK_PANEL}
            >
              <GoldFrame rect={th(t)} draw={labels} radius={10} color={MK.gold} stroke={2} glow={8} />
            </ScreenPanel>
          ))
        : null}

      <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 150 : 210, textAlign: 'center'}}>
        <Caption text="Ṣifāt — the characteristics" appear={win(frame, CUE.understand, CUE.compare + 4, 14, 10)} size={L.landscape ? 22 : 26} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 150 : 210, textAlign: 'center'}}>
        <Caption text="Similar sound · different origin" appear={win(frame, CUE.compare + 6, 1168, 14, 12)} size={L.landscape ? 22 : 26} />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 8 · Everything ─────────────────────────

type Beat = {at: number; label: string; screen: keyof typeof MK_SCREENS; crop?: Rect; width: [number, number]};

/** "From structured lessons and visual anatomy, to audio examples, interactive practice and classical references." */
export const SceneEverything: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const v = win(frame, 1160, 1480, 16, 22);
  if (v <= 0) return null;

  const beats: Beat[] = [
    {at: CUE.lessons - 6, label: 'Structured lessons', screen: 'waw', crop: union(R.waw.header, R.waw.intro), width: [620, 900]},
    {at: CUE.anatomy2 - 6, label: 'Visual anatomy', screen: 'jaw', width: [420, 560]},
    {at: CUE.audio - 6, label: 'Audio examples', screen: 'wawAudio', crop: R.wawAudio.audio, width: [760, 940]},
    {at: CUE.practice - 6, label: 'Interactive practice', screen: 'practice', crop: R.practice.card, width: [520, 820]},
    {at: CUE.classical - 6, label: 'Classical references', screen: 'wawAudio', crop: R.wawAudio.classical, width: [760, 940]},
  ];
  const toManuscript = progress(frame, CUE.everything - 10, 30, ease.inOut);
  const cx = L.cx;
  const cy = L.landscape ? L.cy + 10 : 860;

  return (
    <AbsoluteFill style={{opacity: v}}>
      {beats.map((b, i) => {
        const appear = progress(frame, b.at, 18, ease.out);
        if (appear <= 0) return null;
        // Each later beat pushes this card one step back (eased); after two steps it fades away.
        const step = (j: number) => progress(frame, beats[i + j]?.at ?? 99999, 18, ease.inOut);
        const d = step(1) + step(2);
        const gone = step(3);
        const w = b.width[L.landscape ? 0 : 1];
        const side = i % 2 === 0 ? -1 : 1;
        if (b.screen === 'jaw') {
          return (
            <VideoPanel
              key={i}
              take="point5Intro"
              from={b.at}
              width={w}
              x={cx + d * side * (L.landscape ? 360 : 150) + (1 - appear) * side * -60}
              y={cy - d * (L.landscape ? 40 : 160) + (1 - appear) * 40}
              scale={1 - d * 0.16}
              opacity={appear * (1 - d * 0.35) * (1 - gone) * (1 - toManuscript)}
              tilt={3}
            />
          );
        }
        return (
          <ScreenPanel
            key={i}
            screen={MK_SCREENS[b.screen]}
            crop={b.crop}
            width={w}
            x={cx + d * side * (L.landscape ? 360 : 150) + (1 - appear) * side * -60}
            y={cy - d * (L.landscape ? 40 : 160) + (1 - appear) * 40}
            scale={1 - d * 0.16}
            rotateY={d * side * (L.landscape ? -10 : -6)}
            opacity={appear * (1 - d * 0.35) * (1 - gone) * (1 - toManuscript)}
            blur={d * 2.5 + toManuscript * 4}
            radius={26}
            shadow={0}
            edge={0}
            style={DARK_PANEL}
          >
            {b.screen === 'practice' ? (
              <GoldFrame rect={R.practice.optHalq} draw={progress(frame, CUE.practice + 14, 14, ease.out)} radius={26} color={MK.gold} stroke={2.6} glow={12} />
            ) : null}
            {b.label === 'Classical references' ? (
              <rect x={R.wawAudio.baytLine.x} y={R.wawAudio.baytLine.y + R.wawAudio.baytLine.h} width={R.wawAudio.baytLine.w * progress(frame, CUE.classical + 10, 22, ease.out)} height={3} fill={MK.gold} />
            ) : null}
          </ScreenPanel>
        );
      })}

      {/* Classical knowledge → modern understanding */}
      {toManuscript > 0 ? (
        <div style={{position: 'absolute', left: L.cx - (L.landscape ? 620 : 500), top: (L.landscape ? L.cy - 270 : 700)}}>
          <ManuscriptBayt
            width={L.landscape ? 1240 : 1000}
            appear={toManuscript}
            fontSize={L.landscape ? 68 : 60}
            lineProgress={[progress(frame, CUE.everything + 4, 34, ease.inOut), progress(frame, CUE.everything + 30, 34, ease.inOut)]}
          />
        </div>
      ) : null}

      <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? L.h - 140 : L.h - 330, textAlign: 'center'}}>
        {beats.map((b, i) => (
          <div key={i} style={{position: 'absolute', left: 0, right: 0}}>
            <Caption text={b.label} appear={win(frame, b.at + 4, (beats[i + 1]?.at ?? CUE.everything - 6) + 2, 10, 8)} size={L.landscape ? 22 : 26} />
          </div>
        ))}
        <div style={{position: 'absolute', left: 0, right: 0}}>
          <Caption text="Classical knowledge · Modern understanding" appear={win(frame, CUE.everything + 16, 1476, 16, 16)} size={L.landscape ? 22 : 24} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 9 · Experience ─────────────────────────

/** A tap: a soft ivory ripple, as on a touch screen. */
const TapRipple: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const frame = useCurrentFrame();
  const t = progress(frame, at, 18, ease.out);
  if (t <= 0 || t >= 1) return null;
  const r = mix(10, 70, t);
  return (
    <>
      <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `rgba(244,240,230,${0.42 * (1 - t)})`, border: `2px solid rgba(200,164,93,${0.7 * (1 - t)})`}} />
      <div style={{position: 'absolute', left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: `rgba(255,255,255,${0.75 * (1 - progress(frame, at, 8))})`}} />
    </>
  );
};

/**
 * "…brought together in one immersive learning experience. Not just learning
 * where a letter comes from, but seeing it, understanding it, and refining the way you recite."
 *
 * Shown as the app itself, full-bleed, with native navigation transitions:
 * the 3D view → a tap opens the wāw lesson (container reveal) → the practice
 * screen pushes in → a tap on the answer. Screenshots are unaltered; the tap,
 * ripple and ring are overlays.
 */
export const SceneExperience: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const v = win(frame, 1464, 1805, 24, 26);
  if (v <= 0) return null;

  // App viewport: the whole frame in vertical; the right of frame in landscape, feathered into the dark
  const vp = L.landscape ? {x: 820, y: 0, w: 1100, h: L.h} : {x: 0, y: 0, w: L.w, h: L.h};
  const enter = progress(frame, 1464, 40, ease.out);

  // Navigation beats
  const tap1 = CUE.understanding - 12; // tap on the 3D view → opens the lesson
  const open = progress(frame, tap1 + 4, 20, ease.inOut);
  const push = progress(frame, CUE.refining - 6, 20, ease.inOut);
  const tap2 = CUE.refining + 18; // tap on "al-Ḥalq"
  const ring = progress(frame, tap2 + 4, 14, ease.out);

  /** Cover-fit an image of natural size into the viewport, with a vertical scroll position (px of overflow). */
  const fit = (nw: number, nh: number, scroll: number, zoom = 1, alignX = 0.5) => {
    const s = Math.max(vp.w / nw, vp.h / nh) * zoom;
    const W = nw * s;
    const H = nh * s;
    const top = -Math.min(Math.max(0, H - vp.h), scroll);
    return {s, W, H, left: (vp.w - W) * alignX, top};
  };

  // 1 · Seeing — the live 3D view: the whole head turning with all 17 points
  // (wāw's point 16, al-Shafatān, at the lips, is where the tap lands)
  const vidZoom = (fr: number) => mix(1.12, 1.04, progress(fr, 1464, 220, ease.soft));
  const vid = fit(768, 1260, L.landscape ? 330 : 0, vidZoom(frame), 1);
  const vidAtTap = fit(768, 1260, L.landscape ? 330 : 0, vidZoom(CUE.understanding - 12), 1);
  const POINT16_IN_TAKE = {x: 690, y: 540}; // marker 16 in the slowed head-rotate take at the tap frame
  // 2 · Understanding — the wāw lesson, scrolling gently
  const waw = MK_SCREENS.waw.natural;
  const wawFit = fit(waw.width, waw.height, (L.landscape ? 120 : 0) + progress(frame, tap1 + 10, 120, ease.inOut) * (L.landscape ? 260 : 40), 1);
  // 3 · Refining — practice
  const pr = MK_SCREENS.practice.natural;
  const prFit = fit(pr.width, pr.height, L.landscape ? 190 : 0, 1);
  const opt = R.practice.optHalq;
  const tapAt = {x: prFit.left + (opt.x + opt.w * 0.32) * prFit.s, y: prFit.top + (opt.y + opt.h / 2) * prFit.s};
  const revealAt = {x: vidAtTap.left + POINT16_IN_TAKE.x * vidAtTap.s, y: vidAtTap.top + POINT16_IN_TAKE.y * vidAtTap.s};
  const maxR = Math.hypot(vp.w, vp.h);

  const layer: React.CSSProperties = {position: 'absolute', inset: 0, overflow: 'hidden'};
  const feather = L.landscape ? 'linear-gradient(90deg, transparent 0%, #000 22%, #000 100%)' : undefined;

  return (
    <AbsoluteFill style={{opacity: v}}>
      <div
        style={{
          position: 'absolute',
          left: vp.x,
          top: vp.y,
          width: vp.w,
          height: vp.h,
          overflow: 'hidden',
          opacity: enter,
          filter: enter < 1 ? `blur(${(1 - enter) * 10}px)` : undefined,
          transform: `scale(${mix(1.06, 1, enter)})`,
          WebkitMaskImage: feather,
          maskImage: feather,
          background: MK.ivory,
        }}
      >
        {/* 1 · 3D view */}
        <div style={{...layer, transform: `scale(${1 + open * 0.08})`, opacity: 1 - open * 0.6}}>
          <Sequence from={1464} durationInFrames={336} layout="none">
            <OffthreadVideo src={staticFile('makhraj/video/3d-head-rotate-slow.mp4')} muted style={{position: 'absolute', left: vid.left, top: vid.top, width: vid.W, height: vid.H, maxWidth: 'none'}} />
          </Sequence>
        </div>
        <TapRipple x={revealAt.x} y={revealAt.y} at={tap1} />

        {/* 2 · lesson opens from the tap point */}
        {open > 0 ? (
          <div
            style={{
              ...layer,
              clipPath: `circle(${open * maxR}px at ${revealAt.x}px ${revealAt.y}px)`,
              transform: `translateX(${-push * vp.w * 0.3}px)`,
            }}
          >
            <Img src={MK_SCREENS.waw.src} style={{position: 'absolute', left: wawFit.left, top: wawFit.top, width: wawFit.W, height: wawFit.H, maxWidth: 'none'}} />
            <div style={{...layer, background: `rgba(6,31,25,${push * 0.45})`}} />
          </div>
        ) : null}

        {/* 3 · practice pushes in from the right */}
        {push > 0 ? (
          <div style={{...layer, transform: `translateX(${(1 - push) * vp.w}px)`, boxShadow: '-30px 0 60px rgba(0,0,0,0.35)'}}>
            <Img src={MK_SCREENS.practice.src} style={{position: 'absolute', left: prFit.left, top: prFit.top, width: prFit.W, height: prFit.H, maxWidth: 'none'}} />
            {ring > 0 ? (
              <svg style={{position: 'absolute', left: prFit.left, top: prFit.top, width: prFit.W, height: prFit.H, overflow: 'visible'}} viewBox={`0 0 ${pr.width} ${pr.height}`}>
                <rect x={opt.x} y={opt.y} width={opt.w} height={opt.h} rx={26} fill={`rgba(200,164,93,${0.1 * ring})`} stroke={MK.gold} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} style={{filter: `drop-shadow(0 0 10px ${MK.goldSoft})`}} />
              </svg>
            ) : null}
            <TapRipple x={tapAt.x} y={tapAt.y} at={tap2} />
          </div>
        ) : null}
      </div>

      {/* Legibility: deep-green scrim where the words sit (vertical) */}
      {!L.landscape ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 760, background: `linear-gradient(180deg, rgba(9,43,35,0) 0%, rgba(9,43,35,0.82) 45%, ${MK.forest} 75%)`, opacity: enter}} /> : null}

      <WordsBlock L={L} />
    </AbsoluteFill>
  );
};

const WordsBlock: React.FC<{L: ReturnType<typeof useLayout>}> = ({L}) => {
  const frame = useCurrentFrame();
  const words = [
    {t: 'Seeing', at: CUE.seeing},
    {t: 'Understanding', at: CUE.understanding},
    {t: 'Refining', at: CUE.refining},
  ];
  const box: React.CSSProperties = L.landscape ? {position: 'absolute', left: 0, width: 900, top: L.cy - 50} : {position: 'absolute', left: 0, right: 0, top: 1560};
  return (
    <>
      <div style={{...box, top: L.landscape ? L.cy - 20 : 1580, textAlign: 'center'}}>
        <Caption text="One immersive learning experience" appear={win(frame, CUE.immersive - 10, CUE.seeing - 8, 14, 12)} size={L.landscape ? 22 : 26} />
      </div>
      {words.map((w, i) => (
        <div key={w.t} style={box}>
          <LightSweepText text={w.t} start={w.at - 4} size={L.landscape ? 84 : 86} duration={20} exitStart={i < 2 ? words[i + 1].at - 20 : 1782} />
        </div>
      ))}
    </>
  );
};

// ───────────────────────── 10 · Call to action ─────────────────────────

/** "Explore. Understand. Refine. Makhraj Lab. Discover the origin of every letter." */
export const SceneCTA: React.FC<{url?: string}> = ({url}) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const v = progress(frame, 1796, 18, ease.out);
  if (v <= 0) return null;
  const triadOut = progress(frame, CUE.ctaName - 8, 18, ease.in);
  const icon = progress(frame, CUE.ctaName - 4, 30, ease.out);
  const word = progress(frame, CUE.ctaName + 4, 30, ease.out);
  const line = progress(frame, CUE.ctaDiscover, 26, ease.out);
  const link = progress(frame, CUE.ctaDiscover + 30, 24, ease.out);
  const triad = [
    {t: 'Explore.', at: CUE.ctaExplore},
    {t: 'Understand.', at: CUE.ctaUnderstand},
    {t: 'Refine.', at: CUE.ctaRefine},
  ];
  const iconSize = L.landscape ? 190 : 230;
  return (
    <AbsoluteFill style={{opacity: v}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? L.cy - 130 : L.cy - 230, opacity: 1 - triadOut, transform: `translateY(${-triadOut * 30}px)`}}>
        {triad.map((w) => (
          <div key={w.t} style={{marginBottom: L.landscape ? 14 : 26}}>
            <LightSweepText text={w.t} start={w.at - 4} size={L.landscape ? 80 : 90} duration={22} />
          </div>
        ))}
      </div>

      <div style={{position: 'absolute', left: L.cx - iconSize / 2, top: L.landscape ? 150 : 620, opacity: triadOut}}>
        <MakhrajIcon size={iconSize} appear={icon} glare={frame > CUE.ctaName + 20 ? -0.3 + (frame - CUE.ctaName - 20) / 34 : -1} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 420 : 970}}>
        <Wordmark size={L.landscape ? 60 : 62} appear={word * triadOut} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: L.landscape ? 640 : 1210,
          textAlign: 'center',
          ...MK_TYPE.serif,
          fontStyle: 'italic',
          fontSize: L.landscape ? 46 : 50,
          color: MK.ivory,
          opacity: line,
          transform: `translateY(${(1 - line) * 14}px)`,
        }}
      >
        Discover the origin of every letter.
      </div>
      {/* Link area — filled from the `url` prop; left clean until a URL is supplied */}
      <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 760 : 1340, textAlign: 'center', opacity: link}}>
        <div style={{width: 80, height: 1, background: MK.gold, margin: '0 auto 26px', opacity: 0.7}} />
        {url ? <div style={{...MK_TYPE.label, fontSize: L.landscape ? 30 : 34, color: MK.gold}}>{url}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
