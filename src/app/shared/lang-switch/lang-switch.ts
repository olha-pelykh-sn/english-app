import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TheoryLang, TheoryLanguageService } from '../../core/services/theory-language.service';

/** Перемикач мови пояснень УКР / ENG. Показується лише там, де в теорії є англійська версія (поле en). */
@Component({
  selector: 'app-lang-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="switch" role="group" aria-label="Мова пояснень">
      @for (option of options; track option.lang) {
        <button
          type="button"
          class="option"
          [class.option--active]="service.lang() === option.lang"
          [attr.aria-pressed]="service.lang() === option.lang"
          [attr.lang]="option.lang"
          [title]="option.title"
          (click)="service.set(option.lang)"
        >
          {{ option.label }}
        </button>
      }
    </div>
  `,
  styles: `
    .switch {
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      box-shadow: var(--shadow);
    }
    .option {
      padding: 6px 14px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--muted);
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s, color 0.15s;
    }
    .option:hover {
      color: var(--primary);
    }
    .option--active,
    .option--active:hover {
      background: var(--primary);
      color: #fff;
    }
  `,
})
export class LangSwitch {
  protected readonly service = inject(TheoryLanguageService);
  protected readonly options: { lang: TheoryLang; label: string; title: string }[] = [
    { lang: 'uk', label: 'УКР', title: 'Пояснення українською' },
    { lang: 'en', label: 'ENG', title: 'Explanations in English' },
  ];
}
