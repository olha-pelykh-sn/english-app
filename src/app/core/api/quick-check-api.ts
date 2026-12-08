import { HttpClient } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface QuickCheckMistake {
  original: string;
  corrected: string;
  explanation: string;
}

/** Природніший варіант усього тексту, коли виправлений текст звучить незграбно чи надто дослівно. */
export interface QuickCheckImprovement {
  text: string;
  explanation: string;
}

/**
 * correct — правильний переклад, навіть якщо його немає серед відповідей завдання;
 * partlyCorrect — зміст і фраза правильні, але є дрібна помилка поза фразою (артикль, -s, одруківка);
 * incorrect — інший зміст, не та фраза або помилка в самій фразі.
 */
export type TranslationResult = 'correct' | 'partlyCorrect' | 'incorrect';

/** Вердикт перекладу: лише коли в запиті був source. */
export interface TranslationVerdict {
  result: TranslationResult;
  /** Українською: що не так і як виправити. Порожнє, коли правильно. */
  explanation: string;
}

export interface QuickCheckResult {
  correctedText: string;
  mistakes: QuickCheckMistake[];
  improvement: QuickCheckImprovement | null;
  translation: TranslationVerdict | null;
}

/** Переклад учня + речення, яке він перекладав, фрази уроку та відповіді з завдання (як приклади). */
export interface TranslationCheckRequest {
  text: string;
  source: string;
  phrases: readonly string[];
  answers: readonly string[];
}

/**
 * Адреса бекенду english-teacher. Порожня → відносний /api: під час `ng serve`
 * proxy.conf.json перенаправляє його на localhost:5280, тож ключ Gemini не потрапляє в браузер.
 * На GitHub Pages бекенду немає: його публічна адреса задається в PRODUCTION_API_BASE_URL (app.config.ts),
 * а сайт має бути в Cors:Origins бекенду.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', { factory: () => '' });

@Injectable({ providedIn: 'root' })
export class QuickCheckApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Текст → виправлений текст + список помилок із поясненнями. До 3000 символів. */
  quickCheck(text: string): Promise<QuickCheckResult> {
    return firstValueFrom(
      this.http.post<QuickCheckResult>(`${this.baseUrl}/api/grammar/quick-check`, { text }),
    );
  }

  /**
   * Той самий endpoint у режимі перекладу: крім помилок повертає translation — чи правильний переклад
   * (навіть якщо його немає серед answers) і чому ні. Phrases — до 200 фраз, answers — до 20.
   */
  checkTranslation(request: TranslationCheckRequest): Promise<QuickCheckResult> {
    return firstValueFrom(
      this.http.post<QuickCheckResult>(`${this.baseUrl}/api/grammar/quick-check`, request),
    );
  }
}
