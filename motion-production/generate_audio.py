import math
import os
import wave
import numpy as np

SR = 48000
DURATION = 68.0
N_SAMPLES = int(SR * DURATION)


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def add_stereo(buf, start_sec, sig_l, sig_r=None):
    if sig_r is None:
        sig_r = sig_l
    i0 = int(start_sec * SR)
    if i0 >= N_SAMPLES:
        return
    length = min(len(sig_l), N_SAMPLES - i0)
    if length <= 0:
        return
    buf[0, i0:i0 + length] += sig_l[:length]
    buf[1, i0:i0 + length] += sig_r[:length]


def rhodes_note(midi, dur=1.4, vel=1.0):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = midi_to_hz(midi)
    # Warm electric piano: pure fundamental + soft 2nd/3rd + quick bell tine
    env_body = (1.0 - np.exp(-t / 0.006)) * np.exp(-t / (dur * 0.48))
    env_tine = (1.0 - np.exp(-t / 0.002)) * np.exp(-t / 0.09)
    sig = (
        0.72 * np.sin(2 * np.pi * f * t) * env_body
        + 0.18 * np.sin(2 * np.pi * 2 * f * t) * env_body * np.exp(-t / 0.45)
        + 0.07 * np.sin(2 * np.pi * 3 * f * t) * env_tine
        + 0.05 * np.sin(2 * np.pi * 7.0 * f * t) * env_tine * 0.5
    )
    # Subtle tremolo
    trem = 1.0 + 0.035 * np.sin(2 * np.pi * 3.8 * t)
    return sig * trem * vel


def pad_chord(midis, dur=2.6, vel=0.14):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    env = np.minimum(1.0, t / 0.45) * np.minimum(1.0, (dur - t) / 0.55)
    env = np.power(np.clip(env, 0, 1), 1.3)
    l = np.zeros(n)
    r = np.zeros(n)
    for idx, m in enumerate(midis):
        f = midi_to_hz(m)
        det = 0.0018 * (idx - len(midis) / 2)
        wl = np.sin(2 * np.pi * f * (1.0 + det) * t) + 0.14 * np.sin(2 * np.pi * 2 * f * t)
        wr = np.sin(2 * np.pi * f * (1.0 - det) * t) + 0.14 * np.sin(2 * np.pi * 2 * f * t)
        l += wl
        r += wr
    norm = max(len(midis), 1)
    return (l / norm) * env * vel, (r / norm) * env * vel


def sub_bass(midi, dur=2.4, vel=0.22):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = midi_to_hz(midi)
    env = (1.0 - np.exp(-t / 0.06)) * np.exp(-t / 1.9) * np.minimum(1.0, (dur - t) / 0.15)
    sig = np.sin(2 * np.pi * f * t) + 0.15 * np.sin(2 * np.pi * 2 * f * t)
    return sig * env * vel


def soft_kick(vel=0.20):
    dur = 0.22
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 48.0 + 75.0 * np.exp(-t / 0.028)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.003)) * np.exp(-t / 0.065)
    return np.sin(phase) * env * vel


def soft_shaker(vel=0.028, rng=None):
    dur = 0.055
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.normal(0, 1, n)
    # High-pass feel via first difference
    hp = np.diff(noise, prepend=0)
    env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / 0.018)
    return hp * env * vel


# ---- Precision UI & Motion SFX ----
def sfx_whoosh(vel=0.24, rng=None):
    dur = 0.32
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.normal(0, 1, n)
    # Smooth resonant bandpass sweep via modulated low-passed noise + airy sine glide
    kernel = np.hanning(45)
    kernel /= kernel.sum()
    smooth = np.convolve(noise, kernel, mode='same')
    env = np.sin(np.pi * t / dur) ** 1.6
    glide_f = 240.0 + 520.0 * (t / dur)
    glide = np.sin(2 * np.pi * np.cumsum(glide_f) / SR) * 0.22
    sig_l = (smooth * 0.85 + glide) * env * vel
    sig_r = (np.roll(smooth, 12) * 0.85 + glide) * env * vel
    return sig_l, sig_r


def sfx_pop(pitch_mult=1.0, vel=0.34):
    dur = 0.13
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f0 = 580.0 * pitch_mult
    freq = f0 * (1.0 + 0.45 * np.exp(-t / 0.012))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.002)) * np.exp(-t / 0.032)
    sig = (np.sin(phase) + 0.25 * np.sin(2.0 * phase)) * env * vel
    return sig, sig


