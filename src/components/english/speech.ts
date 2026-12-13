"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Listening and speaking in English practices, with the browser's own Web Speech API: speech synthesis
 * reads lines aloud (every modern browser), speech recognition turns the learner's voice into text
 * (Chromium-based browsers and Safari; elsewhere the learner types). Nothing is stored.
 */

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noop = () => () => {};
const canSpeakNow = () => typeof window !== "undefined" && "speechSynthesis" in window;

function englishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  return voices.find((v) => v.lang === "en-GB" && v.localService) ?? voices.find((v) => v.lang === "en-GB") ?? voices.find((v) => v.lang === "en-US") ?? voices[0] ?? null;
}

/** Reads text aloud. `speaking` is the text being read, so a button can show it's playing. */
export function useSpeak() {
  const supported = useSyncExternalStore(noop, canSpeakNow, () => false);
  const [speaking, setSpeaking] = useState<string | null>(null);

  useEffect(() => () => {
    if (canSpeakNow()) window.speechSynthesis.cancel();
  }, []);

  const speak = useCallback((text: string, rate = 1) => {
    if (!canSpeakNow()) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = englishVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? "en-GB";
    u.rate = rate;
    u.onend = u.onerror = () => setSpeaking((s) => (s === text ? null : s));
    setSpeaking(text);
    synth.speak(u);
  }, []);

  /** Reads several lines one after another. */
  const speakAll = useCallback((lines: string[]) => {
    if (!canSpeakNow() || lines.length === 0) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const voice = englishVoice();
    lines.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line);
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? "en-GB";
      u.onstart = () => setSpeaking(line);
      if (i === lines.length - 1) u.onend = u.onerror = () => setSpeaking(null);
      synth.speak(u);
    });
  }, []);

  const stop = useCallback(() => {
    if (canSpeakNow()) window.speechSynthesis.cancel();
    setSpeaking(null);
  }, []);

  return { supported, speaking, speak, speakAll, stop };
}

/** Turns one spoken phrase into text. `supported` is false where the browser can't recognise speech. */
export function useListen() {
  const supported = useSyncExternalStore(noop, () => recognitionCtor() !== null, () => false);
  const [listening, setListening] = useState(false);
  const current = useRef<Recognition | null>(null);

  useEffect(() => () => current.current?.abort(), []);

  const listen = useCallback((onText: (text: string) => void) => {
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    current.current?.abort();
    const r = new Ctor();
    r.lang = "en-GB";
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      if (text) onText(text.charAt(0).toUpperCase() + text.slice(1));
    };
    r.onerror = r.onend = () => {
      setListening(false);
      current.current = null;
    };
    current.current = r;
    setListening(true);
    r.start();
  }, []);

  const stop = useCallback(() => {
    current.current?.abort();
    setListening(false);
  }, []);

  return { supported, listening, listen, stop };
}
