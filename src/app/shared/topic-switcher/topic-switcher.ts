import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { GrammarTopic } from '../../core/models/lesson.model';

/** На скільки пікселів треба зсунути мишку, щоб натискання стало перетягуванням, а не кліком. */
const DRAG_THRESHOLD = 5;

/**
 * Перемикач підсекцій граматики у вигляді вкладок із лінією під активною.
 *
 * - Прилипає до верху екрана, тож завжди під рукою.
 * - Усі теми в один рядок. Якщо не влазять, рядок прокручується: на телефоні пальцем,
 *   на комп'ютері — затиснувши мишку й потягнувши вбік. Вибрана тема сама прокручується в поле зору.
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
    <nav
      #strip
      class="topics"
      role="tablist"
      aria-label="Теми граматики"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
    >
      @for (topic of topics(); track topic.id) {
        <a
          class="topic"
          role="tab"
          draggable="false"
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
      user-select: none;
    }
    .topics::-webkit-scrollbar {
      display: none;
    }
    .topics--dragging,
    .topics--dragging .topic {
      cursor: grabbing;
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly strip = viewChild.required<ElementRef<HTMLElement>>('strip');

  /** Перетягування мишкою: звідки почали і чи вже рухаємо рядок. */
  private drag: { pointerId: number; startX: number; startScroll: number; moved: boolean } | null = null;
  /** Після перетягування наступний клік по вкладці не має перемикати тему. */
  private suppressClick = false;

  constructor() {
    // Клік ловимо на етапі capture, раніше за routerLink, щоб відпускання мишки після перетягування не відкривало тему.
    afterNextRender(() => {
      const el = this.strip().nativeElement;
      const onClick = (e: MouseEvent) => {
        if (!this.suppressClick) return;
        this.suppressClick = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      };
      el.addEventListener('click', onClick, true);
      this.destroyRef.onDestroy(() => el.removeEventListener('click', onClick, true));
    });

    // Вибрана тема завжди видна в рядку (наприклад, остання після переходу за посиланням).
    afterRenderEffect(() => {
      const index = this.topics().findIndex((t) => t.id === this.activeId());
      this.revealTab(index, 'smooth');
      // Поки вантажиться шрифт, вкладки вужчі — після нього перевіряємо ще раз.
      document.fonts?.ready.then(() => this.revealTab(index, 'instant'));
    });
  }

  /** Прокрутити рядок так, щоб вкладка з цим індексом була видна повністю. */
  private revealTab(index: number, behavior: ScrollBehavior): void {
    const el = this.strip().nativeElement;
    const tab = el.children[index] as HTMLElement | undefined;
    if (!tab) return;
    const strip = el.getBoundingClientRect();
    const rect = tab.getBoundingClientRect();
    const pad = 8;
    if (rect.left < strip.left) {
      el.scrollTo({ left: el.scrollLeft + rect.left - strip.left - pad, behavior });
    } else if (rect.right > strip.right) {
      el.scrollTo({ left: el.scrollLeft + rect.right - strip.right + pad, behavior });
    }
  }

  protected onPointerDown(e: PointerEvent): void {
    // Пальцем рядок і так гортається сам; тягнемо лише лівою кнопкою миші.
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = this.strip().nativeElement;
    if (el.scrollWidth <= el.clientWidth) return;
    this.drag = { pointerId: e.pointerId, startX: e.clientX, startScroll: el.scrollLeft, moved: false };
  }

  protected onPointerMove(e: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const el = this.strip().nativeElement;
    const dx = e.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      drag.moved = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add('topics--dragging');
    }
    el.scrollLeft = drag.startScroll - dx;
  }

  protected onPointerUp(e: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.pointerId !== e.pointerId) return;
    this.drag = null;
    if (!drag.moved) return;
    const el = this.strip().nativeElement;
    el.classList.remove('topics--dragging');
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    this.suppressClick = e.type === 'pointerup';
    // Якщо після перетягування клік не прийде (відпустили поза вкладкою), не блокуємо наступний справжній.
    setTimeout(() => (this.suppressClick = false));
  }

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