def sfx_down_chime(vel=0.40):
    # Intuitive descending marimba 2-step (E5 -> C5) + soft sub drop
    dur = 0.55
    n = int(SR * dur)
    l = np.zeros(n)
    r = np.zeros(n)
    notes = [(0.0, 76, 0.35, -0.15), (0.11, 72, 0.42, 0.15)]
    for st, midi, nd, pan in notes:
        i0 = int(st * SR)
        m_sig = rhodes_note(midi, dur=nd, vel=vel)
        ln = min(len(m_sig), n - i0)
        l[i0:i0 + ln] += m_sig[:ln] * (1.0 - max(0, pan))
        r[i0:i0 + ln] += m_sig[:ln] * (1.0 + min(0, pan))
    # Subtle downward pitch glide
    t = np.linspace(0, 0.26, int(SR * 0.26), endpoint=False)
    f = 220.0 * (0.55 ** (t / 0.26))
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09) * (vel * 0.35)
    l[:len(sub)] += sub
    r[:len(sub)] += sub
    return l, r


def sfx_up_chime(vel=0.42):
    # Bright ascending major-9 glass chime (C5 -> E5 -> G5 -> D6)
    dur = 0.95
    n = int(SR * dur)
    l = np.zeros(n)
    r = np.zeros(n)
    notes = [(0.00, 72, 0.55, -0.25), (0.075, 76, 0.60, -0.08), (0.15, 79, 0.65, 0.10), (0.225, 86, 0.70, 0.25)]
    for st, midi, nd, pan in notes:
        i0 = int(st * SR)
        sig = rhodes_note(midi, dur=nd, vel=vel * 0.88)
        ln = min(len(sig), n - i0)
        l[i0:i0 + ln] += sig[:ln] * (1.0 - max(0, pan))
        r[i0:i0 + ln] += sig[:ln] * (1.0 + min(0, pan))
    return l, r


def sfx_emphasis_bell(vel=0.44):
    # Crystalline spotlight double-bell (G5 + D6 harmonic shimmer)
    dur = 0.95
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f1 = midi_to_hz(79)  # G5
    f2 = midi_to_hz(86)  # D6
    env1 = (1.0 - np.exp(-t / 0.003)) * np.exp(-t / 0.32)
    t2 = np.maximum(0, t - 0.09)
    env2 = (t >= 0.09) * (1.0 - np.exp(-t2 / 0.003)) * np.exp(-t2 / 0.38)
    s1 = (np.sin(2 * np.pi * f1 * t) + 0.3 * np.sin(2 * np.pi * 2 * f1 * t)) * env1
    s2 = (np.sin(2 * np.pi * f2 * t2) + 0.22 * np.sin(2 * np.pi * 2 * f2 * t2)) * env2
    l = (s1 * 0.72 + s2 * 0.85) * vel * 0.68
    r = (s1 * 0.85 + s2 * 0.72) * vel * 0.68
    return l, r


def sfx_unlock_chord(vel=0.42):
    # Lush shimmering Cmaj9 harp bloom
    dur = 1.45
    n = int(SR * dur)
    l = np.zeros(n)
    r = np.zeros(n)
    notes = [
        (0.00, 60, 1.30, -0.30),
        (0.05, 67, 1.25, -0.15),
        (0.10, 71, 1.20, 0.00),
        (0.15, 74, 1.15, 0.15),
        (0.20, 76, 1.10, 0.25),
        (0.26, 84, 1.05, 0.30),
    ]
    for st, midi, nd, pan in notes:
        i0 = int(st * SR)
        sig = rhodes_note(midi, dur=nd, vel=vel * 0.62)
        ln = min(len(sig), n - i0)
        l[i0:i0 + ln] += sig[:ln] * (1.0 - max(0, pan))
        r[i0:i0 + ln] += sig[:ln] * (1.0 + min(0, pan))
    return l, r


def apply_subtle_reverb(stereo, wet=0.22):
    out = stereo.copy()
    taps = [
        (int(0.037 * SR), 0.34, 0.20),
        (int(0.071 * SR), 0.22, 0.32),
        (int(0.113 * SR), 0.26, 0.16),
        (int(0.173 * SR), 0.14, 0.22),
        (int(0.241 * SR), 0.11, 0.09),
    ]
    rev = np.zeros_like(stereo)
    for delay, g_l, g_r in taps:
        rev[0, delay:] += stereo[0, :-delay] * g_l + stereo[1, :-delay] * (g_r * 0.4)
        rev[1, delay:] += stereo[1, :-delay] * g_r + stereo[0, :-delay] * (g_l * 0.4)
    # Gentle low-pass on reverb tail for silkiness
    k = np.array([0.2, 0.6, 0.2])
    rev[0] = np.convolve(rev[0], k, mode='same')
    rev[1] = np.convolve(rev[1], k, mode='same')
    return out * (1.0 - wet * 0.45) + rev * wet


