import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BlockList } from '../../../../blocks/block-list/block-list';
import { WordCard } from '../../../../shared/word-card/word-card';
import { LessonStore } from '../../lesson.store';

@Component({
  selector: 'app-vocab-theory-tab',
  imports: [WordCard, BlockList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (words().length) {
      <!-- Список слів можна згорнути, щоб одразу перейти до теорії нижче. -->
      <details class="words" open>
        <summary class="words-toggle">
          <h2 class="words-title">Слова <span class="words-count">{{ words().length }}</span></h2>
          <span class="words-hint" aria-hidden="true"></span>
        </summary>
        <div class="word-grid">
          @for (word of words(); track word.en) {
            <app-word-card [word]="word" />
          }
        </div>
      </details>
    } @else {
      <p class="muted">У цьому уроці немає нових слів.</p>
    }

    @if (notes().length) {
      <h2 class="section-title">Додатково</h2>
      <app-block-list [blocks]="notes()" />
    }
  `,
  styles: `
    .words-toggle {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
      cursor: pointer;
      list-style: none;
      user-select: none;
    }
    .words-toggle::-webkit-details-marker {
      display: none;
    }
    .words-toggle:hover .words-hint {
      text-decoration: underline;
    }
    .words-toggle:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }
    .words-title {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .words-count {
      padding: 1px 10px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--primary);
      font-size: 0.9rem;
    }
    .words-hint {
      color: var(--primary);
      font-weight: 700;
      font-size: 0.95rem;
      white-space: nowrap;
    }
    .words-hint::after {
      content: 'Згорнути ▲';
    }
    .words:not([open]) .words-hint::after {
      content: 'Розгорнути ▼';
    }
    .words:not([open]) .words-toggle {
      margin-bottom: 0;
    }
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
