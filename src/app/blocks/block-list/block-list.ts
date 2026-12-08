import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { Block, countGradable } from '../../core/models/lesson.model';
import { ScoreSummary } from '../../shared/score-summary/score-summary';
import { ChoiceBlock } from '../choice-block/choice-block';
import { InputBlock } from '../input-block/input-block';
import { ListeningBlock } from '../listening-block/listening-block';
import { TheoryBlock } from '../theory-block/theory-block';
import { WritingBlock } from '../writing-block/writing-block';

/** Завдання під цим заголовком — переклад: неправильну за ключем відповідь ще перевіряє ШІ. */
const TRANSLATE_HEADING = /translate into english/i;

/**
 * Єдине місце, де тип блоку зіставляється з компонентом.
 * Новий тип вправи = варіант у Block + компонент + один @case нижче.
 */
@Component({
  selector: 'app-block-list',
  imports: [TheoryBlock, ChoiceBlock, InputBlock, ListeningBlock, WritingBlock, ScoreSummary],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './block-list.html',
  styleUrl: './block-list.css',
})
export class BlockList {
  readonly blocks = input.required<readonly Block[]>();
  /** Показувати «X з Y» + «Пройти ще раз» (якщо є що перевіряти). */
  readonly showScore = input(true);
  /** Ретранслює кожну відповідь вгору (для вкладених списків у listening). */
  readonly answered = output<boolean>();

  private readonly attempt = signal(0);

  /**
   * Нові об'єкти-обгортки на кожну зміну blocks або attempt → `track item`
   * змушує @for створити всі блок-компоненти заново (скидання стану).
   */
  protected readonly items = computed(() => {
    this.attempt();
    let translate = false;
    return this.blocks().map((block) => {
      if (block.type === 'heading') translate = TRANSLATE_HEADING.test(block.text);
      return { block, translate };
    });
  });

  protected readonly total = computed(() => countGradable(this.blocks()));
  protected readonly correct = linkedSignal({ source: this.items, computation: () => 0 });
  protected readonly answeredCount = linkedSignal({ source: this.items, computation: () => 0 });

  protected onAnswered(ok: boolean): void {
    this.answeredCount.update((n) => n + 1);
    if (ok) this.correct.update((n) => n + 1);
    this.answered.emit(ok);
  }

  protected retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
