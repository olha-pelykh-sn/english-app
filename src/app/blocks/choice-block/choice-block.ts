import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { ChoiceBlock as ChoiceBlockData } from '../../core/models/lesson.model';
import { AnswerCheckerService } from '../../core/services/answer-checker.service';
import { Explanation } from '../../shared/explanation/explanation';

@Component({
  selector: 'app-choice-block',
  imports: [Explanation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card exercise">
      @if (block().question) {
        <p class="question">{{ block().question }}</p>
      }
      <div class="options">
        @for (option of block().options; track $index) {
          <button
            type="button"
            class="option"
            [class.is-correct]="selected() !== null && $index === block().answer"
            [class.is-wrong]="selected() === $index && $index !== block().answer"
            [disabled]="selected() !== null"
            (click)="choose($index)"
          >
            {{ option }}
          </button>
        }
      </div>
      @if (selected() !== null && block().explanation; as text) {
        <app-explanation [text]="text" />
      }
    </div>
  `,
  styles: `
    .options {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .option {
      min-width: 80px;
    }
    .option:disabled:not(.is-correct):not(.is-wrong) {
      opacity: 0.55;
    }
  `,
})
export class ChoiceBlock {
  readonly block = input.required<ChoiceBlockData>();
  readonly answered = output<boolean>();

  private readonly checker = inject(AnswerCheckerService);
  protected readonly selected = signal<number | null>(null);

  protected choose(index: number): void {
    if (this.selected() !== null) return;
    this.selected.set(index);
    this.answered.emit(this.checker.checkChoice(index, this.block().answer));
  }
}
