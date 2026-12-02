import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { GuideMeta, LessonMeta } from '../../core/models/lesson.model';
import { LessonService } from '../../core/services/lesson.service';

type HomeState = { status: 'loading' } | { status: 'error' } | { status: 'ok'; lessons: LessonMeta[] };

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly lessonService = inject(LessonService);

  protected readonly state = toSignal(
    this.lessonService
      .getAll()
      .pipe(
        map((lessons): HomeState => ({ status: 'ok', lessons })),
        catchError(() => of<HomeState>({ status: 'error' })),
      ),
    { initialValue: { status: 'loading' } as HomeState },
  );

  /** Довідники — необов'язкові: якщо guides/index.json немає, секція просто не показується. */
  protected readonly guides = toSignal(
    this.lessonService.getGuides().pipe(catchError(() => of<GuideMeta[]>([]))),
    { initialValue: [] as GuideMeta[] },
  );
}
