import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { marked } from 'marked';

/** Пояснення до завдання — показується після відповіді, хоч правильної, хоч ні. Підтримує інлайновий markdown (**жирний**, *курсив*). */
@Component({
  selector: 'app-explanation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="explanation" role="note">
      <span class="icon" aria-hidden="true">💡</span>
      <p class="text" [innerHTML]="html()"></p>
    </div>
  `,
  styles: `
    .explanation {
      display: flex;
      gap: 10px;
      margin-top: 14px;
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      background: var(--accent-soft);
      border-left: 4px solid var(--primary);
      line-height: 1.5;
    }
    .icon {
      flex: none;
    }
    .text {
      margin: 0;
    }
  `,
})
export class Explanation {
  readonly text = input.required<string>();
  protected readonly html = computed(() => marked.parseInline(this.text(), { async: false }) as string);
}
