import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListeningBlock as ListeningBlockData } from '../../core/models/lesson.model';

/**
 * Плеєр + вкладені питання. Самі питання block-list передає через <ng-content>
 * (рекурсивний app-block-list), тож зіставлення type → компонент лишається тільки в block-list,
 * а відповіді вкладених питань рахуються в загальному підсумку.
 */
@Component({
  selector: 'app-listening-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card listening">
      <p class="listening-title"><span class="pill">🎧 Listening</span> Послухай і дай відповіді</p>
      <audio class="audio" controls preload="none" [src]="block().audio">
        Ваш браузер не підтримує аудіо.
      </audio>
      <div class="listening-questions">
        <ng-content />
      </div>
    </div>
  `,
  styles: `
    .listening {
      background: var(--accent-soft);
      border-color: var(--accent-soft-2);
    }
    .listening-title {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin: 0 0 14px;
      font-weight: 700;
      font-size: 1.1rem;
    }
    .audio {
      width: 100%;
      margin-bottom: 16px;
    }
  `,
})
export class ListeningBlock {
  readonly block = input.required<ListeningBlockData>();
}
