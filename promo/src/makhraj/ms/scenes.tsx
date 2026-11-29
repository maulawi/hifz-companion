import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Rect} from '../../data/mutashabihatPage';
import {useLayout} from '../../lib/layout';
import {mix, progress} from '../../lib/motion';
import {ease} from '../../styles/brand';
import {ARABIC_ALPHABET, MakhrajIcon, TRACT_ANCHORS, VocalTract} from '../components';
import {BAYT, MK_REGIONS, MK_SCREENS} from '../theme';
import {Box, DrawRing, DrawUnderline, fitScreen, Paper, Pill, ScreenView, Tap, tok, VideoView, win, Words} from './kit';
import {MS, MS_CUE as C, MS_TYPE} from './theme';

const R = MK_REGIONS;
const r = (x0: number, y0: number, x1: number, y1: number): Rect => ({x: x0, y: y0, w: x1 - x0, h: y1 - y0});
type Lay = ReturnType<typeof useLayout>;

// ───────────────────────── 1–2 · The letters, and where they come from ─────────────────────────

const WAW_INDEX = ARABIC_ALPHABET.indexOf('و');

const alphabetGrid = (L: Lay) => {
  const cols = L.landscape ? 7 : 4;
  const rows = L.landscape ? 4 : 7;
  const cell = L.landscape ? 148 : 196;
  const gw = cols * cell;
  const gh = rows * cell;
  const left = L.cx - gw / 2;
  const top = L.landscape ? 330 : 430;
  // Arabic reads right to left: the first letter sits top-right
  const pos = (i: number) => {
    const row = Math.floor(i / cols);
    const col = cols - 1 - (i % cols);
    return {x: left + col * cell + cell / 2, y: top + row * cell + cell / 2};
  };
  return {cell, pos};
};

