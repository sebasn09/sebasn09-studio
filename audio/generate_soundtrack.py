"""
SebasN09 Studio - Experiment 001 - procedural soundtrack.

Synthesises an original 15 s electronic score + sound effects with NumPy only
(no samples, no external services). All cue points are read from
src/timeline.json, the same file the Remotion scenes use, so audio and
picture stay frame-accurate.

Output: public/soundtrack.wav  (48 kHz, stereo, 24-bit PCM)
Usage : npm run audio   (or: .venv python audio/generate_soundtrack.py)
"""

from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
TL = json.loads((ROOT / "src" / "timeline.json").read_text(encoding="utf-8"))
OUT = ROOT / "public" / "soundtrack.wav"

SR = 48_000
FPS = TL["fps"]
DUR = TL["durationInFrames"] / FPS  # 15.0 s
N = int(round(DUR * SR))
EV = TL["events"]
rng = np.random.default_rng(9)  # fixed seed -> deterministic render

t = np.arange(N) / SR


def sec(frame: float) -> float:
    return frame / FPS


def steps(spec) -> list[int]:
    return list(range(spec["start"], spec["end"] + 1, spec["step"]))


def note(n: str) -> float:
    """'A2' -> Hz (sharps only)."""
    names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    name, octave = n[:-1], int(n[-1])
    midi = names.index(name) + 12 * (octave + 1)
    return 440.0 * 2 ** ((midi - 69) / 12)


# --------------------------------------------------------------------------- #
# Buses
# --------------------------------------------------------------------------- #
dry = np.zeros((2, N))
verb_send = np.zeros((2, N))


def place(sig: np.ndarray, start_s: float, gain=1.0, pan=0.0, verb=0.0):
    """Add a mono or stereo signal at a time position, with equal-power pan."""
    i0 = int(round(start_s * SR))
    if sig.ndim == 1:
        th = (pan + 1) * np.pi / 4
        sig = np.vstack([sig * np.cos(th), sig * np.sin(th)]) * np.sqrt(2)
    if i0 < 0:
        sig = sig[:, -i0:]
        i0 = 0
    n = min(sig.shape[1], N - i0)
    if n <= 0:
        return
    dry[:, i0 : i0 + n] += sig[:, :n] * gain
    if verb:
        verb_send[:, i0 : i0 + n] += sig[:, :n] * gain * verb


