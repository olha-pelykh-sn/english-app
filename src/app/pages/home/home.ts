import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { GuideMeta, LessonKind, LessonMeta } from '../../core/models/lesson.model';
import { LessonService } from '../../core/services/lesson.service';
import { LESSON_KIND_LABEL } from '../lesson/lesson-tabs';

type HomeState = { status: 'loading' } | { status: 'error' } | { status: 'ok'; lessons: LessonMeta[] };

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  /** ?kind=vocabulary / ?kind=phrasal з URL; будь-що інше → граматика */
  readonly kind = input<string>();

  protected readonly kinds: readonly LessonKind[] = ['grammar', 'vocabulary', 'phrasal'];
  protected readonly kindLabel = LESSON_KIND_LABEL;
  protected readonly activeKind = computed<LessonKind>(() => {
    const kind = this.kind();
    return kind === 'vocabulary' || kind === 'phrasal' ? kind : 'grammar';
  });

  private readonly lessonService = inject(LessonService);

  protected readonly state = toSignal(
    this.lessonService.getAll().pipe(
      map((lessons): HomeState => ({ status: 'ok', lessons })),
      catchError(() => of<HomeState>({ status: 'error' })),
    ),
    { initialValue: { status: 'loading' } as HomeState },
  );

  /** Уроки обраної вкладки */
  protected readonly lessons = computed(() => {
    const s = this.state();
    return s.status === 'ok' ? s.lessons.filter((l) => l.kind === this.activeKind()) : [];
  });

  /** Довідники — необов'язкові: якщо guides/index.json немає, секція просто не показується. */
  protected readonly guides = toSignal(
    this.lessonService.getGuides().pipe(catchError(() => of<GuideMeta[]>([]))),
    { initialValue: [] as GuideMeta[] },
  );
}
