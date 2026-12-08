import { Injectable, signal } from '@angular/core';

/** Мова пояснень у теорії: uk — як написано в markdown, en — англійська версія з поля en. */
export type TheoryLang = 'uk' | 'en';

const STORAGE_KEY = 'theory-lang';

/** Вибір мови пояснень спільний для всіх уроків і запам'ятовується між візитами. */
@Injectable({ providedIn: 'root' })
export class TheoryLanguageService {
  readonly lang = signal<TheoryLang>(readStored());

  set(lang: TheoryLang): void {
    this.lang.set(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // приватний режим тощо — просто не запам'ятовуємо
    }
  }
}

function readStored(): TheoryLang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'uk';
  } catch {
    return 'uk';
  }
}
