// Web Speech API TTS utility tailored for Thai language & mobile browsers

import { getSoundMuted } from './soundEffects';

let speechUnlocked = false;
let currentSpeechId = 0;

function pickThaiVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Prefer natural Thai voices (Google Thai / Premwadee / Kanya / Narisa)
  const thVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('th'));
  if (thVoices.length > 0) {
    const preferred = thVoices.find(
      (v) =>
        v.name.includes('Google') ||
        v.name.includes('Premwadee') ||
        v.name.includes('Kanya') ||
        v.name.includes('Niwat')
    );
    return preferred || thVoices[0];
  }
  return null;
}

export function unlockWebSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    // Trigger voice loading
    window.speechSynthesis.getVoices();
    const u = new SpeechSynthesisUtterance(' ');
    u.lang = 'th-TH';
    u.volume = 0;
    u.rate = 1;
    window.speechSynthesis.speak(u);
    speechUnlocked = true;
  } catch {
    // Ignore silently
  }
}

export function isSpeechUnlocked(): boolean {
  return speechUnlocked;
}

export function stopSpeech(): void {
  currentSpeechId += 1;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

/**
 * Normalizes Thai abbreviations for accurate TTS pronunciation across all screens
 */
function normalizeThaiForTTS(text: string): string {
  return text
    .replace(/พ\.?\s*ศ\.?/g, 'พุทธศักราช ')
    .replace(/พ\.?\s*ร\.?\s*บ\.?/g, 'พระราชบัญญัติ ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits long Thai text into manageable clauses (~140 chars) so Chrome doesn't drop TTS mid-utterance
 */
function chunkThaiText(text: string): string[] {
  const cleaned = normalizeThaiForTTS(text);
  if (!cleaned) return [];
  if (cleaned.length <= 150) return [cleaned];

  const rawParts = cleaned.split(/(?<=[,.:;!?])\s+|(?=\s+(?:และ|หรือ|โดย|ซึ่ง|แต่|ได้แก่|คือ|ต่อมา|ปัจจุบัน))/);
  const chunks: string[] = [];
  let buffer = '';

  for (const part of rawParts) {
    if ((buffer + ' ' + part).trim().length > 150) {
      if (buffer.trim()) chunks.push(buffer.trim());
      buffer = part;
    } else {
      buffer = (buffer + ' ' + part).trim();
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim());
  return chunks.length > 0 ? chunks : [cleaned];
}

export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakText(text: string, options?: SpeakOptions): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  stopSpeech();

  if (getSoundMuted()) {
    options?.onEnd?.();
    return;
  }

  const speechId = currentSpeechId;
  const chunks = chunkThaiText(text);
  if (chunks.length === 0) {
    options?.onEnd?.();
    return;
  }

  const voice = pickThaiVoice();
  let index = 0;

  const speakNext = () => {
    if (speechId !== currentSpeechId || getSoundMuted()) {
      options?.onEnd?.();
      return;
    }
    if (index >= chunks.length) {
      options?.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = 'th-TH';
    if (voice) utterance.voice = voice;
    utterance.rate = options?.rate ?? 0.96;
    utterance.pitch = 1.0;

    if (index === 0) {
      utterance.onstart = () => {
        if (speechId === currentSpeechId) {
          options?.onStart?.();
        }
      };
    }

    utterance.onend = () => {
      if (speechId !== currentSpeechId) return;
      index += 1;
      speakNext();
    };

    utterance.onerror = () => {
      if (speechId === currentSpeechId) {
        options?.onEnd?.();
      }
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      options?.onEnd?.();
    }
  };

  // Slight micro-delay after cancel() prevents Chrome from dropping the new utterance
  setTimeout(() => {
    if (speechId === currentSpeechId) {
      speakNext();
    }
  }, 40);
}
