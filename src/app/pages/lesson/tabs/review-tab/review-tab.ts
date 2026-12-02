import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BlockList } from '../../../../blocks/block-list/block-list';
import { Block, allGrammarPractice } from '../../../../core/models/lesson.model';
import { pickRandom } from '../../../../core/utils/random';
import { Flashcard } from '../../../../shared/flashcard/flashcard';
import { LessonStore } from '../../lesson.store';

const AUTO_REVIEW_TASKS = 5;

type ReviewMode = 'custom' | 'first' | 'loading' | 'auto' | 'missing';

@Component({
  selector: 'app-review-tab',
  imports: [BlockList, Flashcard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './review-tab.html',
  styleUrl: './review-tab.css',
})
export class ReviewTab {
  protected readonly store = inject(LessonStore);

  protected readonly mode = computed<ReviewMode>(() => {
    const lesson = this.store.lesson();
    if (lesson?.review?.length) return 'custom';
    if (!lesson?.previousLessonId) return 'first';
    if (this.store.previousLoading()) return 'loading';
    return this.store.previous() ? 'auto' : 'missing';
  });

  protected readonly customBlocks = computed(() => this.store.lesson()?.review ?? []);

  /** Рахується один раз на завантажений попередній урок, тож не перемішується при кожному рендері. */
  protected readonly autoBlocks = computed<Block[]>(() => {
    const prev = this.store.previous();
    if (!prev) return [];
    const tasks = [...allGrammarPractice(prev.grammar), ...prev.vocabulary.practice].filter(
      (b) => b.type !== 'theory',
    );
    return pickRandom(tasks, AUTO_REVIEW_TASKS);
  });

  protected readonly previousWords = computed(() => this.store.previous()?.vocabulary.words ?? []);
}