/** "Anda mengenal huruf-huruf Al-Quran. Namun, pernahkah anda benar-benar memahami dari mana setiap huruf itu berasal?" */
export const SceneAlphabet: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const v = win(frame, -10, 252, 1, 14);
  if (v <= 0) return null;
  const g = alphabetGrid(L);
  const toHero = progress(frame, C.namun, 34, ease.inOut);
  const scatter = progress(frame, C.namun - 2, 26, ease.in);
  const hero = L.landscape ? {x: 1440, y: 560, size: 640} : {x: L.cx, y: 640, size: 620};
  const cellFont = g.cell * 0.6;

  return (
    <AbsoluteFill style={{opacity: v}}>
      {ARABIC_ALPHABET.map((ch, i) => {
        const p = g.pos(i);
        const at = C.mengenal + i * 1.15;
        const a = progress(frame, at, 14, ease.out);
        if (a <= 0) return null;
        const isWaw = i === WAW_INDEX;
        if (isWaw) {
          const x = mix(p.x, hero.x, toHero);
          const y = mix(p.y, hero.y, toHero);
          const sc = mix(cellFont / hero.size, 1, toHero);
          return (
            <div key={ch} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -55%) scale(${sc * mix(0.5, 1, a)})`, fontFamily: '"Amiri", serif', fontSize: hero.size, lineHeight: 1, color: MS.gold, opacity: a, whiteSpace: 'nowrap', direction: 'rtl'}}>
              {ch}
            </div>
          );
        }
        const dx = (p.x - L.cx) * scatter * 0.25;
        const dy = (p.y - L.cy) * scatter * 0.25;
        return (
          <div
            key={ch}
            style={{
              position: 'absolute',
              left: p.x + dx,
              top: p.y + dy + (1 - a) * 26,
              transform: `translate(-50%, -55%) scale(${mix(0.55, 1, a) * (1 - scatter * 0.3)})`,
              fontFamily: '"Amiri", serif',
              fontSize: cellFont,
              lineHeight: 1,
              color: MS.ink,
              opacity: a * (1 - scatter),
              direction: 'rtl',
            }}
          >
            {ch}
          </div>
        );
      })}

      {/* Line 1 */}
      <div style={{position: 'absolute', left: L.landscape ? 0 : 70, right: L.landscape ? 0 : 70, top: L.landscape ? 150 : 170}}>
        <Words
          align="center"
          size={L.landscape ? 78 : 80}
          exit={C.namun - 8}
          tokens={[
            {t: 'Anda', at: C.anda + 3},
            {t: 'mengenal', at: C.mengenal},
            {t: 'huruf-huruf', at: C.huruf, accent: true},
            {t: 'Al-Quran.', at: C.alQuran, accent: true},
          ]}
        />
      </div>

      {/* Line 2 */}
      <div style={{position: 'absolute', left: L.landscape ? 150 : 80, width: L.landscape ? 900 : 920, top: L.landscape ? 300 : 1100}}>
        <Words weight="note" size={L.landscape ? 42 : 44} color={MS.goldDeep} tokens={[{t: 'Namun,', at: C.namun}]} />
        <Words
          weight="regular"
          size={L.landscape ? 50 : 52}
          style={{marginTop: 18}}
          tokens={tok('pernahkah anda benar-benar memahami', [C.pernahkah, C.anda2, C.benar, C.memahami])}
        />
        <Words
          size={L.landscape ? 96 : 100}
          style={{marginTop: 26}}
          tokens={tok('dari mana setiap huruf itu berasal?', [C.dari, C.mana, C.setiap, C.huruf2, C.itu, C.berasal], [5])}
        />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 3 · Tongue, lips, throat ─────────────────────────

const tractGeom = (L: Lay) => {
  const size = L.landscape ? 820 : 900;
  const left = L.landscape ? 1440 - size / 2 - 40 : L.cx - size / 2 - 30;
  const top = L.landscape ? 540 - size / 2 + 10 : 170;
  const k = size / 600;
  const at = (a: keyof typeof TRACT_ANCHORS) => ({x: left + TRACT_ANCHORS[a].x * k, y: top + TRACT_ANCHORS[a].y * k});
  return {size, left, top, at};
};

/** "Di manakah ia dibentuk? Bagaimana lidah, bibir dan tekak memainkan peranannya dalam menghasilkan setiap bunyi?" */
export const SceneTract: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const v = win(frame, 236, 486, 14, 1);
  if (v <= 0) return null;
  const t = tractGeom(L);
  const draw = progress(frame, 238, 70, ease.soft);
  const parts = [
    {name: 'lidah', at: C.lidah, p: t.at('tongueBack'), dx: -40, dy: -150},
    {name: 'bibir', at: C.bibir, p: t.at('lips'), dx: 70, dy: -120},
    {name: 'tekak', at: C.tekak, p: t.at('throat'), dx: -230, dy: 30},
  ];
  const waves = progress(frame, C.memainkan, 90, ease.out);
  const lips = t.at('lips');
  return (
    <AbsoluteFill style={{opacity: v}}>
      <VocalTract size={t.size} draw={draw} color={MS.ink} weight={2.4} glow={0.35} style={{position: 'absolute', left: t.left, top: t.top}} />
      {/* sound leaving the lips */}
      {waves > 0
        ? [0, 1, 2].map((i) => {
            const ph = ((frame - C.memainkan) / 26 + i / 3) % 1;
            const rad = 30 + ph * 170;
            return <div key={i} style={{position: 'absolute', left: lips.x - rad + 20, top: lips.y - rad, width: rad * 2, height: rad * 2, borderRadius: '50%', clipPath: 'inset(0 0 0 50%)', border: `3px solid rgba(200,164,93,${(1 - ph) * 0.8 * waves})`}} />;
          })
        : null}
      {parts.map((pt) => {
        const a = progress(frame, pt.at - 2, 12, ease.out);
        if (a <= 0) return null;
        const lx = pt.p.x + pt.dx;
        const ly = pt.p.y + pt.dy;
        return (
          <React.Fragment key={pt.name}>
            <svg style={{position: 'absolute', inset: 0, width: L.w, height: L.h, overflow: 'visible'}}>
              <line x1={pt.p.x} y1={pt.p.y} x2={mix(pt.p.x, lx, a)} y2={mix(pt.p.y, ly, a)} stroke={MS.gold} strokeWidth={2.5} />
              <circle cx={pt.p.x} cy={pt.p.y} r={13 * a} fill={MS.ink} stroke={MS.gold} strokeWidth={4} />
              <circle cx={pt.p.x} cy={pt.p.y} r={13 + ((frame - pt.at) % 30) * 1.3} fill="none" stroke={MS.gold} strokeWidth={2} opacity={(1 - ((frame - pt.at) % 30) / 30) * a} />
            </svg>
            <div style={{position: 'absolute', left: lx, top: ly, transform: 'translate(-50%, -50%)'}}>
              <Pill text={pt.name} appear={a} size={L.landscape ? 34 : 36} />
            </div>
          </React.Fragment>
        );
      })}

      <div style={{position: 'absolute', left: L.landscape ? 150 : 80, width: L.landscape ? 760 : 920, top: L.landscape ? 260 : 1150}}>
        <Words size={L.landscape ? 88 : 92} tokens={tok('Di manakah ia dibentuk?', [C.di, C.manakah, C.ia, C.dibentuk], [3])} />
        <Words weight="regular" size={L.landscape ? 44 : 46} style={{marginTop: 34}} tokens={tok('Bagaimana lidah, bibir dan tekak', [C.bagaimana, C.lidah, C.bibir, C.dan, C.tekak])} />
        <Words weight="note" size={L.landscape ? 40 : 42} color={MS.goldDeep} style={{marginTop: 14}} tokens={tok('menghasilkan setiap bunyi?', [C.menghasilkan, C.menghasilkan + 8, C.bunyi])} />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 4 · Introducing Makhraj Lab ─────────────────────────

/** "Memperkenalkan Makhraj Lab. Satu pengalaman pembelajaran baharu untuk meneroka makhraj dan sifat huruf Al-Quran." */
export const SceneReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const start = C.memperkenalkan - 14;
  const v = win(frame, start, 700, 1, 16);
  if (v <= 0) return null;
  const lips = tractGeom(L).at('lips');
  const wipe = progress(frame, start, 20, ease.inOut);
  const icon = progress(frame, C.makhraj - 6, 22, ease.out);
  const word = progress(frame, C.makhraj, 16, ease.out);
  const up = progress(frame, C.satu - 6, 22, ease.inOut);
  const iconSize = L.landscape ? 200 : 250;
  const lockTop = mix(L.landscape ? 290 : 560, L.landscape ? 150 : 380, up);
  return (
    <AbsoluteFill style={{opacity: v, clipPath: `circle(${wipe * Math.hypot(L.w, L.h)}px at ${lips.x}px ${lips.y}px)`}}>
      <Paper tone="forest" />
      <div style={{position: 'absolute', left: 0, right: 0, top: lockTop, textAlign: 'center'}}>
        <div style={{...MS_TYPE.note, fontSize: L.landscape ? 34 : 38, color: MS.gold, opacity: progress(frame, C.memperkenalkan, 12), marginBottom: 26}}>Memperkenalkan</div>
        <div style={{display: 'inline-block', transform: `scale(${mix(0.6, 1, icon)}) rotate(${(1 - icon) * -8}deg)`}}>
          <MakhrajIcon size={iconSize} appear={icon} glare={frame > C.makhraj + 10 ? -0.3 + (frame - C.makhraj - 10) / 30 : -1} />
        </div>
        <div style={{...MS_TYPE.bold, fontSize: L.landscape ? 104 : 112, color: MS.ivory, marginTop: 34, opacity: word, transform: `translateY(${(1 - word) * 30}px)`}}>
          Makhraj <span style={{...MS_TYPE.accent, color: MS.gold}}>Lab</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: L.landscape ? 260 : 80, right: L.landscape ? 260 : 80, top: L.landscape ? 640 : 1220}}>
        <Words align="center" weight="regular" color={MS.ivory} size={L.landscape ? 52 : 54} tokens={tok('Satu pengalaman pembelajaran baharu', [C.satu, C.pengalaman, C.pembelajaran, C.baharu])} />
        <Words
          align="center"
          color={MS.ivory}
          size={L.landscape ? 52 : 54}
          weight="regular"
          style={{marginTop: 14}}
          tokens={tok('untuk meneroka makhraj dan sifat huruf Al-Quran.', [C.untuk, C.meneroka, C.makhraj2, C.dan2, C.sifat, C.huruf3, C.alQuran2], [2, 4])}
        />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 5 · Not just theory: the 3D view ─────────────────────────

/** "Kini, anda bukan sekadar membaca teori. Anda boleh melihat kedudukan makhraj huruf melalui visual anatomi tiga dimensi yang interaktif." */
export const SceneTheory3D: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const start = C.kini - 10;
  const v = win(frame, start, 948, 1, 14);
  if (v <= 0) return null;
  const rise = progress(frame, start, 18, ease.inOut);
  const strike = progress(frame, C.teori + 10, 12, ease.out);
  const cut = C.anda4 - 4;
  const theoryOut = progress(frame, cut - 6, 10, ease.in);
  const reveal = progress(frame, cut, 16, ease.inOut);
  const box: Box = L.landscape ? {x: 840, y: 0, w: 1080, h: L.h} : {x: 0, y: 0, w: L.w, h: L.h};
  const zoom = mix(1.12, 1.0, progress(frame, cut, 160, ease.soft));
  const three = progress(frame, C.tiga - 2, 14, ease.out);
  return (
    <AbsoluteFill style={{opacity: v, clipPath: `inset(${(1 - rise) * 100}% 0 0 0)`}}>
      <Paper />
      {/* Theory */}
      <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 330 : 700, textAlign: 'center', opacity: 1 - theoryOut, transform: `scale(${1 + theoryOut * 0.08})`}}>
        <Words align="center" weight="note" color={MS.goldDeep} size={L.landscape ? 46 : 48} tokens={[{t: 'Kini,', at: C.kini}]} />
        <Words align="center" weight="regular" size={L.landscape ? 56 : 54} style={{marginTop: 16}} tokens={tok('anda bukan sekadar membaca', [C.anda3, C.bukan, C.sekadar, C.membaca])} />
        <div style={{position: 'relative', display: 'inline-block', marginTop: 10}}>
          <Words align="center" size={L.landscape ? 170 : 180} tokens={[{t: 'teori.', at: C.teori}]} style={{marginRight: -40}} />
          <div style={{position: 'absolute', left: '-4%', top: '52%', width: `${108 * strike}%`, height: L.landscape ? 12 : 13, background: MS.gold, borderRadius: 8, transform: 'rotate(-4deg)', transformOrigin: 'left center'}} />
        </div>
      </div>

      {/* The 3D view */}
      {reveal > 0 ? (
        <div style={{position: 'absolute', inset: 0, clipPath: L.landscape ? `inset(0 0 0 ${box.x + (1 - reveal) * box.w}px)` : `inset(${(1 - reveal) * 100}% 0 0 0)`}}>
          <VideoView src="makhraj/video/3d-head-rotate.mp4" from={cut} frames={210} box={box} zoom={zoom} alignX={L.landscape ? 0.5 : 0.55} />
          {!L.landscape ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 820, background: `linear-gradient(180deg, rgba(244,240,230,0) 0%, rgba(244,240,230,0.92) 42%, ${MS.paper} 70%)`}} /> : null}
        </div>
      ) : null}
      {reveal > 0 ? (
        <div style={{position: 'absolute', left: L.landscape ? 130 : 80, width: L.landscape ? 680 : 920, top: L.landscape ? 250 : 1290}}>
          <Words weight="regular" size={L.landscape ? 46 : 48} tokens={tok('Anda boleh melihat', [C.anda4, C.boleh, C.melihat])} />
          <Words size={L.landscape ? 80 : 84} style={{marginTop: 12}} tokens={tok('kedudukan makhraj huruf', [C.kedudukan, C.makhraj3, C.huruf4], [1])} />
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 24, marginTop: 26}}>
            <div style={{...MS_TYPE.bold, fontSize: L.landscape ? 170 : 170, lineHeight: 0.9, color: 'transparent', WebkitTextStroke: `3px ${MS.gold}`, opacity: three, transform: `translateY(${(1 - three) * 40}px)`}}>3D</div>
            <Words weight="note" color={MS.goldDeep} size={L.landscape ? 40 : 42} lineHeight={1.2} tokens={tok('visual anatomi interaktif', [C.visual, C.anatomi, C.interaktif])} style={{paddingBottom: 14}} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────────────────── 6 · Four steps, like a feed ─────────────────────────

const STEPS = [
  {n: '01', label: 'Kenali setiap huruf', at: C.kenali},
  {n: '02', label: 'Fahami tempat keluarannya', at: C.fahami},
  {n: '03', label: 'Pelajari sifat-sifatnya', at: C.pelajari},
  {n: '04', label: 'Uji pemahaman anda', at: C.uji},
];

/** "Kenali setiap huruf. Fahami tempat keluarannya. Pelajari sifat-sifatnya dan uji pemahaman anda melalui latihan interaktif." */
export const SceneSteps: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const start = C.kenali - 12;
  const v = win(frame, start, 1196, 1, 14);
  if (v <= 0) return null;
  const box: Box = L.landscape ? {x: 780, y: 70, w: 1060, h: 940} : {x: 0, y: 0, w: L.w, h: L.h};
  const inner: Box = {x: 0, y: 0, w: box.w, h: box.h};
  const slide = (k: number) => progress(frame, STEPS[k].at - 8, 16, ease.inOut);
  const active = STEPS.reduce((acc, s, k) => (frame >= s.at - 8 ? k : acc), 0);

  const lettersFocus = r(640, 296, 1480, 1056);
  const screens = [
    {screen: MK_SCREENS.letters, focus: lettersFocus, overlay: <DrawRing rect={R.letters.tileWaw} draw={progress(frame, C.kenali + 12, 14, ease.out)} r={18} />},
    {screen: MK_SCREENS.waw, focus: r(0, 520, 704, 1200), overlay: <DrawUnderline rect={R.waw.whereHeading} draw={progress(frame, C.fahami + 14, 16, ease.out)} />},
    {screen: MK_SCREENS.glossary, focus: r(0, 600, 703, 1200), overlay: <DrawUnderline rect={R.glossary.sifahLine} draw={progress(frame, C.pelajari + 14, 18, ease.out)} />},
    {screen: MK_SCREENS.practice, focus: R.practice.card, overlay: <DrawRing rect={R.practice.optHalq} draw={progress(frame, C.latihan - 4, 14, ease.out)} r={26} />},
  ];
  const prFit = fitScreen(MK_SCREENS.practice.natural, inner, R.practice.card);
  const tapAt = prFit.at(R.practice.optHalq.x + R.practice.optHalq.w * 0.3, R.practice.optHalq.y + R.practice.optHalq.h / 2);

  return (
    <AbsoluteFill style={{opacity: v}}>
      <Paper tone={L.landscape ? 'forest' : 'paper'} />
      <div
        style={{
          position: 'absolute',
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          overflow: 'hidden',
          clipPath: `inset(${(1 - progress(frame, start, 16, ease.inOut)) * 100}% 0 0 0)`,
          borderRadius: L.landscape ? 36 : 0,
          boxShadow: L.landscape ? '0 40px 90px -30px rgba(0,0,0,0.6)' : undefined,
        }}
      >
        {screens.map((sc, k) => {
          const inK = k === 0 ? 1 : slide(k);
          const outK = k < 3 ? slide(k + 1) : 0;
          if (inK <= 0 || outK >= 1) return null;
          return (
            <div key={k} style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - inK) * 100 - outK * 22}%) scale(${1 - outK * 0.06})`, filter: outK > 0 ? `brightness(${1 - outK * 0.35})` : undefined, borderRadius: outK * 40, overflow: 'hidden', boxShadow: k > 0 ? '0 -30px 60px rgba(0,0,0,0.25)' : undefined}}>
              <ScreenView screen={sc.screen} box={inner} focus={sc.focus}>
                {sc.overlay}
              </ScreenView>
              {k === 3 ? <Tap x={tapAt.x} y={tapAt.y} at={C.latihan - 10} /> : null}
            </div>
          );
        })}
      </div>

      {L.landscape ? (
        <div style={{position: 'absolute', left: 110, top: 250, width: 600}}>
          {STEPS.map((s, k) => {
            const a = progress(frame, s.at - 6, 12, ease.out);
            const on = k === active ? 1 : 0;
            return (
              <div key={s.n} style={{display: 'flex', alignItems: 'baseline', gap: 22, marginBottom: 34, opacity: a * (on ? 1 : 0.38), transform: `translateX(${(1 - a) * -24}px)`}}>
                <span style={{...MS_TYPE.accent, fontSize: 34, color: MS.gold}}>{s.n}</span>
                <span style={{...(on ? MS_TYPE.bold : MS_TYPE.regular), fontSize: on ? 54 : 40, color: MS.ivory, lineHeight: 1.1}}>{s.label}</span>
              </div>
            );
          })}
          <div style={{...MS_TYPE.note, fontSize: 30, color: MS.gold, opacity: progress(frame, C.latihan, 12)}}>melalui latihan interaktif</div>
        </div>
      ) : (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 420, background: 'linear-gradient(180deg, rgba(244,240,230,0.96) 30%, rgba(244,240,230,0) 100%)'}} />
          {STEPS.map((s, k) => {
            const a = win(frame, s.at - 6, k < 3 ? STEPS[k + 1].at - 4 : 1196, 12, 8);
            return a > 0 ? (
              <div key={s.n} style={{position: 'absolute', left: 0, right: 0, top: 180, textAlign: 'center'}}>
                <Pill text={s.label} index={s.n} appear={a} size={40} />
              </div>
            ) : null;
          })}
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── 7 · The scholars' knowledge, made visual ─────────────────────────

