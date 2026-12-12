"""
净音 AI (CleanVoice AI) — 可选 Python FastAPI + DeepFilterNet 音频降噪微服务
用于独立部署神经网络语音增强服务，并通过环境变量 AI_DENOISE_SERVICE_URL 接入主服务。
"""

import io
import os
import tempfile
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response

app = FastAPI(title="CleanVoice AI Denoise Service", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "model": "DeepFilterNet3"}


@app.post("/api/v1/denoise")
async def denoise_audio(audio: UploadFile = File(...)):
    try:
        from df.enhance import enhance, init_df, load_audio, save_audio
    except ImportError as exc:
        raise HTTPException(
            status_code=501,
            detail="DeepFilterNet (deepfilternet) is not installed in this Python environment.",
        ) from exc

    raw_bytes = await audio.read()
    if len(raw_bytes) < 44:
        raise HTTPException(status_code=400, detail="Invalid WAV payload.")

    with tempfile.TemporaryDirectory() as tmpdir:
        in_path = os.path.join(tmpdir, "raw.wav")
        out_path = os.path.join(tmpdir, "clean.wav")
        with open(in_path, "wb") as f:
            f.write(raw_bytes)

        model, df_state, _ = init_df()
        loaded_audio, _ = load_audio(in_path, sr=df_state.sr())
        enhanced = enhance(model, df_state, loaded_audio)
        save_audio(out_path, enhanced, df_state.sr())

        with open(out_path, "rb") as f:
            out_bytes = f.read()

    return Response(content=out_bytes, media_type="audio/wav")
