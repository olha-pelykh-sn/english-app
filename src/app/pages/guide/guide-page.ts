import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  effect,
  inject,
  input,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { BlockList } from '../../blocks/block-list/block-list';
import { Guide, countGradable } from '../../core/models/lesson.model';
import { LessonService } from '../../core/services/lesson.service';

type GuideState = { status: 'loading' } | { status: 'error' } | { status: 'ok'; guide: Guide };

/** /guide/:id — довідник з public/guides/<id>.json: теорія, потім тести. */
@Component({
  selector: 'app-guide-page',
  imports: [RouterLink, BlockList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="/" class="back-link">← Усі уроки</a>

    @let s = state();
    @if (s.status === 'loading') {
      <p class="muted">Завантаження…</p>
    } @else if (s.status === 'error') {
      <p class="message message--error">Не вдалося завантажити довідник «{{ id() }}».</p>
    } @else {
      @let guide = s.guide;
      <p class="eyebrow">
        Grammar guide
        @if (taskCount(guide); as n) {
          <span class="pill pill--venice">{{ n }} завдань</span>
        }
      </p>
      <h1 class="guide-title">{{ guide.title }}</h1>
      @if (guide.subtitle) {
        <p class="guide-subtitle">{{ guide.subtitle }}</p>
      }

      <app-block-list [blocks]="guide.theory" [showScore]="false" />

      @if (guide.practice.length) {
        <h2 class="practice-title">Перевір себе</h2>
        <app-block-list [blocks]="guide.practice" />
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .back-link {
      display: inline-block;
      margin-bottom: 18px;
      color: var(--muted);
      text-decoration: none;
      font-weight: 600;
    }
    .back-link:hover {
      color: var(--primary);
    }
    .guide-title {
      margin: 0 0 8px;
    }
    .guide-subtitle {
      margin: 0 0 28px;
      color: var(--muted);
      font-size: 1.1rem;
    }
    .practice-title {
      margin: 40px 0 16px;
      padding-top: 24px;
      border-top: 4px solid transparent;
      border-image: linear-gradient(90deg, var(--primary) 0 70%, var(--shine) 70% 100%) 1;
    }
  `,
})
export class GuidePage {
  /** :id з URL */
  readonly id = input.required<string>();

  private readonly lessons = inject(LessonService);

  protected readonly state = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        this.lessons.getGuide(id).pipe(
          map((guide): GuideState => ({ status: 'ok', guide })),
          catchError(() => of<GuideState>({ status: 'error' })),
          startWith<GuideState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as GuideState },
  );

  protected taskCount(guide: Guide): number {
    return countGradable(guide.practice);
  }

  constructor() {
    // Перехід за посиланням з середини уроку: довідник відкриваємо з початку.
    afterNextRender(() => window.scrollTo({ top: 0 }));

    const title = inject(Title);
    effect(() => {
      const s = this.state();
      if (s.status === 'ok') title.setTitle(s.guide.title);
    });
  }
}