def tt(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def chirp(f0, f1, d, curve=2.0):
    x = tt(d)
    f = f0 * (f1 / f0) ** ((x / d) ** (1 / curve)) if f0 > 0 else np.linspace(f0, f1, len(x))
    return np.sin(2 * np.pi * np.cumsum(f) / SR), f


def expdec(d, tau):
    return np.exp(-tt(d) / tau)


def att(sig, a=0.005):
    n = min(len(sig), int(a * SR))
    sig = sig.copy()
    sig[:n] *= np.linspace(0, 1, n)
    return sig


def fft_filter(x: np.ndarray, lo=None, hi=None, order=2.0):
    """Zero-phase smooth band filter in the frequency domain."""
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(X * g, n=x.shape[-1], axis=-1)


def moving_band(noise: np.ndarray, centers: np.ndarray, q=1.2, win=2048):
    """Time-varying band-pass via STFT overlap-add. `centers` is Hz per sample."""
    hop = win // 4
    w = np.hanning(win)
    out = np.zeros(len(noise) + win)
    norm = np.zeros(len(noise) + win)
    f = np.fft.rfftfreq(win, 1 / SR)
    pad = np.concatenate([noise, np.zeros(win)])
    cpad = np.concatenate([centers, np.full(win, centers[-1])])
    for i in range(0, len(noise), hop):
        seg = pad[i : i + win] * w
        c = cpad[i + win // 2]
        bw = c / q
        g = np.exp(-0.5 * ((f - c) / bw) ** 2)
        out[i : i + win] += np.fft.irfft(np.fft.rfft(seg) * g, n=win) * w
        norm[i : i + win] += w**2
    return out[: len(noise)] / np.maximum(norm[: len(noise)], 1e-6)


def saw(freq, d, harmonics=24, bright=1.0):
    x = tt(d)
    s = np.zeros_like(x)
    for k in range(1, harmonics + 1):
        if freq * k > SR / 2.2:
            break
        s += np.sin(2 * np.pi * freq * k * x) / k * np.exp(-(k - 1) / (6 * bright))
    return s * 0.6


def fm_bell(freq, d, ratio=3.5, index=2.5, tau=0.6):
    x = tt(d)
    ienv = index * np.exp(-x / (tau * 0.5))
    s = np.sin(2 * np.pi * freq * x + ienv * np.sin(2 * np.pi * freq * ratio * x))
    return att(s * np.exp(-x / tau), 0.002)


# --------------------------------------------------------------------------- #
# 1. Ambient drone bed (A minor), opens up scene by scene
# --------------------------------------------------------------------------- #
def drone():
    # Brightness / level automation per scene boundary (seconds)
    knots_t = [0, 0.4, 3, 6, 9, 11, 12.0, 12.6, 14.0, 15.0]
    level = [0, 0.35, 0.45, 0.55, 0.7, 0.85, 0.35, 0.9, 0.7, 0.0]
    bright = [1, 1.2, 1.8, 2.6, 3.5, 5.0, 1.5, 4.0, 3.0, 2.0]
    lv = np.interp(t, knots_t, level)
    br = np.interp(t, knots_t, bright)
    out = np.zeros((2, N))
    voices = [("A1", 1.0), ("E2", 0.6), ("A2", 0.5), ("C3", 0.28), ("E3", 0.2)]
    for name, amp in voices:
        f0 = note(name)
        for ch, det in enumerate((-0.18, 0.21)):
            f = f0 + det
            ph = rng.uniform(0, 2 * np.pi)
            s = np.zeros(N)
            for k in range(1, 12):
                s += np.sin(2 * np.pi * f * k * t + ph * k) / k * np.exp(-(k - 1) / br)
            out[ch] += s * amp
    # slow movement
    lfo = 1 + 0.12 * np.sin(2 * np.pi * 0.23 * t)
    out *= lv * lfo * 0.11
    # high air pad joins in scenes 3-5
    air = np.zeros((2, N))
    for name in ("A4", "E5", "C5"):
        for ch, det in enumerate((-0.6, 0.6)):
            air[ch] += np.sin(2 * np.pi * (note(name) + det) * t)
    air *= np.interp(t, [0, 6, 8, 11.5, 12.0, 12.6, 14.5, 15], [0, 0, 0.5, 0.8, 0.0, 0.7, 0.4, 0]) * 0.018
    place(out + air, 0, verb=0.25)


drone()

# --------------------------------------------------------------------------- #
# 2. Scene 1 - energy pulses, power-on, logo lock
# --------------------------------------------------------------------------- #
for p in EV["pulses"]:
    s, _ = chirp(120, 42, 0.18, curve=0.5)
    body = np.concatenate([s, np.sin(2 * np.pi * 42 * tt(0.4))]) * np.concatenate([expdec(0.18, 1), expdec(0.4, 0.12) * np.exp(-0.18)])
    place(att(body, 0.002), sec(p), gain=0.26, verb=0.25)
    click = fft_filter(rng.standard_normal(int(0.02 * SR)), lo=2500) * expdec(0.02, 0.004)
    place(click, sec(p), gain=0.12)

# electronic power-on: rising tone + flicker crackle
po, lk = EV["powerOn"], EV["logoLock"]
d = sec(lk - po) + 0.05
s, f = chirp(70, 1400, d, curve=1.6)
s = s + 0.3 * np.sin(2 * np.cumsum(2 * np.pi * f) / SR * 1.5)
env = np.linspace(0.2, 1, len(s)) ** 2
place(att(s * env, 0.01), sec(po), gain=0.09, verb=0.3)
for fr in range(po, lk):
    if rng.random() < 0.55:
        c = fft_filter(rng.standard_normal(int(0.03 * SR)), lo=1800, hi=9000) * expdec(0.03, 0.006)
        place(c, sec(fr) + rng.uniform(0, 0.02), gain=0.16, pan=rng.uniform(-0.6, 0.6))

# logo lock: low thunk + bright metallic ping
s, _ = chirp(160, 45, 0.25, curve=0.4)
thunk = np.concatenate([s, np.sin(2 * np.pi * 45 * tt(0.6))]) * np.concatenate([expdec(0.25, 1), expdec(0.6, 0.18) * 0.9])
place(att(thunk, 0.002), sec(lk), gain=0.32, verb=0.4)
place(fm_bell(note("A5"), 2.0, ratio=2.01, index=1.6, tau=0.7), sec(lk), gain=0.07, pan=-0.2, verb=0.8)
place(fm_bell(note("E6"), 2.0, ratio=3.0, index=1.0, tau=0.5), sec(lk) + 0.01, gain=0.04, pan=0.25, verb=0.8)

# --------------------------------------------------------------------------- #
# 3. Transitions - sci-fi whooshes peaking on the cut
# --------------------------------------------------------------------------- #
for i, tr in enumerate(EV["transitions"][:3]):
    pre, post = 0.55, 0.45
    d = pre + post
    n = int(d * SR)
    x = np.arange(n) / SR
    centers = np.where(x < pre, 250 * (4500 / 250) ** (x / pre) ** 1.5, 4500 * (600 / 4500) ** ((x - pre) / post))
    nz = moving_band(rng.standard_normal(n), centers, q=1.4)
    env = np.where(x < pre, (x / pre) ** 2.5, np.exp(-(x - pre) / 0.14))
    w = nz * env
    w = w / (np.abs(w).max() + 1e-9)
    # stereo sweep L->R (alternating direction)
    pan = np.linspace(-0.8, 0.8, n) * (1 if i % 2 == 0 else -1)
    th = (pan + 1) * np.pi / 4
    st = np.vstack([w * np.cos(th), w * np.sin(th)]) * np.sqrt(2)
    place(st, sec(tr) - pre, gain=0.16, verb=0.3)

# --------------------------------------------------------------------------- #
# 4. Scene 2 - computation: clock ticks, bass ostinato, data bleeps
# --------------------------------------------------------------------------- #
ticks = steps(EV["clock"])
bass_seq = ["A1", "A1", "A2", "A1", "C2", "A1", "E2", "A1"]
for k, fr in enumerate(ticks):
    blip = np.sin(2 * np.pi * (2400 if k % 2 else 1800) * tt(0.03)) * expdec(0.03, 0.006)
    place(att(blip, 0.001), sec(fr), gain=0.05, pan=0.35 if k % 2 else -0.35)
    b = saw(note(bass_seq[k % len(bass_seq)]), 0.22, harmonics=14, bright=0.8) * expdec(0.22, 0.07)
    place(att(b, 0.003), sec(fr), gain=0.3, verb=0.05)

pent = [note(n) for n in ("A5", "C6", "D6", "E6", "G6", "A6")]
for b in EV["dataBursts"]:
    for j in range(10):
        fq = pent[rng.integers(len(pent))]
        bl = np.sign(np.sin(2 * np.pi * fq * tt(0.035))) * 0.5 + np.sin(2 * np.pi * fq * tt(0.035))
        bl = fft_filter(bl, hi=7000) * expdec(0.035, 0.012)
        place(att(bl, 0.001), sec(b) + j * 0.028, gain=0.03, pan=rng.uniform(-0.7, 0.7), verb=0.2)
    # processing hiss burst
    hs = fft_filter(rng.standard_normal(int(0.25 * SR)), lo=3000, hi=10000) * np.hanning(int(0.25 * SR))
    place(hs, sec(b), gain=0.02, pan=rng.uniform(-0.5, 0.5))

# --------------------------------------------------------------------------- #
# 5. Scene 3 - neural network: arpeggiated FM signals per activation wave
# --------------------------------------------------------------------------- #
arp = [note(n) for n in ("A4", "C5", "E5", "G5", "A5", "C6", "E6")]
for wi, w in enumerate(EV["neuralWaves"]):
    for L in range(5):
        fq = arp[(L + wi) % len(arp)]
        place(fm_bell(fq, 1.2, ratio=2.0 + 0.5 * (wi % 3), index=1.4, tau=0.35), sec(w + L * 4), gain=0.045, pan=-0.7 + L * 0.35, verb=0.6)
    # soft neural "thought" pulse
    s, _ = chirp(90, 60, 0.3, curve=0.6)
    place(att(s * expdec(0.3, 0.1), 0.004), sec(w), gain=0.16, verb=0.2)
# granular processing texture
gr_t = np.arange(sec(186), sec(266), 0.045)
for g in gr_t:
    gg = fft_filter(rng.standard_normal(int(0.018 * SR)), lo=4000, hi=12000) * np.hanning(int(0.018 * SR))
    place(gg, g + rng.uniform(0, 0.02), gain=0.025 * rng.uniform(0.3, 1), pan=rng.uniform(-0.9, 0.9))

# --------------------------------------------------------------------------- #
# 6. Scene 4 - climax: kicks, hats, riser, big hit
# --------------------------------------------------------------------------- #
def kick(gain=1.0):
    s, _ = chirp(170, 46, 0.09, curve=0.35)
    tail = np.sin(2 * np.pi * 46 * tt(0.3) + np.pi / 2)
    body = np.concatenate([s * expdec(0.09, 1), tail * expdec(0.3, 0.09) * 0.95])
    cl = np.zeros_like(body)
    cl[: int(0.004 * SR)] = fft_filter(rng.standard_normal(int(0.004 * SR)), lo=3000)[: int(0.004 * SR)] * 0.3
    return np.tanh(att(body + cl, 0.001) * 1.4) * gain


kick_frames = steps(EV["kicks"])
for k, fr in enumerate(kick_frames):
    place(kick(), sec(fr), gain=0.4 + 0.15 * k / len(kick_frames))
    # off-beat hat
    h = fft_filter(rng.standard_normal(int(0.06 * SR)), lo=7000) * expdec(0.06, 0.015)
    place(h, sec(fr + 7.5), gain=0.06, pan=0.3 if k % 2 else -0.3)

# riser: Shepard-like stacked chirps + filtered noise
r0, r1 = EV["riser"]
d = sec(r1 - r0)
riser = np.zeros(int(d * SR))
for oct_ in (1, 2, 4):
    s, _ = chirp(110 * oct_, 880 * oct_, d, curve=1.0)
    riser += s / oct_
x = tt(d)
nz = moving_band(rng.standard_normal(len(x)), 400 * (9000 / 400) ** (x / d), q=2.0)
riser = riser / np.abs(riser).max() * 0.6 + nz / (np.abs(nz).max() + 1e-9) * 0.5
riser *= (x / d) ** 2.2
place(riser, sec(r0), gain=0.11, verb=0.3)

# climax hit
cx = sec(EV["climax"])
place(kick(), cx, gain=0.55)
boom, _ = chirp(90, 32, 1.6, curve=0.5)
place(att(boom * expdec(1.6, 0.5), 0.003), cx, gain=0.4, verb=0.3)
crash = fft_filter(rng.standard_normal(int(2.0 * SR)), lo=4500) * expdec(2.0, 0.45)
place(np.vstack([crash, np.roll(crash, 240)]), cx, gain=0.07, verb=0.5)
stab = sum(saw(note(n), 1.4, bright=1.6) for n in ("A2", "E3", "A3", "C4", "E4"))
place(att(stab * expdec(1.4, 0.4), 0.004), cx, gain=0.06, verb=0.7)

# --------------------------------------------------------------------------- #
# 7. Convergence + final cinematic impact + glint
# --------------------------------------------------------------------------- #
cs, imp = EV["convergeStart"], EV["impact"]
d = sec(imp - cs)
# reverse swell (reversed decaying noise) sucking into the impact
sw = fft_filter(rng.standard_normal(int(d * SR)), lo=300, hi=8000) * expdec(d, d / 4)
sw = sw[::-1]
place(np.vstack([sw, np.roll(sw, 180)]), sec(cs), gain=0.12)
s, _ = chirp(180, 900, d, curve=0.8)
place(s * (tt(d) / d) ** 3, sec(cs), gain=0.05, verb=0.4)
# Ducking hole right before the impact is created by the drone automation.

ix = sec(imp)
place(kick(), ix, gain=0.55)
drop, _ = chirp(85, 28, 2.4, curve=0.45)
place(att(drop * expdec(2.4, 0.8), 0.002), ix, gain=0.5, verb=0.35)
burst = fft_filter(rng.standard_normal(int(1.2 * SR)), lo=200, hi=6000) * expdec(1.2, 0.2)
place(np.vstack([burst, np.roll(burst, 300)]), ix, gain=0.09, verb=0.8)
place(fm_bell(note("A4"), 2.4, ratio=1.41, index=3, tau=0.9), ix, gain=0.06, verb=0.9)
# resolving chord (A major lift) that rings to the end
res = np.zeros(int((DUR - ix) * SR))
xr = np.arange(len(res)) / SR
for n_ in ("A2", "E3", "A3", "C#4", "E4"):
    res += np.sin(2 * np.pi * note(n_) * xr) + 0.3 * np.sin(4 * np.pi * note(n_) * xr)
res *= np.minimum(1, xr / 0.15) * np.interp(xr, [0, 0.3, len(res) / SR - 1.0, len(res) / SR], [0, 1, 0.6, 0])
place(res, ix, gain=0.035, verb=0.6)

# glint sparkle
g0 = sec(EV["glint"])
for j, n_ in enumerate(("E6", "A6", "C#7", "E7")):
    place(fm_bell(note(n_), 1.5, ratio=2.0, index=0.8, tau=0.35), g0 + j * 0.07, gain=0.022, pan=-0.6 + j * 0.4, verb=0.9)

# --------------------------------------------------------------------------- #
# Reverb (FFT convolution with a decorrelated stereo noise tail)
# --------------------------------------------------------------------------- #
ir_len = int(2.6 * SR)
xi = np.arange(ir_len) / SR
ir = np.vstack([rng.standard_normal(ir_len), rng.standard_normal(ir_len)]) * np.exp(-xi / 0.55)
ir = fft_filter(ir, lo=180, hi=6500)
ir[:, : int(0.012 * SR)] = 0  # pre-delay
ir /= np.sqrt((ir**2).sum(axis=1, keepdims=True))
L = N + ir_len
nfft = 1 << (L - 1).bit_length()
wet = np.fft.irfft(np.fft.rfft(verb_send, nfft) * np.fft.rfft(ir, nfft), nfft)[:, :N]
mix = dry + wet * 0.55

# --------------------------------------------------------------------------- #
# Master: DC/rumble high-pass, gentle glue, soft limiter, fades, normalise
# --------------------------------------------------------------------------- #
mix = fft_filter(mix, lo=28, hi=16000, order=2)
mix = np.tanh(mix * 1.3) / 1.3  # soft saturation, no hard clipping
fade_in = np.minimum(1, t / 0.02)
fade_out = np.clip((DUR - t) / 0.35, 0, 1)
mix *= fade_in * fade_out
peak = np.abs(mix).max()
mix *= 10 ** (-1.5 / 20) / peak  # peak at -1.5 dBFS

# 24-bit PCM WAV
pcm = np.clip(mix.T, -1, 1)
pcm = (pcm * (2**23 - 1)).astype(np.int32)
b = pcm.astype("<i4").tobytes()
raw = np.frombuffer(b, dtype=np.uint8).reshape(-1, 4)[:, :3]
OUT.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(OUT), "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(3)
    wf.setframerate(SR)
    wf.writeframes(raw.tobytes())

rms = np.sqrt((mix**2).mean())
print(f"Wrote {OUT.relative_to(ROOT).as_posix()}  ({N} samples, {N / SR:.3f} s)  peak -1.5 dBFS, RMS {20 * np.log10(rms):.1f} dBFS")
