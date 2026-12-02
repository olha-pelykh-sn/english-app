import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { marked } from 'marked';
import { TheoryBlock as TheoryBlockData } from '../../core/models/lesson.model';

@Component({
  selector: 'app-theory-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(click)': 'onClick($event)' },
  template: `
    <article class="card theory">
      <div class="markdown" [innerHTML]="html()"></div>
      @if (block().image; as image) {
        <img class="theory-image" [src]="image" alt="" loading="lazy" />
      }
    </article>
  `,
  styles: `
    .theory-image {
      display: block;
      max-width: min(100%, 520px);
      margin-top: 12px;
      border-radius: var(--radius);
    }
  `,
})
export class TheoryBlock {
  readonly block = input.required<TheoryBlockData>();
  protected readonly html = computed(
    () => marked.parse(this.block().markdown, { async: false, gfm: true, breaks: true }) as string,
  );

  private readonly router = inject(Router);

  /** Посилання з markdown на сторінки сайту ([текст](/guide/stative-verbs)) — через роутер, без перезавантаження. */
  protected onClick(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest('a');
    const href = link?.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('//')) return;
    event.preventDefault();
    void this.router.navigateByUrl(href);
  }
}
