"""
净音 AI (CleanVoice AI) — 可选 Python FastAPI + DeepFilterNet 音频降噪微服务
用于独立部署神经网络语音增强服务，并通过环境变量 AI_DENOISE_SERVICE_URL 接入主服务。
"""

import hmac
import os
import tempfile
import threading
from typing import Optional
from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.responses import Response

MAX_AUDIO_BYTES = 200 * 1024 * 1024  # 200 MB
READ_CHUNK_BYTES = 1024 * 1024

app = FastAPI(title="CleanVoice AI Denoise Service", version="1.0.0")

_df_lock = threading.Lock()
_df_bundle = None


def _verify_service_token(x_service_token: Optional[str]) -> None:
    expected = os.environ.get("INTERNAL_AUTH_TOKEN", "").strip()
    if not expected:
        return
    if not x_service_token or not hmac.compare_digest(x_service_token, expected):
        raise HTTPException(status_code=401, detail="Unauthorized.")


def _get_df_model():
    global _df_bundle
    if _df_bundle is not None:
        return _df_bundle
    with _df_lock:
        if _df_bundle is None:
            from df.enhance import init_df

            model, df_state, _ = init_df()
            _df_bundle = (model, df_state)
    return _df_bundle


@app.get("/health")
def health():
    return {"status": "ok", "model": "DeepFilterNet3"}


@app.post("/api/v1/denoise")
async def denoise_audio(
    audio: UploadFile = File(...),
    x_service_token: Optional[str] = Header(default=None),
):
    _verify_service_token(x_service_token)

    try:
        from df.enhance import enhance, load_audio, save_audio
    except ImportError as exc:
        raise HTTPException(
            status_code=501,
            detail="DeepFilterNet (deepfilternet) is not installed in this Python environment.",
        ) from exc

    chunks = []
    total_bytes = 0
    while True:
        chunk = await audio.read(READ_CHUNK_BYTES)
        if not chunk:
            break
        total_bytes += len(chunk)
        if total_bytes > MAX_AUDIO_BYTES:
            raise HTTPException(status_code=413, detail="WAV payload exceeds maximum allowed size.")
        chunks.append(chunk)

    raw_bytes = b"".join(chunks)
    if (
        len(raw_bytes) < 44
        or raw_bytes[:4] != b"RIFF"
        or raw_bytes[8:12] != b"WAVE"
    ):
        raise HTTPException(status_code=400, detail="Invalid WAV payload.")

    try:
        model, df_state = _get_df_model()
        with tempfile.TemporaryDirectory() as tmpdir:
            in_path = os.path.join(tmpdir, "raw.wav")
            out_path = os.path.join(tmpdir, "clean.wav")
            with open(in_path, "wb") as f:
                f.write(raw_bytes)

            loaded_audio, _ = load_audio(in_path, sr=df_state.sr())
            enhanced = enhance(model, df_state, loaded_audio)
            save_audio(out_path, enhanced, df_state.sr())

            with open(out_path, "rb") as f:
                out_bytes = f.read()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Audio denoising failed.") from exc

    return Response(content=out_bytes, media_type="audio/wav")
