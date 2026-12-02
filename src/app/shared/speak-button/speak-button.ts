import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { SpeechService } from '../../core/services/speech.service';

@Component({
  selector: 'app-speak-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (speech.supported) {
      <button
        type="button"
        class="speak-btn"
        [attr.aria-label]="'Озвучити: ' + text()"
        [title]="'Озвучити: ' + text()"
        (click)="onClick($event)"
      >
        🔊
      </button>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    .speak-btn {
      border: none;
      background: var(--surface-2);
      border-radius: 999px;
      width: 36px;
      height: 36px;
      font-size: 1.05rem;
      cursor: pointer;
      padding: 0;
      line-height: 1;
    }
    .speak-btn:hover {
      background: var(--accent-soft);
    }
  `,
})
export class SpeakButton {
  readonly text = input.required<string>();
  protected readonly speech = inject(SpeechService);

  protected onClick(event: Event): void {
    event.stopPropagation(); // щоб клік не перевертав флешкартку
    this.speech.speak(this.text());
  }
}
