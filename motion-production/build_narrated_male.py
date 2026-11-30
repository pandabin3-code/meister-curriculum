import asyncio
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import edge_tts

SR = 48000
DURATION = 68.0
N_SAMPLES = int(SR * DURATION)

BASE_DIR = Path(__file__).resolve().parent
PROJ_DIR = BASE_DIR.parent
FFMPEG_BIN = PROJ_DIR / "node_modules" / "ffmpeg-static" / "ffmpeg.exe"
SRC_VIDEO = PROJ_DIR / "public" / "videos" / "teacher-curriculum-motion-2022.mp4"
BGM_SFX_WAV = BASE_DIR / "teacher_audio_68s.wav"
VOICE_DIR = BASE_DIR / "narration_clips_male_v2"
OUT_WAV = BASE_DIR / "teacher_audio_68s_narrated_male.wav"
OUT_MP4_LOCAL = BASE_DIR / "teacher_curriculum_motion_2022_narrated_male.mp4"
OUT_MP4_PUBLIC = PROJ_DIR / "public" / "videos" / "teacher-curriculum-motion-2022-narrated-male.mp4"

VOICE = "ko-KR-HyunsuMultilingualNeural"

# Concise, punchy keynote narration sized cleanly for natural speaking speed inside each scene!
SCRIPT = [
    (
        "s1", 0.55, 5.6, "+10%",
        "2022 개정 교육과정 총론, 마이스터고 핵심을 68초 만에 정리합니다.",
    ),
    (
        "s2", 6.80, 9.3, "+10%",
        "단위제가 학점제로 바뀝니다. 204단위는 192학점으로, 17회는 16회 학기 완결로, 창체는 3영역 18학점으로 줄어듭니다.",
    ),
    (
        "s3", 16.85, 10.2, "+10%",
        "일반고와 다른 핵심입니다. 마이스터고는 보통교과를 64학점으로 20학점 줄이고, 전문교과는 80학점 이상으로 확대하며 초과 이수도 허용합니다.",
    ),
    (
        "s4", 27.85, 9.7, "+10%",
        "보통 64, 전문 80 이상, 자율 30, 창체 18로 192학점을 채웁니다. 단, 한국사 6학점은 감축 불가이며 과학탐구실험은 제외됩니다.",
    ),
    (
        "s5", 38.45, 9.2, "+12%",
        "마이스터고 6대 법정 자율권입니다. 산업수요 연계, 전문교과 초과 이수, 과목 교체, NCS 신설, 세부와 부전공, 산학 공동 현장실습을 활용하세요.",
    ),
    (
        "s6", 48.35, 7.8, "+10%",
        "학점 취득 기준은 출석 3분의 2, 성취율 40퍼센트입니다. 미도달 시 예방과 보충 보장지도로 책임 이수합니다.",
    ),
    (
        "s7", 56.85, 5.8, "+10%",
        "실무는 위원회 구성, 학점 검증, NCS 안전교육, 192학점 완성의 4단계입니다.",
    ),
    (
        "s8", 63.45, 3.8, "+5%",
        "마이스터 교육과정 랩에서 지금 설계해 보세요.",
    ),
]


async def synth_clips():
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    for sid, _st, _maxd, rate, text in SCRIPT:
        mp3_path = VOICE_DIR / f"{sid}.mp3"
        if mp3_path.exists() and mp3_path.stat().st_size > 8000:
            print(f"Reusing {sid}", flush=True)
            continue
        last_err = None
        for attempt in range(1, 5):
            try:
                comm = edge_tts.Communicate(text, voice=VOICE, rate=rate)
                await comm.save(str(mp3_path))
                print(f"Synthesized {sid}: {mp3_path.stat().st_size} bytes", flush=True)
                last_err = None
                break
            except Exception as e:
                last_err = e
                print(f"  Retry {attempt} for {sid}: {e}", flush=True)
                await asyncio.sleep(1.2 * attempt)
        if last_err is not None:
            raise last_err
        await asyncio.sleep(0.45)