/** "Berpandukan ilmu tajwid yang diwarisi daripada para ulama. Kini, ilmu tersebut dapat diterokai dengan cara yang lebih visual, interaktif dan mudah difahami." */
export const SceneHeritage: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const start = C.berpandukan - 10;
  const v = win(frame, start, 1496, 14, 14);
  if (v <= 0) return null;
  const baytOut = progress(frame, C.kini2 - 6, 18, ease.inOut);
  const reveal = progress(frame, C.berpandukan + 14, 50, ease.inOut);
  const fs = L.landscape ? 76 : 64;

  // Bento tiles
  const tiles = L.landscape
    ? [
        {x: 150, y: 420, w: 520, h: 520},
        {x: 700, y: 420, w: 520, h: 520},
        {x: 1250, y: 420, w: 520, h: 520},
      ]
    : [
        {x: 80, y: 600, w: 920, h: 620},
        {x: 80, y: 1250, w: 445, h: 470},
        {x: 555, y: 1250, w: 445, h: 470},
      ];
  const words = [
    {t: 'lebih visual', at: C.visual2},
    {t: 'interaktif', at: C.interaktif2},
    {t: 'mudah difahami', at: C.mudah},
  ];

  return (
    <AbsoluteFill style={{opacity: v}}>
      <Paper />
      {/* Heritage: the classical bayt */}
      <div style={{position: 'absolute', inset: 0, opacity: 1 - baytOut, transform: `scale(${1 - baytOut * 0.05})`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 130 : 330}}>
          <Words align="center" size={L.landscape ? 70 : 72} tokens={tok('Berpandukan ilmu tajwid', [C.berpandukan, C.ilmu, C.tajwid], [2])} />
        </div>
        <div style={{position: 'absolute', left: L.cx - (L.landscape ? 640 : 480), width: L.landscape ? 1280 : 960, top: L.landscape ? 340 : 640, padding: L.landscape ? '50px 40px' : '56px 30px', border: `2px solid ${MS.gold}`, outline: `1px solid rgba(200,164,93,0.5)`, outlineOffset: 10, borderRadius: 6, background: 'rgba(255,253,247,0.7)', textAlign: 'center'}}>
          {BAYT.map((line, i) => (
            <div key={i} style={{fontFamily: '"Amiri", serif', direction: 'rtl', fontSize: fs, lineHeight: 1.75, color: MS.ink, clipPath: `inset(0 0 0 ${(1 - Math.min(1, Math.max(0, reveal * 2 - i))) * 100}%)`}}>
              {line}
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 790 : 1180}}>
          <Words align="center" weight="note" color={MS.goldDeep} size={L.landscape ? 44 : 46} tokens={tok('yang diwarisi daripada para ulama', [C.diwarisi - 6, C.diwarisi, C.daripada, C.para, C.ulama], [4])} />
        </div>
      </div>

      {/* Now: visual, interactive, easy to understand */}
      {baytOut > 0 ? (
        <>
          <div style={{position: 'absolute', left: L.landscape ? 150 : 80, right: L.landscape ? 150 : 80, top: L.landscape ? 150 : 250}}>
            <Words weight="note" color={MS.goldDeep} size={L.landscape ? 42 : 46} tokens={[{t: 'Kini,', at: C.kini2}]} />
            <Words size={L.landscape ? 76 : 76} style={{marginTop: 10}} tokens={tok('ilmu tersebut dapat diterokai', [C.kini2 + 18, C.kini2 + 26, C.diterokai - 8, C.diterokai])} />
          </div>
          {tiles.map((b, i) => {
            const a = progress(frame, words[i].at - 6, 16, ease.out);
            if (a <= 0) return null;
            const box = {x: 0, y: 0, w: b.w, h: b.h};
            return (
              <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 34, overflow: 'hidden', opacity: a, transform: `translateY(${(1 - a) * 60}px) scale(${mix(0.92, 1, a)})`, boxShadow: '0 30px 60px -30px rgba(9,43,35,0.45)'}}>
                {i === 0 ? (
                  <VideoView src="makhraj/video/3d-point5-orbit.mp4" from={words[0].at - 6} frames={218} box={box} alignY={0.42} />
                ) : i === 1 ? (
                  <ScreenView screen={MK_SCREENS.practice} box={box} focus={r(28, 120, 676, 860)} />
                ) : (
                  <ScreenView screen={MK_SCREENS.waw} box={box} focus={r(0, 160, 704, 800)} />
                )}
                <div style={{position: 'absolute', left: 22, bottom: 22}}>
                  <Pill text={words[i].t} appear={progress(frame, words[i].at, 12, ease.out)} size={L.landscape ? 30 : i === 0 ? 34 : 28} />
                </div>
              </div>
            );
          })}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────────────────── 8 · Call to action ─────────────────────────

/** "Terokai. Fahami. Perhalusi bacaan anda. Makhraj Lab. Kenali asal setiap huruf." */
export const SceneCTA: React.FC<{url?: string}> = ({url}) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const start = C.terokai - 10;
  if (frame < start) return null;
  const wipe = progress(frame, start, 16, ease.inOut);
  const toEnd = progress(frame, C.ctaName - 10, 22, ease.inOut);
  const icon = progress(frame, C.ctaName - 4, 24, ease.out);
  const word = progress(frame, C.ctaName + 4, 18, ease.out);
  const link = progress(frame, C.ctaHuruf + 24, 20, ease.out);
  const size = L.landscape ? 128 : 136;
  const lines = [
    [{t: 'Terokai.', at: C.terokai}],
    [{t: 'Fahami.', at: C.fahami2}],
    [
      {t: 'Perhalusi', at: C.perhalusi},
      {t: 'bacaan', at: C.bacaan},
      {t: 'anda.', at: C.anda5, accent: true},
    ],
  ];
  const iconSize = L.landscape ? 190 : 240;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`}}>
        <Paper tone="forest" />
        <div style={{position: 'absolute', left: L.landscape ? 200 : 80, right: 60, top: L.landscape ? 250 : 620, opacity: 1 - toEnd, transform: `translateY(${-toEnd * 40}px)`}}>
          {lines.map((ln, i) => (
            <Words key={i} size={i === 2 ? size * 0.78 : size} color={MS.ivory} tokens={ln} style={{marginBottom: 10}} />
          ))}
        </div>
      </AbsoluteFill>
      {toEnd > 0 ? (
        <AbsoluteFill style={{clipPath: `circle(${toEnd * Math.hypot(L.w, L.h)}px at ${L.cx}px ${L.cy}px)`}}>
          <Paper />
          <div style={{position: 'absolute', left: 0, right: 0, top: L.landscape ? 170 : 560, textAlign: 'center'}}>
            <div style={{display: 'inline-block', transform: `scale(${mix(0.7, 1, icon)})`}}>
              <MakhrajIcon size={iconSize} appear={icon} glare={frame > C.ctaName + 16 ? -0.3 + (frame - C.ctaName - 16) / 30 : -1} />
            </div>
            <div style={{...MS_TYPE.bold, fontSize: L.landscape ? 110 : 116, color: MS.ink, marginTop: 30, opacity: word, transform: `translateY(${(1 - word) * 24}px)`}}>
              Makhraj <span style={{...MS_TYPE.accent, color: MS.gold}}>Lab</span>
            </div>
            <div style={{marginTop: L.landscape ? 34 : 50}}>
              <Words align="center" weight="note" color={MS.goldDeep} size={L.landscape ? 52 : 56} tokens={tok('Kenali asal setiap huruf.', [C.ctaKenali, C.ctaAsal, C.ctaSetiap, C.ctaHuruf])} />
            </div>
            <div style={{marginTop: 40, opacity: link}}>
              <div style={{width: 90, height: 2, background: MS.gold, margin: '0 auto 24px'}} />
              {url ? <div style={{...MS_TYPE.regular, fontSize: L.landscape ? 32 : 36, color: MS.ink}}>{url}</div> : null}
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
