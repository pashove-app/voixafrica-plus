"""Service TTS bambara auto-hébergé, gratuit et sans limite de caractères.

Modèle par défaut : facebook/mms-tts-bam (VITS, 16 kHz) — licence CC BY-NC 4.0.
Alternative : ynnov/ekodi-bambara-tts (VITS, 36 M) — également CC BY-NC 4.0.
Pour un usage commercial, voir tts-service/README.md (Panga-Azazia Apache 2.0
ou entraînement sur le corpus WAXAL CC BY-SA 4.0).
"""

import io
import os
import re

import numpy as np
import soundfile as sf
import torch
from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from transformers import AutoTokenizer, VitsModel

MODEL_ID = os.getenv("BAMBARA_TTS_MODEL", "facebook/mms-tts-bam")
MAX_CHARS = int(os.getenv("BAMBARA_TTS_MAX_CHARS", "280"))
SILENCE_SECONDS = 0.08

app = FastAPI(title="VoixAfrica+ Bambara TTS", version="1.0.0")

model = None
tokenizer = None
device = "cpu"
sample_rate = 16000


def load_model() -> None:
    global model, tokenizer, device, sample_rate

    device = "cuda" if torch.cuda.is_available() else "cpu"
    torch.set_num_threads(int(os.getenv("TORCH_THREADS", "4")))

    print(f"[bambara-tts] chargement de {MODEL_ID} sur {device}…", flush=True)
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    model = VitsModel.from_pretrained(MODEL_ID).to(device)
    model.eval()
    sample_rate = int(model.config.sampling_rate)
    print(f"[bambara-tts] prêt — {sample_rate} Hz", flush=True)


@app.on_event("startup")
def startup() -> None:
    load_model()


def normalize_text(text: str) -> str:
    text = re.sub(r"https?://\S+", " ", text)
    text = re.sub(r"[*_#>`|]", " ", text)
    text = text.replace("’", "'").replace("‘", "'")
    # Le vocabulaire du modèle est limité : on ramène les accents français
    # vers les lettres bambara les plus proches, sans toucher à ɛ, ɔ, ŋ, ɲ.
    replacements = {
        "é": "e",
        "è": "e",
        "ê": "e",
        "ë": "e",
        "à": "a",
        "â": "a",
        "ù": "u",
        "û": "u",
        "ô": "o",
        "ö": "o",
        "ç": "s",
        "ï": "i",
        "î": "i",
    }
    for source, target in replacements.items():
        text = text.replace(source, target)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def split_text(text: str) -> list[str]:
    if len(text) <= MAX_CHARS:
        return [text] if text else []

    sentences = re.split(r"(?<=[.!?;:])\s+", text)
    chunks: list[str] = []
    current = ""

    for sentence in sentences:
        if len((current + " " + sentence).strip()) <= MAX_CHARS:
            current = (current + " " + sentence).strip()
            continue

        if current:
            chunks.append(current)

        if len(sentence) <= MAX_CHARS:
            current = sentence
            continue

        rest = sentence
        while len(rest) > MAX_CHARS:
            cut = rest.rfind(", ", 0, MAX_CHARS)
            if cut < 80:
                cut = rest.rfind(" ", 0, MAX_CHARS)
            if cut < 80:
                cut = MAX_CHARS - 1
            chunks.append(rest[: cut + 1].strip())
            rest = rest[cut + 1 :].strip()
        current = rest

    if current:
        chunks.append(current)

    return [chunk for chunk in chunks if chunk]


def synthesize(text: str) -> tuple[bytes, int]:
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Modèle non chargé.")

    chunks = split_text(normalize_text(text))
    if not chunks:
        raise HTTPException(status_code=400, detail="Texte vide.")

    segments: list[np.ndarray] = []
    for chunk in chunks:
        inputs = tokenizer(chunk, return_tensors="pt").to(device)
        with torch.no_grad():
            waveform = model(**inputs).waveform

        audio = waveform.squeeze().detach().cpu().numpy().astype(np.float32)
        segments.append(audio)

    silence = np.zeros(int(sample_rate * SILENCE_SECONDS), dtype=np.float32)
    combined = []
    for index, segment in enumerate(segments):
        if index > 0:
            combined.append(silence)
        combined.append(segment)

    full = np.concatenate(combined) if combined else np.zeros(0, dtype=np.float32)
    buffer = io.BytesIO()
    sf.write(buffer, full, sample_rate, format="WAV", subtype="PCM_16")
    return buffer.getvalue(), sample_rate


class SynthRequest(BaseModel):
    text: str


@app.get("/health")
def health() -> dict:
    return {
        "ok": model is not None,
        "model": MODEL_ID,
        "device": device,
        "sample_rate": sample_rate,
        "max_chars": MAX_CHARS,
    }


@app.post("/synthesize")
def synthesize_endpoint(payload: SynthRequest) -> Response:
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Texte vide.")
    if len(text) > 6000:
        raise HTTPException(status_code=413, detail="Texte trop long (6000 caractères max).")

    audio, rate = synthesize(text)
    return Response(
        content=audio,
        media_type="audio/wav",
        headers={
            "X-Sample-Rate": str(rate),
            "Cache-Control": "no-store",
        },
    )
