"""Original music bed for the Malay Makhraj Lab film (numpy only).
Warm, rhythmic and bright (unlike the dark drone of the English film):
a plucked arpeggio over soft pads at 100 BPM, a gentle kick and shaker that
drop out for the reveal and resolve under the ending.
Usage: python3 tools/makhraj_ms_audio.py public/audio  ->  music/makhraj-bed-ms.mp3"""
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from sfx_synth import SR, fft_band, onepole_lp, reverb, rng, write  # noqa: E402

BPM = 100
BEAT = 60 / BPM
LEN = 61.5


def pluck(f, dur=1.4):
    tt = np.arange(int(SR * dur)) / SR
    x = sum((0.9 ** k) * np.sin(2 * np.pi * f * (k + 1) * tt) * np.exp(-tt * (3.2 + 2.2 * k)) for k in range(6))
    return x * np.minimum(1, tt / 0.003)


def kick():
    tt = np.arange(int(SR * 0.5)) / SR
    f = 52 * (1 + 2.2 * np.exp(-tt * 38))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)


def shaker():
    n = int(SR * 0.09)
    tt = np.arange(n) / SR
    return fft_band(rng.standard_normal(n), 5000, 12000) * np.exp(-tt * 55)


def place(buf, x, at, g):
    s = int(at * SR)
    e = min(len(buf), s + len(x))
    if s < len(buf):
        buf[s:e] += x[: e - s] * g


def bed():
    n = int(SR * LEN)
    tt = np.arange(n) / SR
    mus = np.zeros(n)
    drums = np.zeros(n)
    # D minor → B♭ → F → C, two beats per arpeggio note group, one chord per bar
    chords = [[146.83, 220.0, 293.66, 349.23], [116.54, 233.08, 293.66, 349.23], [174.61, 220.0, 261.63, 349.23], [130.81, 196.0, 261.63, 329.63]]
    pads = np.zeros(n)
    bar = 4 * BEAT
    nbars = int(LEN / bar) + 1
    for b in range(nbars):
        c = chords[b % 4]
        t0 = b * bar
        # pad
        s0 = int(t0 * SR)
        s1 = min(n, int((t0 + bar * 1.2) * SR))
        lt = np.arange(s1 - s0) / SR
        env = np.sin(np.pi * np.clip(lt / (bar * 1.2), 0, 1)) ** 1.5
        for i, f in enumerate(c):
            pads[s0:s1] += np.sin(2 * np.pi * f * lt) * env / (1 + i)
        # arpeggio in eighths
        pattern = [0, 2, 3, 1, 2, 3, 1, 2]
        for k, idx in enumerate(pattern):
            at = t0 + k * BEAT / 2
            if at >= LEN - 1:
                break
            place(mus, pluck(c[idx] * 2), at, 0.55 if k % 2 == 0 else 0.4)
    # drums: in at 2.76 s, out for the reveal (15.4–17.6 s), back until 49.4 s
    k_ = kick()
    sh = shaker()
    beat_t = np.arange(0, LEN, BEAT)
    for bt in beat_t:
        on = (2.7 <= bt < 15.4) or (17.6 <= bt < 49.4)
        if on:
            place(drums, k_, bt, 0.9 if int(round(bt / BEAT)) % 2 == 0 else 0.55)
        if 22.9 <= bt < 49.4:
            place(drums, sh, bt + BEAT / 2, 0.35)
    pads = fft_band(pads, 90, 2200)
    # gentle intro and a fuller ending chord
    lift = np.clip((tt - 49.4) / 1.0, 0, 1)
    mix = pads * (0.30 + 0.25 * lift) + fft_band(mus, 200, 6000) * (0.55 - 0.2 * lift) + onepole_lp(drums, 7000) * 0.5
    st = reverb(mix, 2.6, 0.3, 5000)[:n]
    fade = np.minimum(1, tt / 1.5) * np.minimum(1, (LEN - tt) / 3.5)
    return st * fade[:, None]


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "public/audio")
    tmp = root / "music" / "makhraj-bed-ms.wav"
    write(tmp, bed(), 0.8)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-b:a", "192k", str(root / "music" / "makhraj-bed-ms.mp3")], check=True)
    tmp.unlink()
    print("music makhraj-bed-ms.mp3")
