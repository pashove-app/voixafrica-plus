---
title: VoixAfrica Wolof TTS
emoji: 🗣️
colorFrom: green
colorTo: yellow
sdk: docker
app_port: 8080
pinned: false
license: apache-2.0
---

# VoixAfrica+ — Wolof TTS

Service Docker auto-hébergé de synthèse vocale wolof.

- Modèle : `CONCREE/Adia_TTS` (Parler-TTS 0,9 B, 24 kHz)
- Licence du modèle : **Apache 2.0** — usage commercial autorisé.
- Serveur : `sudoping01/adia-inference-server` (MIT)
- API : `POST /predict` avec `{"text":"..."}` → WAV
- Santé : `GET /health`

Le Dockerfile clone le serveur d'inférence et installe PyTorch CPU. Pour un
usage fluide, un GPU est fortement recommandé (le modèle est prévu pour GPU).

> **Important (2026)** : Hugging Face exige désormais un abonnement **PRO**
> pour créer un nouveau Space Docker ou Gradio sur `cpu-basic`. Les comptes
> gratuits ne peuvent créer que des Spaces statiques ou des Spaces Gradio
> ZeroGPU (quota très limité, inadapté à un service public). Ce dossier est
> prêt à être poussé dès qu'un plan PRO ou un autre hébergeur Docker est
> disponible.

## Déploiement sur un Space Docker (PRO)

```bash
# Remplacez USER par votre compte Hugging Face
git clone https://huggingface.co/spaces/USER/voixafrica-wolof-tts
cp Dockerfile README.md voixafrica-wolof-tts/
cd voixafrica-wolof-tts
git add .
git commit -m "Wolof TTS service"
git push
```

Le Space expose ensuite :

```text
https://USER-voixafrica-wolof-tts.hf.space/predict
```
