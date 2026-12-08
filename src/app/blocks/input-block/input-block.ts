import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { QuickCheckApi, QuickCheckMistake } from '../../core/api/quick-check-api';
import { LESSON_PHRASES } from '../../core/lesson/lesson-phrases';
import { InputBlock as InputBlockData } from '../../core/models/lesson.model';
import { AnswerCheckerService } from '../../core/services/answer-checker.service';
import { CheckResult } from '../../shared/check-result/check-result';
import { Explanation } from '../../shared/explanation/explanation';

/** Перевірка перекладу з ШІ, коли відповіді немає в ключі. */
type AiCheck =
  | { state: 'checking' }
  | { state: 'correct' }
  | {
      state: 'wrong' | 'partly';
      /** Виправлений варіант учня; null, якщо він збігається з відповіддю з ключа (її вже показано). */
      correctedText: string | null;
      mistakes: readonly QuickCheckMistake[];
      /** Вердикт ШІ — показується, лише якщо список помилок порожній (напр. інший зміст). */
      explanation: string;
    }
  | { state: 'failed'; message: string | null };

const MAX_PHRASES = 200;
const MAX_ANSWERS = 20;

@Component({
  selector: 'app-input-block',
  imports: [CheckResult, Explanation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card exercise">
      <p class="question">{{ block().question }}</p>
      <div class="input-row">
        <input
          #field
          type="text"
          class="text-input"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          [value]="value()"
          [disabled]="locked()"
          [class.is-correct]="result() === true"
          [class.is-wrong]="result() === false && !partly()"
          [class.is-partly]="partly()"
          (input)="value.set(field.value)"
          (keydown.enter)="check()"
        />
        <button
          type="button"
          class="btn btn--primary"
          [disabled]="locked() || !value().trim()"
          (click)="check()"
        >
          {{ ai()?.state === 'checking' ? 'Перевіряю…' : 'Перевірити' }}
        </button>
      </div>

      @if (ai()?.state === 'checking') {
        <p class="feedback pending" role="status">Такої відповіді немає в ключі — перевіряю твій варіант…</p>
      }

      @if (result() === true) {
        @if (ai()?.state === 'correct') {
          <p class="feedback feedback--ok">✓ Правильно! Твого варіанту немає в ключі, але він теж підходить.</p>
          <p class="muted key">Варіант із ключа: <span lang="en">{{ block().answers[0] }}</span></p>
        } @else {
          <p class="feedback feedback--ok">✓ Правильно!</p>
        }
      } @else if (result() === false) {
        <p class="feedback" [class.feedback--bad]="!partly()">
          Правильна відповідь: <strong>{{ block().answers[0] }}</strong>
        </p>
        @if (aiWrong(); as w) {
          <app-check-result class="ai-result" aria-live="polite" [correctedText]="w.correctedText" [mistakes]="w.mistakes" />
          @if (!w.mistakes.length && w.explanation) {
            <p class="muted key">{{ w.explanation }}</p>
          }
        }
        @if (aiFailed(); as message) {
          <p class="muted key">{{ message }}</p>
        }
      }
      @if (result() !== null && block().explanation; as text) {
        <app-explanation [text]="text" />
      }
    </div>
  `,
  styles: `
    .input-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .text-input {
      flex: 1 1 200px;
    }
    .pending {
      color: var(--muted);
    }
    .key {
      margin: 6px 0 0;
    }
    .ai-result {
      margin-top: 10px;
    }
  `,
})
export class InputBlock {
  readonly block = input.required<InputBlockData>();
  /** Завдання «Translate into English»: відповідь, якої немає в ключі, ще перевіряє ШІ. */
  readonly translate = input(false);
  readonly answered = output<boolean>();

  private readonly checker = inject(AnswerCheckerService);
  private readonly api = inject(QuickCheckApi);
  private readonly phrases = inject(LESSON_PHRASES);
  private destroyed = false;

  protected readonly value = signal('');
  protected readonly result = signal<boolean | null>(null);
  protected readonly ai = signal<AiCheck | null>(null);
  protected readonly locked = computed(() => this.result() !== null || this.ai()?.state === 'checking');
  protected readonly aiWrong = computed(() => {
    const ai = this.ai();
    return ai?.state === 'wrong' || ai?.state === 'partly' ? ai : null;
  });
  /** Частково правильно: у підсумку не зараховується, але поле жовте, а не червоне. */
  protected readonly partly = computed(() => this.ai()?.state === 'partly');
  protected readonly aiFailed = computed(() => {
    const ai = this.ai();
    return ai?.state === 'failed' ? ai.message : null;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected check(): void {
    if (this.locked() || !this.value().trim()) return;
    const ok = this.checker.checkInput(this.value(), this.block().answers);
    if (ok || !this.translate()) {
      this.finish(ok);
      return;
    }
    void this.checkWithAi(this.value().trim());
  }

  /** Відповіді немає в ключі: питаємо ШІ, чи це теж правильний переклад. Підсумок «X з Y» чекає на вердикт. */
  private async checkWithAi(text: string): Promise<void> {
    const block = this.block();
    this.ai.set({ state: 'checking' });
    try {
      const r = await this.api.checkTranslation({
        text,
        source: block.question,
        phrases: this.phrases().slice(0, MAX_PHRASES),
        answers: block.answers.slice(0, MAX_ANSWERS),
      });
      if (this.destroyed) return;
      const verdict = r.translation?.result ?? 'incorrect';
      if (verdict === 'correct') {
        this.ai.set({ state: 'correct' });
        this.finish(true);
      } else {
        this.ai.set({
          state: verdict === 'partlyCorrect' ? 'partly' : 'wrong',
          correctedText: this.inKey(r.correctedText) ? null : r.correctedText,
          mistakes: r.mistakes,
          explanation: r.translation?.explanation ?? '',
        });
        this.finish(false);
      }
    } catch (e) {
      if (this.destroyed) return;
      this.ai.set({ state: 'failed', message: failureMessage(e) });
      this.finish(false);
    }
  }

  /** Виправлений варіант — це одна з відповідей ключа: повторювати його під «Правильна відповідь» не треба. */
  private inKey(text: string): boolean {
    return this.checker.checkInput(text, this.block().answers);
  }

  private finish(ok: boolean): void {
    this.result.set(ok);
    this.answered.emit(ok);
  }
}

/** Сервера немає (GitHub Pages) чи перевірка не налаштована — мовчки лишаємо звичайну перевірку за ключем. */
function failureMessage(e: unknown): string | null {
  if (e instanceof HttpErrorResponse && (e.status === 0 || e.status === 503)) return null;
  return 'Не вдалося перевірити твій варіант з ШІ — порівняй його з правильною відповіддю.';
}