def build_audio():
    rng = np.random.default_rng(202233)
    bgm = np.zeros((2, N_SAMPLES), dtype=np.float64)
    sfx = np.zeros((2, N_SAMPLES), dtype=np.float64)

    beat = 60.0 / 96.0  # 0.625s
    bar = beat * 4.0    # 2.5s

    # Warm Cmaj9 -> Am9 -> Fmaj9 -> G6/9 chord progression
    chords = [
        {"bass": 48, "pad": [60, 67, 71, 74], "arp": [64, 67, 71, 74, 76, 74, 71, 67]},  # Cmaj9
        {"bass": 45, "pad": [57, 64, 67, 71], "arp": [60, 64, 67, 71, 72, 71, 67, 64]},  # Am9
        {"bass": 41, "pad": [53, 60, 64, 67], "arp": [57, 60, 64, 67, 69, 67, 64, 60]},  # Fmaj9
        {"bass": 43, "pad": [55, 62, 64, 69], "arp": [59, 62, 64, 69, 71, 69, 64, 62]},  # G6/9
    ]

    n_bars = int(math.ceil(DURATION / bar))
    for b in range(n_bars):
        t_bar = b * bar
        if t_bar >= DURATION - 1.5:
            break
        ch = chords[b % len(chords)]

        # 1. Warm felt pad
        pl, pr = pad_chord(ch["pad"], dur=bar + 0.35, vel=0.15)
        add_stereo(bgm, t_bar, pl, pr)

        # 2. Sub bass (starts bar 1, fades for outro)
        if t_bar < 63.0:
            sb = sub_bass(ch["bass"], dur=bar, vel=0.17)
            add_stereo(bgm, t_bar, sb, sb)

        # 3. Clean Rhodes arpeggio (gentle melodic pulse)
        arp_steps = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]
        for idx, step in enumerate(arp_steps):
            t_note = t_bar + step * beat
            if t_note >= 64.5:
                break
            # Leave calm breathing space on some beats
            if b == 0 and idx % 2 == 1:
                continue
            vel = 0.14 if idx % 2 == 0 else 0.095
            if t_note > 62.5:
                vel *= 0.65
            note = rhodes_note(ch["arp"][idx], dur=1.25, vel=vel)
            pan = -0.18 if idx % 2 == 0 else 0.18
            add_stereo(bgm, t_note, note * (1.0 - max(0, pan)), note * (1.0 + min(0, pan)))

        # 4. Minimal crisp groove (Scenes 2~7 only: 6.5s ~ 62.5s)
        for beat_idx in range(4):
            t_b = t_bar + beat_idx * beat
            if 6.5 <= t_b <= 62.2:
                if beat_idx in (0, 2):
                    k = soft_kick(vel=0.16)
                    add_stereo(bgm, t_b, k, k)
                # Off-beat silky shaker
                t_off = t_b + 0.5 * beat
                if t_off <= 62.2:
                    sh = soft_shaker(vel=0.022, rng=rng)
                    add_stereo(bgm, t_off, sh * 0.85, sh * 1.15)

    # Final warm tonic resolve chord at 63.5s
    rl, rr = pad_chord([60, 64, 67, 71, 74], dur=4.3, vel=0.16)
    add_stereo(bgm, 63.5, rl, rr)

    # ---- Timed Precision SFX Cues (Matching Teacher Video Storyboard) ----
    # Scene transitions (whoosh)
    for t_w in [6.4, 16.4, 27.4, 37.9, 47.9, 56.4, 62.9]:
        wl, wr = sfx_whoosh(vel=0.22, rng=rng)
        add_stereo(sfx, t_w, wl, wr)

    # Scene 1: Opening shimmer & pill pop
    ul, ur = sfx_unlock_chord(vel=0.26)
    add_stereo(sfx, 0.35, ul, ur)
    pl, pr = sfx_pop(1.0, vel=0.26)
    add_stereo(sfx, 1.35, pl, pr)

    # Scene 2: Intuitive DECREASE chimes (204->192, 17->16, 4->3)
    for t_d in [8.2, 11.4, 13.8]:
        dl, dr = sfx_down_chime(vel=0.38)
        add_stereo(sfx, t_d, dl, dr)

    # Scene 3: General vs Meister (보통 84->64 DOWN, 전문 0->80+ UP rocket!)
    dl, dr = sfx_down_chime(vel=0.40)
    add_stereo(sfx, 19.0, dl, dr)
    ul, ur = sfx_up_chime(vel=0.44)
    add_stereo(sfx, 22.0, ul, ur)
    pl, pr = sfx_pop(1.25, vel=0.28)
    add_stereo(sfx, 25.0, pl, pr)

    # Scene 4: 192 Credit Stack complete (UP) + 6 buckets + 한국사 감축불가 SPOTLIGHT (Emphasis Bell!)
    ul, ur = sfx_up_chime(vel=0.42)
    add_stereo(sfx, 29.0, ul, ur)
    for i, t_p in enumerate([31.2, 31.6, 32.0, 32.4, 32.8]):
        pl, pr = sfx_pop(0.92 + i * 0.08, vel=0.24)
        add_stereo(sfx, t_p, pl, pr)
    el, er = sfx_emphasis_bell(vel=0.46)
    add_stereo(sfx, 33.6, el, er)

    # Scene 5: 6 Statutory Privileges staggered pops (ascending crisp scale)
    for i in range(6):
        pl, pr = sfx_pop(0.90 + i * 0.10, vel=0.30)
        add_stereo(sfx, 39.2 + i * 0.95, pl, pr)

    # Scene 6: Dual Gauge Sweep -> Unlock Pass Chord + Minimum Achievement Emphasis Bell
    ul, ur = sfx_unlock_chord(vel=0.44)
    add_stereo(sfx, 51.6, ul, ur)
    el, er = sfx_emphasis_bell(vel=0.36)
    add_stereo(sfx, 53.7, el, er)

    # Scene 7: 4-Step Teacher Workflow Checkmarks
    for i in range(4):
        pl, pr = sfx_pop(1.0 + i * 0.12, vel=0.34)
        add_stereo(sfx, 57.6 + i * 0.95, pl, pr)

    # Scene 8: Outro warm bloom
    ul, ur = sfx_unlock_chord(vel=0.34)
    add_stereo(sfx, 64.0, ul, ur)

    # Apply subtle stereo reverb to both buses
    bgm = apply_subtle_reverb(bgm, wet=0.26)
    sfx = apply_subtle_reverb(sfx, wet=0.18)

    # Gentle sidechain ducking on BGM whenever SFX is active
    sfx_env = np.sqrt(np.mean(sfx ** 2, axis=0))
    win = np.hanning(int(SR * 0.12))
    win /= win.sum()
    sfx_smooth = np.convolve(sfx_env, win, mode='same')
    duck = 1.0 - np.clip(sfx_smooth * 1.4, 0.0, 0.25)
    mix = bgm * duck + sfx

    # Smooth Fade-in (0.8s) & Fade-out (2.2s)
    fi = int(0.8 * SR)
    fo = int(2.2 * SR)
    mix[:, :fi] *= np.linspace(0.0, 1.0, fi)
    mix[:, -fo:] *= np.linspace(1.0, 0.0, fo)

    # Soft-knee tanh mastering limiter + normalize to -1.2 dBFS (~0.87)
    peak = np.max(np.abs(mix)) + 1e-9
    mix = mix / peak * 0.95
    mix = np.tanh(mix * 1.05) / np.tanh(1.05) * 0.87

    # Export 16-bit Stereo WAV
    out_dir = os.path.dirname(os.path.abspath(__file__))
    out_wav = os.path.join(out_dir, "teacher_audio_68s.wav")
    interleaved = np.empty((N_SAMPLES * 2,), dtype=np.int16)
    interleaved[0::2] = np.clip(mix[0] * 32767.0, -32768, 32767).astype(np.int16)
    interleaved[1::2] = np.clip(mix[1] * 32767.0, -32768, 32767).astype(np.int16)

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())

    rms_db = 20 * math.log10(float(np.sqrt(np.mean(mix ** 2))) + 1e-9)
    peak_db = 20 * math.log10(float(np.max(np.abs(mix))) + 1e-9)
    print(f"Generated {out_wav} | {DURATION:.1f}s | RMS: {rms_db:.1f} dBFS | Peak: {peak_db:.1f} dBFS")


if __name__ == "__main__":
    build_audio()
