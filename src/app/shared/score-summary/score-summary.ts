import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-score-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="score" [class.score--done]="done()">
      <div class="score-row">
        <div class="score-label">Результат 🏆</div>
        <div class="score-text">
          <div class="score-main">{{ correct() }} з {{ total() }}</div>
          <div class="score-sub">
            @if (done()) {
              {{ message() }}
            } @else {
              Відповідей: {{ answered() }} / {{ total() }}
            }
          </div>
        </div>
        <button type="button" class="btn btn--primary" (click)="retry.emit()">↻ Пройти ще раз</button>
      </div>
      <div class="progress" role="progressbar" [attr.aria-valuenow]="answered()" aria-valuemin="0" [attr.aria-valuemax]="total()">
        <span class="progress-ok" [style.width.%]="correctPct()"></span>
        <span class="progress-bad" [style.width.%]="wrongPct()"></span>
      </div>
    </div>
  `,
  styles: `
    .score {
      margin-top: 28px;
      padding: 18px 24px 0;
      border-radius: var(--radius);
      background: var(--linen-soft);
      border: 2px solid var(--linen);
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    .score-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 24px;
      padding-bottom: 16px;
    }
    .score-label {
      font-size: 1.2rem;
      font-weight: 800;
    }
    .score-text {
      flex: 1;
      min-width: 160px;
    }
    .score-main {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--primary);
      line-height: 1.2;
    }
    .score-sub {
      color: var(--muted);
      font-weight: 500;
    }
    .progress {
      display: flex;
      height: 8px;
      margin: 0 -24px;
      background: var(--linen);
    }
    .progress-ok {
      background: var(--primary);
      transition: width 0.3s;
    }
    .progress-bad {
      background: var(--shine);
      transition: width 0.3s;
    }
  `,
})
export class ScoreSummary {
  readonly correct = input.required<number>();
  readonly answered = input.required<number>();
  readonly total = input.required<number>();
  readonly retry = output<void>();

  protected readonly done = computed(() => this.total() > 0 && this.answered() >= this.total());
  protected readonly correctPct = computed(() => (this.correct() / this.total()) * 100);
  protected readonly wrongPct = computed(
    () => ((this.answered() - this.correct()) / this.total()) * 100,
  );
  protected readonly message = computed(() => {
    const ratio = this.correct() / this.total();
    if (ratio === 1) return 'Чудово! Усе правильно 🎉';
    if (ratio >= 0.7) return 'Добре! Ще трохи — і буде ідеально.';
    return 'Спробуй ще раз — у тебе вийде!';
  });
}
