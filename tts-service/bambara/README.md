---
title: VoixAfrica Bambara TTS
emoji: 🗣️
colorFrom: red
colorTo: yellow
sdk: docker
app_port: 8080
pinned: false
license: cc-by-nc-4.0
---

# VoixAfrica+ — Bambara TTS

Service Docker auto-hébergé de synthèse vocale bambara (Bamanankan).

- Modèle : `facebook/mms-tts-bam` (VITS, 16 kHz, ~145 Mo)
- Licence du modèle : **CC BY-NC 4.0** — gratuit, **non commercial**.
  Pour un usage commercial, voir `../README.md` (Panga-Azazia Apache 2.0 ou
  entraînement sur WAXAL CC BY-SA 4.0).
- API : `POST /synthesize` avec `{"text":"..."}` → WAV
- Santé : `GET /health`

> **Important (2026)** : Hugging Face exige désormais un abonnement **PRO**
> pour créer un nouveau Space Docker ou Gradio sur `cpu-basic`. Les comptes
> gratuits ne peuvent créer que des Spaces statiques ou des Spaces Gradio
> ZeroGPU (quota très limité, inadapté à un service public). Ce dossier est
> prêt à être poussé dès qu'un plan PRO ou un autre hébergeur Docker est
> disponible.

## Déploiement sur un Space Docker (PRO)

```bash
# Remplacez USER par votre compte Hugging Face
git clone https://huggingface.co/spaces/USER/voixafrica-bambara-tts
cp Dockerfile app.py requirements.txt README.md voixafrica-bambara-tts/
cd voixafrica-bambara-tts
git add .
git commit -m "Bambara TTS service"
git push
```

Le Space expose ensuite :

```text
https://USER-voixafrica-bambara-tts.hf.space/synthesize
```
