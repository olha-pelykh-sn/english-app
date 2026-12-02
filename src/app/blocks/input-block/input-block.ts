import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { InputBlock as InputBlockData } from '../../core/models/lesson.model';
import { AnswerCheckerService } from '../../core/services/answer-checker.service';
import { Explanation } from '../../shared/explanation/explanation';

@Component({
  selector: 'app-input-block',
  imports: [Explanation],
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
          [disabled]="result() !== null"
          [class.is-correct]="result() === true"
          [class.is-wrong]="result() === false"
          (input)="value.set(field.value)"
          (keydown.enter)="check()"
        />
        <button
          type="button"
          class="btn btn--primary"
          [disabled]="result() !== null || !value().trim()"
          (click)="check()"
        >
          Перевірити
        </button>
      </div>
      @if (result() === true) {
        <p class="feedback feedback--ok">✓ Правильно!</p>
      } @else if (result() === false) {
        <p class="feedback feedback--bad">
          Правильна відповідь: <strong>{{ block().answers[0] }}</strong>
        </p>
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
  `,
})
export class InputBlock {
  readonly block = input.required<InputBlockData>();
  readonly answered = output<boolean>();

  private readonly checker = inject(AnswerCheckerService);
  protected readonly value = signal('');
  protected readonly result = signal<boolean | null>(null);

  protected check(): void {
    if (this.result() !== null || !this.value().trim()) return;
    const ok = this.checker.checkInput(this.value(), this.block().answers);
    this.result.set(ok);
    this.answered.emit(ok);
  }
}
