import os
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

FPS = 30
DURATION = 68.0
TOTAL_FRAMES = int(FPS * DURATION)  # 2040 frames

BASE_DIR = Path(__file__).resolve().parent
PROJ_DIR = BASE_DIR.parent
HTML_PATH = BASE_DIR / "teacher_motion_scene.html"
AUDIO_PATH = BASE_DIR / "teacher_audio_68s_narrated_male.wav"
FFMPEG_BIN = PROJ_DIR / "node_modules" / "ffmpeg-static" / "ffmpeg.exe"
OUT_VIDEO_LOCAL = BASE_DIR / "teacher_curriculum_motion_2022_narrated_male_v2.mp4"
OUT_VIDEO_PUBLIC = PROJ_DIR / "public" / "videos" / "teacher-curriculum-motion-2022-narrated-male.mp4"
POSTER_PUBLIC = PROJ_DIR / "public" / "videos" / "teacher-curriculum-poster.jpg"
FFMPEG_LOG = BASE_DIR / "ffmpeg_render.log"


def main():
    if not FFMPEG_BIN.exists():
        raise FileNotFoundError(f"ffmpeg not found at {FFMPEG_BIN}")
    if not AUDIO_PATH.exists():
        raise FileNotFoundError(f"audio WAV not found at {AUDIO_PATH}")

    OUT_VIDEO_PUBLIC.parent.mkdir(parents=True, exist_ok=True)

    ffmpeg_cmd = [
        str(FFMPEG_BIN),
        "-y",
        "-f", "image2pipe",
        "-vcodec", "mjpeg",
        "-framerate", str(FPS),
        "-i", "-",
        "-i", str(AUDIO_PATH),
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "48000",
        "-movflags", "+faststart",
        "-shortest",
        str(OUT_VIDEO_LOCAL),
    ]

    t0 = time.time()
    print(f"Starting fast MJPEG->H264 render: {TOTAL_FRAMES} frames @ {FPS}fps (1920x1080)", flush=True)

    log_fh = open(FFMPEG_LOG, "wb")
    ff = subprocess.Popen(
        ffmpeg_cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=log_fh,
    )

    with sync_playwright() as p:
        chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
        launch_kwargs = {
            "headless": True,
            "args": ["--disable-gpu-vsync", "--disable-dev-shm-usage"],
        }
        if os.path.exists(chrome_path):
            launch_kwargs["executable_path"] = chrome_path

        browser = p.chromium.launch(**launch_kwargs)
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page.goto(HTML_PATH.as_uri(), wait_until="networkidle")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(400)

        qa_dir = BASE_DIR / "qa_frames"
        qa_dir.mkdir(exist_ok=True)
        qa_times = {
            int(2.2 * FPS): "s1_intro.jpg",
            int(9.6 * FPS): "s2_decrease.jpg",
            int(23.2 * FPS): "s3_race.jpg",
            int(34.5 * FPS): "s4_spotlight.jpg",
            int(45.0 * FPS): "s5_privileges.jpg",
            int(52.8 * FPS): "s6_gauges.jpg",
            int(61.4 * FPS): "s7_workflow.jpg",
            int(65.5 * FPS): "s8_outro.jpg",
        }

        for frame_idx in range(TOTAL_FRAMES):
            t_sec = frame_idx / FPS
            page.evaluate(f"window.renderAt({t_sec:.4f})")
            jpg_bytes = page.screenshot(type="jpeg", quality=93)
            ff.stdin.write(jpg_bytes)

            if frame_idx in qa_times:
                (qa_dir / qa_times[frame_idx]).write_bytes(jpg_bytes)
            if frame_idx == int(23.2 * FPS):
                POSTER_PUBLIC.write_bytes(jpg_bytes)

            if (frame_idx + 1) % 200 == 0 or frame_idx == TOTAL_FRAMES - 1:
                elapsed = time.time() - t0
                pct = (frame_idx + 1) / TOTAL_FRAMES * 100
                fps_eff = (frame_idx + 1) / max(elapsed, 0.1)
                print(
                    f"Progress: {frame_idx + 1}/{TOTAL_FRAMES} ({pct:.1f}%) | {fps_eff:.1f} fps | Elapsed: {elapsed:.1f}s",
                    flush=True,
                )

        browser.close()

    ff.stdin.close()
    ret = ff.wait()
    log_fh.close()
    if ret != 0:
        print("FFMPEG ERROR! Check log:", FFMPEG_LOG, file=sys.stderr)
        print(FFMPEG_LOG.read_text(encoding="utf-8", errors="ignore")[-1500:], file=sys.stderr)
        sys.exit(ret)

    OUT_VIDEO_PUBLIC.write_bytes(OUT_VIDEO_LOCAL.read_bytes())
    size_mb = OUT_VIDEO_PUBLIC.stat().st_size / (1024 * 1024)
    print(f"SUCCESS! Rendered {OUT_VIDEO_PUBLIC} ({size_mb:.2f} MB) in {time.time() - t0:.1f}s", flush=True)


if __name__ == "__main__":
    main()
