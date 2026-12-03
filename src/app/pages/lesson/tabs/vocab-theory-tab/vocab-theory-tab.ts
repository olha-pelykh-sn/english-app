import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BlockList } from '../../../../blocks/block-list/block-list';
import { WordCard } from '../../../../shared/word-card/word-card';
import { LessonStore } from '../../lesson.store';

@Component({
  selector: 'app-vocab-theory-tab',
  imports: [WordCard, BlockList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="word-grid">
      @for (word of words(); track word.en) {
        <app-word-card [word]="word" />
      } @empty {
        <p class="muted">У цьому уроці немає нових слів.</p>
      }
    </div>

    @if (notes().length) {
      <h2 class="section-title">Додатково</h2>
      <app-block-list [blocks]="notes()" />
    }
  `,
  styles: `
    .word-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
    }
    .section-title {
      margin-top: 32px;
    }
  `,
})
export class VocabTheoryTab {
  private readonly store = inject(LessonStore);
  protected readonly words = computed(() => this.store.lesson()?.vocabulary?.words ?? []);
  protected readonly notes = computed(() => this.store.lesson()?.vocabulary?.notes ?? []);
}
