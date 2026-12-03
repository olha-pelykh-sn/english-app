import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { shuffle } from '../../../../core/utils/random';
import { Flashcard, FlashcardSide } from '../../../../shared/flashcard/flashcard';
import { LessonStore } from '../../lesson.store';

@Component({
  selector: 'app-flashcards-tab',
  imports: [Flashcard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.arrowleft)': 'prev()',
    '(document:keydown.arrowright)': 'next()',
  },
  templateUrl: './flashcards-tab.html',
  styleUrl: './flashcards-tab.css',
})
export class FlashcardsTab {
  private readonly store = inject(LessonStore);

  protected readonly deck = linkedSignal(() => this.store.lesson()?.vocabulary?.words ?? []);
  protected readonly index = linkedSignal({ source: this.deck, computation: () => 0 });
  protected readonly front = signal<FlashcardSide>('en');
  protected readonly current = computed(() => this.deck()[this.index()]);

  protected prev(): void {
    const n = this.deck().length;
    if (n) this.index.update((i) => (i - 1 + n) % n);
  }

  protected next(): void {
    const n = this.deck().length;
    if (n) this.index.update((i) => (i + 1) % n);
  }

  protected shuffle(): void {
    this.deck.update((words) => shuffle(words));
  }

  protected setFront(side: FlashcardSide): void {
    this.front.set(side);
  }
}
