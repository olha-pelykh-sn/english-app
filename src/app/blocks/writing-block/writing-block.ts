import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { WritingBlock as WritingBlockData } from '../../core/models/lesson.model';
import { QuickCheckApi, QuickCheckResult } from '../../core/api/quick-check-api';
import { CheckResult } from '../../shared/check-result/check-result';
import { Explanation } from '../../shared/explanation/explanation';

const MAX_LENGTH = 3000;

/** Слова фрази, які не мають бути в тексті дослівно: take змінює форму, something / someone — заповнювачі. */
const FLEXIBLE_WORDS = new Set(['take', 'takes', 'took', 'taken', 'taking', 'something', 'someone', 'somebody', "one's", 'a', 'an', 'the']);

/**
 * Вільне письмо: учень пише речення з фразою, бекенд (POST /api/grammar/quick-check) знаходить помилки.
 * У підсумок «X з Y» не входить — правильної відповіді тут немає.
 */
@Component({
  selector: 'app-writing-block',
  imports: [CheckResult, Explanation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card exercise">
      <p class="question">{{ block().question }}</p>
      @if (block().phrase; as phrase) {
        <p class="phrase">Фраза: <b lang="en">{{ phrase }}</b></p>
      }
      <textarea
        #field
        class="text-input writing-input"
        lang="en"
        rows="4"
        spellcheck="false"
        [attr.maxlength]="maxLength"
        [value]="text()"
        (input)="text.set(field.value)"
        (keydown.control.enter)="check()"
        (keydown.meta.enter)="check()"
      ></textarea>
      <div class="actions">
        <button
          type="button"
          class="btn btn--primary"
          [disabled]="loading() || !text().trim()"
          (click)="check()"
        >
          {{ loading() ? 'Перевіряю…' : 'Перевірити' }}
        </button>
        <span class="muted counter">{{ text().length }} / {{ maxLength }}</span>
      </div>

      @if (error(); as err) {
        <p class="feedback feedback--bad" role="alert">{{ err }}</p>
      }

      @if (result(); as r) {
        <div class="result" aria-live="polite">
          @if (r.mistakes.length) {
            <app-check-result [correctedText]="r.correctedText" [mistakes]="r.mistakes" />
          } @else {
            <p class="feedback feedback--ok">✓ Помилок немає!</p>
          }
          @if (phraseMissing()) {
            <p class="feedback feedback--bad">Здається, у тексті немає фрази «{{ block().phrase }}». Спробуй її використати.</p>
          }
        </div>
      }

      @if (result() && block().explanation; as text) {
        <app-explanation [text]="text" />
      }
    </div>
  `,
  styles: `
    .phrase {
      margin: -6px 0 12px;
    }
    .writing-input {
      display: block;
      width: 100%;
      box-sizing: border-box;
      resize: vertical;
      font: inherit;
      line-height: 1.5;
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 10px;
    }
    .counter {
      margin-left: auto;
      font-size: 0.85rem;
    }
    .result {
      margin-top: 14px;
    }
  `,
})
export class WritingBlock {
  readonly block = input.required<WritingBlockData>();

  private readonly api = inject(QuickCheckApi);
  protected readonly maxLength = MAX_LENGTH;
  protected readonly text = signal('');
  protected readonly result = signal<QuickCheckResult | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly phraseMissing = computed(() => {
    const phrase = this.block().phrase;
    const r = this.result();
    // Виправлений текст: якщо учень вжив фразу з помилкою (take part at), про це вже скаже список помилок.
    return !!phrase && !!r && !containsPhrase(r.correctedText, phrase);
  });

  protected async check(): Promise<void> {
    const text = this.text().trim();
    if (!text || this.loading()) return;

    this.loading.set(true);
    this.error.set(null);
    try {
      this.result.set(await this.api.quickCheck(text));
    } catch (e) {
      this.result.set(null);
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
}

/** Чи є в тексті всі «незмінні» слова фрази (take a nap → nap; take part in → part, in). */
export function containsPhrase(text: string, phrase: string): boolean {
  const words = new Set(text.toLowerCase().match(/[a-z']+/g) ?? []);
  return phrase
    .toLowerCase()
    .split(/[\s/()]+/)
    .filter((w) => w && !FLEXIBLE_WORDS.has(w))
    .every((w) => words.has(w));
}

function errorMessage(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) return 'Щось пішло не так. Спробуй ще раз.';
  switch (e.status) {
    case 400:
      return e.error?.errors?.text?.[0] ?? 'Перевір текст: він порожній або задовгий.';
    case 502:
      return 'Сервіс зайнятий, спробуй ще раз за хвилину.';
    case 503:
      return 'Перевірка не налаштована на сервері.';
    case 0:
      return 'Немає зв’язку з сервером перевірки.';
    default:
      return 'Щось пішло не так. Спробуй ще раз.';
  }
}
