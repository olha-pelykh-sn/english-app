import { ChangeDetectionStrategy, Component, SecurityContext, computed, inject, input } from '@angular/core';
import { Location } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { marked } from 'marked';
import { TheoryBlock as TheoryBlockData } from '../../core/models/lesson.model';
import { TheoryLanguageService } from '../../core/services/theory-language.service';

/**
 * <abbr title="переклад">фраза</abbr> у markdown → підказка, що з'являється при наведенні (або тапі).
 * title міняємо на data-tip, щоб не вилазила ще й стандартна підказка браузера;
 * tabindex — щоб підказку можна було відкрити з клавіатури й дотиком на телефоні.
 */
function withTooltips(html: string): string {
  return html.replace(/<abbr title="([^"]*)">/g, '<abbr class="tip" tabindex="0" data-tip="$1">');
}

@Component({
  selector: 'app-theory-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(click)': 'onClick($event)' },
  template: `
    <article class="card theory">
      <div class="markdown" [attr.lang]="isEnglish() ? 'en' : null" [innerHTML]="html()"></div>
      @if (block().image; as image) {
        <img class="theory-image" [src]="image" alt="" loading="lazy" />
      }
    </article>
  `,
  styles: `
    .markdown:empty {
      display: none;
    }
    .theory-image {
      /* Ширину задає сам файл (width у SVG); ширші за картку стискаються до її ширини. */
      display: block;
      max-width: 100%;
      height: auto;
      margin: 12px auto 0;
    }
    .markdown:empty + .theory-image {
      margin-top: 0;
      border-radius: var(--radius);
    }
  `,
})
export class TheoryBlock {
  readonly block = input.required<TheoryBlockData>();

  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly language = inject(TheoryLanguageService);

  /** Англійська версія, якщо її обрано й вона є; інакше — основний текст. */
  protected readonly isEnglish = computed(() => this.language.lang() === 'en' && !!this.block().en);

  /**
   * Посилання на сторінки сайту в markdown пишуться від кореня: [текст](/guide/stative-verbs).
   * Сайт може жити в підпапці (GitHub Pages: /<репо>/), тож до href додаємо base href —
   * інакше «відкрити в новій вкладці» вело б на корінь домену.
   */
  protected readonly html = computed(() => {
    const raw = marked.parse(this.isEnglish() ? this.block().en! : this.block().markdown, { async: false, gfm: true, breaks: true }) as string;
    const html = raw.replace(/href="(\/(?!\/)[^"]*)"/g, (_, path: string) => `href="${this.location.prepareExternalUrl(path)}"`);
    // Спершу звичайна санітизація, потім лише одна відома заміна, тож довіряти результату безпечно.
    const safe = this.sanitizer.sanitize(SecurityContext.HTML, html) ?? '';
    return this.sanitizer.bypassSecurityTrustHtml(withTooltips(safe));
  });

  /** Посилання з markdown на сторінки сайту ([текст](/guide/stative-verbs)) — через роутер, без перезавантаження. */
  protected onClick(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest('a');
    const href = link?.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('//')) return;
    event.preventDefault();
    // href уже з base href (/<репо>/guide/…) — роутеру потрібен шлях без нього
    void this.router.navigateByUrl(this.location.normalize(href));
  }
}
