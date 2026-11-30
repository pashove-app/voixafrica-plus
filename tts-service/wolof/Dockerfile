FROM python:3.11-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git ffmpeg build-essential libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Serveur d'inférence Adia_TTS (code MIT), modèle Apache 2.0.
RUN git clone --depth 1 https://github.com/sudoping01/adia-inference-server.git . \
    && pip install --no-cache-dir torch torchaudio --index-url https://download.pytorch.org/whl/cpu \
    && pip install --no-cache-dir -r requirements.txt

ENV HF_HOME=/models
ENV AIP_HTTP_PORT=8080
EXPOSE 8080

# CPU conseillé uniquement pour les tests : le modèle 0,9 B est prévu pour GPU.
CMD ["python3", "app.py"]
