import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { Observable, Subscription, catchError, of, switchMap, tap } from 'rxjs';
import { Lesson } from '../../core/models/lesson.model';
import { LessonService } from '../../core/services/lesson.service';

/**
 * Стан одного уроку. Без providedIn: надається в providers компонента LessonLayout,
 * тож кожен урок має власний екземпляр. Вкладки отримують його через inject(LessonStore).
 */
@Injectable()
export class LessonStore {
  private readonly service = inject(LessonService);
  private sub?: Subscription;

  readonly lesson = signal<Lesson | null>(null);
  readonly previous = signal<Lesson | null>(null);
  readonly loading = signal(false);
  readonly previousLoading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  load(id: string): void {
    this.sub?.unsubscribe();
    this.lesson.set(null);
    this.previous.set(null);
    this.error.set(null);
    this.loading.set(true);
    this.previousLoading.set(false);

    this.sub = this.service
      .getById(id)
      .pipe(
        tap((lesson) => {
          this.lesson.set(lesson);
          this.loading.set(false);
        }),
        switchMap((lesson): Observable<Lesson | null> => {
          if (!lesson.previousLessonId) return of(null);
          this.previousLoading.set(true);
          return this.service.getById(lesson.previousLessonId).pipe(catchError(() => of(null)));
        }),
      )
      .subscribe({
        next: (previous) => {
          this.previous.set(previous);
          this.previousLoading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.error.set(`Урок «${id}» не знайдено.`);
        },
      });
  }
}
