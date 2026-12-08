import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { QuickCheckMistake } from '../../core/api/quick-check-api';

/**
 * Результат перевірки ШІ: виправлений текст у зеленій плашці і список помилок
 * «було → стало — пояснення». Спільний для вільного письма й перекладу.
 */
@Component({
  selector: 'app-check-result',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (correctedText(); as text) {
      <p class="corrected" lang="en">{{ text }}</p>
    }
    @if (mistakes().length) {
      <ul class="mistakes">
        @for (m of mistakes(); track $index) {
          <li lang="en">
            <s class="wrong">{{ m.original }}</s> → <b class="right">{{ m.corrected }}</b>
            <span class="muted"> — {{ m.explanation }}</span>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .corrected {
      margin: 0 0 8px;
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      background: var(--ok-soft);
      font-weight: 600;
    }
    .mistakes {
      margin: 0;
      padding-left: 20px;
      line-height: 1.6;
    }
    .wrong {
      color: var(--bad);
    }
    .right {
      color: var(--ok);
    }
  `,
})
export class CheckResult {
  /** null — не показувати плашку (напр. виправлений текст збігається з правильною відповіддю над нею). */
  readonly correctedText = input.required<string | null>();
  readonly mistakes = input.required<readonly QuickCheckMistake[]>();
}
