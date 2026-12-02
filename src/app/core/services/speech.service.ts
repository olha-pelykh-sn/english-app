import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SpeechService {
  readonly supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  speak(text: string): void {
    if (!this.supported || !text.trim()) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB';
    utterance.rate = 0.9;
    const voice = synth.getVoices().find((v) => v.lang === 'en-GB' || v.lang === 'en_GB');
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
  }
}
