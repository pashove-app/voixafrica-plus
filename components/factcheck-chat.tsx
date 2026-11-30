"use client";

import {
  AlertTriangle,
  Check,
  Copy,
  Loader2,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { LOCAL_LANGUAGES_ENABLED } from "@/lib/features";

type Language = "fr" | "en" | "bm" | "wo";

interface Source {
  title: string;
  url: string;
  snippet?: string;
}

interface FactCheckResponse {
  answer: string;
  originalAnswer?: string;
  sources: Source[];
  language: Language;
  model: string;
  checkedAt: string;
  translationProvider?: "google" | "claude" | "none";
  translationWarning?: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
  resultIndex: number;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const LANGUAGES: {
  code: Language;
  label: string;
  speech: string;
}[] = [
  { code: "fr", label: "Français", speech: "fr-FR" },
  { code: "en", label: "English", speech: "en-US" },
  { code: "bm", label: "Bambara", speech: "fr-FR" },
  { code: "wo", label: "Wolof", speech: "fr-FR" },
];

const EXAMPLES = [
  "Le Mali a-t-il accédé à l'indépendance le 22 septembre 1985 ?",
  "Quelle est la capitale officielle de la Tanzanie ?",
  "Le Nigeria est-il le pays le plus peuplé d'Afrique ?",
];

const subscribeNoop = () => () => {};

/** Nettoie le balisage Markdown et les URLs avant la lecture vocale. */
function toSpeech(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[*_#>`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function speechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export default function FactCheckChat({
  initialQuestion = "",
}: {
  initialQuestion?: string;
}) {
  const [question, setQuestion] = useState(initialQuestion.slice(0, 1000));
  const [language, setLanguage] = useState<Language>("fr");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FactCheckResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceReply, setVoiceReply] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const micSupported = useSyncExternalStore(
    subscribeNoop,
    () => speechRecognitionConstructor() !== null,
    () => false,
  );

  const availableLanguages = LOCAL_LANGUAGES_ENABLED
    ? LANGUAGES
    : LANGUAGES.filter((item) => item.code === "fr" || item.code === "en");

  const currentSpeech =
    LANGUAGES.find((item) => item.code === language)?.speech ?? "fr-FR";

  // Coupe la lecture vocale et libère l'audio distant au démontage.
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      audioRef.current?.pause();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  function browserSpeak(
    text: string,
    voice?: SpeechSynthesisVoice,
    langOverride?: string,
  ) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechNotice("La lecture audio n'est pas disponible dans ce navigateur.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang ?? langOverride ?? currentSpeech;
    if (voice) utterance.voice = voice;
    utterance.rate = 1.02;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function nativeVoiceFor(code: "bm" | "wo"): SpeechSynthesisVoice | undefined {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return undefined;
    }
    const voices = window.speechSynthesis.getVoices();
    const label = code === "bm" ? "bambara" : "wolof";
    return voices.find((voice) => {
      const lang = voice.lang.toLowerCase();
      const name = voice.name.toLowerCase();
      return (
        lang.startsWith(code) ||
        lang.includes(`-${code}`) ||
        name.includes(label)
      );
    });
  }

  async function playRemoteVoice(text: string, code: "bm" | "wo") {
    stopSpeaking();
    setSpeechNotice(null);
    setSpeaking(true);

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: code }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        setSpeaking(false);
        setSpeechNotice(
          payload?.error ??
            "La voix locale n'est pas disponible pour le moment.",
        );
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audioUrlRef.current = url;
      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
        if (audioUrlRef.current === url) audioUrlRef.current = null;
      };
      audio.onerror = () => {
        setSpeaking(false);
        setSpeechNotice("Lecture audio impossible. Réessayez.");
      };
      await audio.play();
    } catch {
      setSpeaking(false);
      setSpeechNotice("Lecture audio impossible. Vérifiez votre connexion.");
    }
  }

  function speak(text: string, provider?: FactCheckResponse["translationProvider"]) {
    if (language === "bm" || language === "wo") {
      if ((provider ?? result?.translationProvider) === "none") {
        setSpeechNotice(
          "La traduction a échoué : la voix locale est désactivée pour éviter une prononciation incorrecte.",
        );
        return;
      }
      const native = nativeVoiceFor(language);
      if (native) {
        setSpeechNotice(null);
        browserSpeak(text, native);
        return;
      }
      void playRemoteVoice(text, language);
      return;
    }

    setSpeechNotice(null);
    browserSpeak(text);
  }

  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setSpeaking(false);
  }

  function toggleMic() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    if (language === "bm" || language === "wo") {
      setError(
        "La dictée vocale n'est pas encore disponible pour le bambara et le wolof dans ce navigateur. Écrivez votre question : la réponse et la voix locales fonctionnent, elles.",
      );
      return;
    }

    const Constructor = speechRecognitionConstructor();
    if (!Constructor) {
      setError(
        "La saisie vocale n'est pas disponible dans ce navigateur. Utilisez Chrome ou Edge, ou tapez votre question.",
      );
      return;
    }

    const recognition = new Constructor();
    recognition.lang = currentSpeech;
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        transcript += event.results[index][0]?.transcript ?? "";
      }
      if (transcript.trim()) setQuestion(transcript.trim().slice(0, 1000));
    };
    recognition.onerror = () => {
      setListening(false);
      setError(
        "La dictée n'a pas fonctionné. Vérifiez l'accès au microphone ou tapez votre question.",
      );
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setError(null);
    setListening(true);
    recognition.start();
  }

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    const trimmed = question.trim();
    if (loading || trimmed.length < 4) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setSpeechNotice(null);
    stopSpeaking();

    try {
      const response = await fetch("/api/factcheck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, language }),
      });
      const payload = (await response.json().catch(() => null)) as
        | FactCheckResponse
        | { error?: string }
        | null;

      if (!response.ok) {
        setError(
          (payload as { error?: string } | null)?.error ??
            "La vérification a échoué. Réessayez.",
        );
        return;
      }

      const data = payload as FactCheckResponse;
      setResult(data);
      if (voiceReply) {
        speak(toSpeech(data.answer), data.translationProvider);
      }
    } catch {
      setError(
        "Connexion impossible. Vérifiez votre réseau puis réessayez.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyAnswer() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copie impossible dans ce navigateur.");
    }
  }

  const paragraphs = result?.answer
    ? result.answer.split(/\n{2,}/).filter(Boolean)
    : [];
  const originalParagraphs = result?.originalAnswer
    ? result.originalAnswer.split(/\n{2,}/).filter(Boolean)
    : [];

  function formatParagraph(text: string): string {
    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

    return escaped
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(
        /(https?:\/\/[^\s<)]+)/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-[#F2A007] underline underline-offset-2">$1</a>',
      )
      .replace(/\n/g, "<br/>");
  }

  return (
    <div className="rounded-3xl border border-gray-800 bg-[#111112] p-5 md:p-8">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Langue">
            {availableLanguages.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code)}
                aria-pressed={language === item.code}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  language === item.code
                    ? "border-[#E84818] bg-[#E84818]/15 text-white"
                    : "border-gray-700 text-gray-400 hover:border-[#F2A007] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-400">
            <input
              type="checkbox"
              checked={voiceReply}
              onChange={(event) => setVoiceReply(event.target.checked)}
              className="h-4 w-4 accent-[#E84818]"
            />
            Lire la réponse
          </label>
        </div>

        <label htmlFor="factcheck-question" className="sr-only">
          Votre affirmation ou question à vérifier
        </label>
        <textarea
          id="factcheck-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value.slice(0, 1000))}
          rows={4}
          placeholder="Ex. : Le Mali a-t-il accédé à l'indépendance le 22 septembre 1985 ?"
          className="w-full resize-y rounded-2xl border border-gray-800 bg-[#0B0B0C] px-4 py-4 text-base text-white placeholder:text-gray-600 outline-none transition-colors focus:border-[#F2A007]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            {question.length}/1000 · réponses sourcées, à recouper avec les
            sources officielles.
          </p>
          <div className="flex items-center gap-2">
            {micSupported && (
              <button
                type="button"
                onClick={toggleMic}
                aria-pressed={listening}
                title={listening ? "Arrêter la dictée" : "Dicter la question"}
                className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition-colors ${
                  listening
                    ? "border-[#E84818] bg-[#E84818]/15 text-[#E84818]"
                    : "border-gray-700 text-gray-300 hover:text-white"
                }`}
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
                {listening ? "Écoute…" : "Dicter"}
              </button>
            )}
            <button
              type="submit"
              disabled={loading || question.trim().length < 4}
              className="flex items-center gap-2 rounded-full bg-[#E84818] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C93B12] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              {loading ? "Vérification…" : "Vérifier"}
            </button>
          </div>
        </div>
      </form>

      {!result && !loading && !error && (
        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gray-500">
            Exemples
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setQuestion(example)}
                className="rounded-full border border-gray-800 px-3 py-1.5 text-left text-xs text-gray-400 transition-colors hover:border-[#F2A007] hover:text-white"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-sm text-gray-400">
          <Loader2 size={16} className="animate-spin text-[#F2A007]" />
          Recherche des sources officielles et croisement des informations…
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#F5A08A]">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-7 space-y-5">
          <div className="rounded-2xl border border-gray-800 bg-[#0B0B0C] p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F2A007]">
                Réponse vérifiée ·{" "}
                {LANGUAGES.find((item) => item.code === result.language)?.label}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speaking
                      ? stopSpeaking()
                      : speak(
                          toSpeech(result.answer),
                          result.translationProvider,
                        )
                  }
                  className="flex items-center gap-1.5 rounded-full border border-gray-700 px-3 py-1.5 text-xs font-bold text-gray-300 hover:text-white"
                >
                  {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  {speaking
                    ? "Arrêter"
                    : result.language === "bm" || result.language === "wo"
                      ? "Voix locale"
                      : "Écouter"}
                </button>
                {(result.language === "bm" || result.language === "wo") &&
                  result.originalAnswer && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setSpeechNotice(null);
                        browserSpeak(
                          toSpeech(result.originalAnswer ?? ""),
                          undefined,
                          "fr-FR",
                        );
                      }}
                      className="flex items-center gap-1.5 rounded-full border border-gray-700 px-3 py-1.5 text-xs font-bold text-gray-300 hover:text-white"
                    >
                      <Volume2 size={14} />
                      Français
                    </button>
                  )}
                <button
                  type="button"
                  onClick={copyAnswer}
                  className="flex items-center gap-1.5 rounded-full border border-gray-700 px-3 py-1.5 text-xs font-bold text-gray-300 hover:text-white"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copié" : "Copier"}
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-gray-200">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="whitespace-pre-line"
                  dangerouslySetInnerHTML={{
                    __html: formatParagraph(paragraph),
                  }}
                />
              ))}
            </div>

            {speechNotice && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#F2A007]/40 bg-[#F2A007]/10 px-3 py-2 text-xs text-[#F2C15A]">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <p>{speechNotice}</p>
              </div>
            )}

            {(result.language === "bm" || result.language === "wo") && (
              <div className="mt-4 space-y-3">
                {result.translationWarning && (
                  <p className="text-xs text-[#F2A007]">
                    {result.translationWarning}
                  </p>
                )}

                {result.originalAnswer && (
                  <details className="rounded-xl border border-gray-800 bg-[#111112] p-4">
                    <summary className="cursor-pointer text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
                      Version française de référence
                    </summary>
                    <div className="mt-3 space-y-2 text-sm leading-relaxed text-gray-300">
                      {originalParagraphs.map((paragraph, index) => (
                        <p
                          key={index}
                          className="whitespace-pre-line"
                          dangerouslySetInnerHTML={{
                            __html: formatParagraph(paragraph),
                          }}
                        />
                      ))}
                    </div>
                  </details>
                )}

                <p className="text-xs text-gray-500">
                  {result.translationProvider === "google"
                    ? "Traduction automatique Google Translate."
                    : result.translationProvider === "claude"
                      ? "Traduction automatique par IA — à faire relire par un locuteur natif."
                      : "Traduction locale indisponible : le texte français est affiché."}{" "}
                  La voix bambara/wolof utilise un moteur vocal dédié (jamais une
                  voix française).
                </p>
              </div>
            )}
          </div>

          {result.sources.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-gray-500">
                Sources consultées ({result.sources.length})
              </h3>
              <ul className="mt-3 space-y-2">
                {result.sources.map((source, index) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex gap-3 rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 transition-colors hover:border-[#F2A007]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F2A007]/15 text-xs font-bold text-[#F2A007]">
                        {index + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-gray-200 group-hover:text-white">
                          {source.title}
                        </span>
                        {source.snippet && (
                          <span className="mt-1 line-clamp-2 block text-xs text-gray-500">
                            {source.snippet}
                          </span>
                        )}
                        <span className="mt-1 block truncate text-xs text-[#F2A007]">
                          {source.url}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-xs text-gray-500">
            Vérifié le{" "}
            {new Intl.DateTimeFormat("fr-FR", {
              dateStyle: "long",
              timeStyle: "short",
            }).format(new Date(result.checkedAt))}{" "}
            · modèle {result.model}. Une vérification automatisée ne remplace
            pas une source officielle : cliquez et lisez les documents.
          </p>
        </div>
      )}
    </div>
  );
}
