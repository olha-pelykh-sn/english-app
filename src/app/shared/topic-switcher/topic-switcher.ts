import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GrammarTopic } from '../../core/models/lesson.model';

/**
 * Перемикач підсекцій граматики у вигляді вкладок із лінією під активною.
 *
 * - Прилипає до верху екрана, тож завжди під рукою.
 * - Вибір пишеться в URL (?topic=<id>) з replaceUrl: посилання й F5 працюють,
 *   але історія браузера не засмічується.
 * - Екран не стрибає: якщо учень прокрутив униз і перемикає тему, нова тема
 *   показується з початку одразу під перемикачем, а не з верху сторінки.
 *   Очікується, що одразу після перемикача йде блок із панелями тем (.topic-panels).
 */
@Component({
  selector: 'app-topic-switcher',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="topics" role="tablist" aria-label="Теми граматики">
      @for (topic of topics(); track topic.id) {
        <a
          class="topic"
          role="tab"
          [class.topic--active]="topic.id === activeId()"
          [attr.aria-selected]="topic.id === activeId()"
          [routerLink]="[]"
          [queryParams]="{ topic: topic.id }"
          queryParamsHandling="merge"
          [replaceUrl]="true"
          (click)="keepInView()"
        >
          {{ topic.title }}
        </a>
      }
    </nav>
  `,
  styles: `
    :host {
      display: block;
      position: sticky;
      top: 8px;
      z-index: 5;
      margin-bottom: 24px;
    }
    .topics {
      display: flex;
      gap: 4px;
      padding: 0 8px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow);
      overflow-x: auto;
      scrollbar-width: none;
    }
    .topic {
      position: relative;
      /* вкладки ділять усю ширину порівну, текст по центру */
      flex: 1 0 0;
      min-width: max-content;
      text-align: center;
      padding: 14px 18px;
      color: var(--text);
      text-decoration: none;
      font-weight: 600;
      white-space: nowrap;
      transition: color 0.15s;
    }
    .topic::after {
      content: '';
      position: absolute;
      left: 14px;
      right: 14px;
      bottom: 6px;
      height: 3px;
      border-radius: 3px;
      background: var(--primary);
      transform: scaleX(0);
      transition: transform 0.2s ease;
    }
    .topic:hover {
      color: var(--primary);
    }
    .topic--active::after {
      transform: scaleX(1);
    }
  `,
})
export class TopicSwitcher {
  readonly topics = input.required<readonly GrammarTopic[]>();
  readonly activeId = input.required<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Якщо початок панелей уже прокручено під перемикач — підкрутити так, щоб нова тема починалась одразу під ним. */
  protected keepInView(): void {
    const panels = this.host.nextElementSibling;
    if (!panels) return;
    const switcherBottom = this.host.getBoundingClientRect().bottom;
    const panelsTop = panels.getBoundingClientRect().top;
    const gap = 16;
    if (panelsTop < switcherBottom + gap) {
      window.scrollTo({ top: window.scrollY + panelsTop - switcherBottom - gap, behavior: 'instant' });
    }
  }
}
