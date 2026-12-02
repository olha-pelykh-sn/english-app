import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Word } from '../../core/models/lesson.model';
import { SpeakButton } from '../speak-button/speak-button';

@Component({
  selector: 'app-word-card',
  imports: [SpeakButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="word-card">
      @if (word().image; as image) {
        <img class="word-image" [src]="image" [alt]="word().en" loading="lazy" />
      }
      <div class="word-body">
        <div class="word-head">
          <span class="word-en">{{ word().en }}</span>
          <app-speak-button [text]="word().en" />
        </div>
        @if (word().transcription; as t) {
          <div class="word-transcription">{{ t }}</div>
        }
        <div class="word-uk">{{ word().uk }}</div>
        @if (word().example; as example) {
          <div class="word-example">
            <span>«{{ example }}»</span>
            <app-speak-button [text]="example" />
          </div>
        }
      </div>
    </article>
  `,
  styles: `
    .word-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      overflow: hidden;
      height: 100%;
      display: flex;
      flex-direction: column;
      padding: 10px;
    }
    .word-image {
      width: 100%;
      aspect-ratio: 4 / 3;
      object-fit: cover;
      border-radius: var(--radius-sm);
      background: var(--surface-2);
    }
    .word-body {
      padding: 12px 8px 6px;
      display: grid;
      gap: 6px;
    }
    .word-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .word-en {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--primary);
    }
    .word-transcription {
      justify-self: start;
      padding: 1px 10px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--primary);
      font-family: 'Segoe UI', 'Lucida Sans Unicode', sans-serif;
      font-size: 0.92rem;
    }
    .word-uk {
      font-size: 1.05rem;
      font-weight: 600;
    }
    .word-example {
      margin-top: 4px;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      background: var(--linen-soft);
      color: var(--text);
      font-size: 0.95rem;
      font-style: italic;
      display: flex;
      align-items: center;
      gap: 6px;
    }
  `,
})
export class WordCard {
  readonly word = input.required<Word>();
}
