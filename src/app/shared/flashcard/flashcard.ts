import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
import { Word } from '../../core/models/lesson.model';
import { SpeakButton } from '../speak-button/speak-button';

export type FlashcardSide = 'en' | 'uk';

@Component({
  selector: 'app-flashcard',
  imports: [SpeakButton, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './flashcard.html',
  styleUrl: './flashcard.css',
  host: { '[class.mini]': 'mini()' },
})
export class Flashcard {
  readonly word = input.required<Word>();
  /** Яка мова на лицьовій стороні. */
  readonly front = input<FlashcardSide>('en');
  /** Маленька картка (для вкладки «Повторення»). */
  readonly mini = input(false);

  /** Скидається на лицьову сторону, коли змінюється слово або режим EN/UA. */
  protected readonly flipped = linkedSignal(() => {
    this.word();
    this.front();
    return false;
  });

  protected flip(): void {
    this.flipped.update((f) => !f);
  }
}