def decode_to_mono_48k(mp3_path: Path, wav_path: Path, tempo: float = 1.0):
    af = "highpass=f=85,lowpass=f=13500"
    if abs(tempo - 1.0) > 0.005:
        af = f"atempo={tempo:.4f}," + af
    cmd = [
        str(FFMPEG_BIN), "-y",
        "-i", str(mp3_path),
        "-af", af,
        "-ac", "1",
        "-ar", str(SR),
        "-sample_fmt", "s16",
        str(wav_path),
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with wave.open(str(wav_path), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    nz = np.where(np.abs(samples) > 0.006)[0]
    if len(nz) > 0:
        i0 = max(0, nz[0] - int(0.02 * SR))
        i1 = min(len(samples), nz[-1] + int(0.04 * SR))
        samples = samples[i0:i1]
    return samples


def moving_average_fast(x: np.ndarray, win: int) -> np.ndarray:
    pad_l = win // 2
    pad_r = win - 1 - pad_l
    xp = np.pad(x, (pad_l, pad_r), mode="edge")
    cs = np.cumsum(np.insert(xp, 0, 0.0))
    return (cs[win:] - cs[:-win]) / float(win)


def read_stereo_wav(path: Path):
    with wave.open(str(path), "rb") as wf:
        assert wf.getnchannels() == 2 and wf.getframerate() == SR
        raw = wf.readframes(wf.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    return np.vstack([data[0::2], data[1::2]])


def main():
    asyncio.run(synth_clips())

    voice_track = np.zeros(N_SAMPLES, dtype=np.float64)
    voice_mask = np.zeros(N_SAMPLES, dtype=np.float64)

    for sid, start_sec, max_dur, _rate, _text in SCRIPT:
        mp3_path = VOICE_DIR / f"{sid}.mp3"
        wav_path = VOICE_DIR / f"{sid}.wav"
        samples = decode_to_mono_48k(mp3_path, wav_path, tempo=1.0)
        dur = len(samples) / SR
        if dur > max_dur:
            tempo = min(1.26, (dur / max_dur) * 1.02)
            samples = decode_to_mono_48k(mp3_path, wav_path, tempo=tempo)
            dur = len(samples) / SR
            print(f"  {sid}: gently fitted {tempo:.2f}x -> {dur:.2f}s (ends {start_sec+dur:.2f}s / limit {start_sec+max_dur:.2f}s)", flush=True)
        else:
            print(f"  {sid}: natural 1.00x -> {dur:.2f}s (ends {start_sec+dur:.2f}s / limit {start_sec+max_dur:.2f}s)", flush=True)

        rms = math.sqrt(float(np.mean(samples ** 2)) + 1e-9)
        samples = samples * (0.215 / rms)
        samples = np.tanh(samples * 1.08) / np.tanh(1.08) * 0.78

        i0 = int(start_sec * SR)
        ln = min(len(samples), N_SAMPLES - i0)
        if ln > 0:
            voice_track[i0:i0 + ln] += samples[:ln]
            voice_mask[i0:i0 + ln] = 1.0

    # Instant O(N) smooth broadcast ducking (double boxcar = smooth triangular/Gaussian-like envelope!)
    w = int(0.28 * SR)
    smooth_mask = moving_average_fast(moving_average_fast(voice_mask, w), w)
    smooth_mask = np.clip(smooth_mask * 1.25, 0.0, 1.0)

    bed = read_stereo_wav(BGM_SFX_WAV)
    if bed.shape[1] < N_SAMPLES:
        bed = np.pad(bed, ((0, 0), (0, N_SAMPLES - bed.shape[1])))
    else:
        bed = bed[:, :N_SAMPLES]

    # Duck BGM gently under male narration (-9.5 dB while speaking, swells up smoothly between scenes)
    duck_gain = 0.80 * (1.0 - smooth_mask * 0.60)
    bed_ducked = bed * duck_gain

    # Subtle studio warmth reverb on male voice (6% wet)
    v_rev_l = np.zeros(N_SAMPLES)
    v_rev_r = np.zeros(N_SAMPLES)
    for d_s, gl, gr in [(0.022, 0.24, 0.15), (0.048, 0.13, 0.21)]:
        d = int(d_s * SR)
        v_rev_l[d:] += voice_track[:-d] * gl
        v_rev_r[d:] += voice_track[:-d] * gr

    mix = np.zeros((2, N_SAMPLES), dtype=np.float64)
    mix[0] = bed_ducked[0] + voice_track * 0.96 + v_rev_l * 0.07
    mix[1] = bed_ducked[1] + voice_track * 0.96 + v_rev_r * 0.07

    peak = float(np.max(np.abs(mix))) + 1e-9
    mix = mix / peak * 0.94
    mix = np.tanh(mix * 1.04) / np.tanh(1.04) * 0.89

    interleaved = np.empty((N_SAMPLES * 2,), dtype=np.int16)
    interleaved[0::2] = np.clip(mix[0] * 32767.0, -32768, 32767).astype(np.int16)
    interleaved[1::2] = np.clip(mix[1] * 32767.0, -32768, 32767).astype(np.int16)

    with wave.open(str(OUT_WAV), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())

    rms_db = 20 * math.log10(float(np.sqrt(np.mean(mix ** 2))) + 1e-9)
    peak_db = 20 * math.log10(float(np.max(np.abs(mix))) + 1e-9)
    print(f"Mixed WAV: {OUT_WAV.name} | RMS: {rms_db:.1f} dBFS | Peak: {peak_db:.1f} dBFS", flush=True)

    mux_cmd = [
        str(FFMPEG_BIN), "-y",
        "-i", str(SRC_VIDEO),
        "-i", str(OUT_WAV),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "48000",
        "-movflags", "+faststart",
        "-shortest",
        str(OUT_MP4_LOCAL),
    ]
    subprocess.run(mux_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    OUT_MP4_PUBLIC.write_bytes(OUT_MP4_LOCAL.read_bytes())
    size_mb = OUT_MP4_PUBLIC.stat().st_size / (1024 * 1024)
    print(f"SUCCESS! Narrated MP4 ready: {OUT_MP4_PUBLIC} ({size_mb:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
