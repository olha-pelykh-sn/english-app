import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Guide, GuideMeta, Lesson, LessonMeta } from '../models/lesson.model';

@Injectable({ providedIn: 'root' })
export class LessonService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<LessonMeta[]> {
    return this.http.get<LessonMeta[]>('lessons/index.json');
  }

  getById(id: string): Observable<Lesson> {
    return this.http.get<Lesson>(`lessons/${encodeURIComponent(id)}.json`);
  }

  getGuides(): Observable<GuideMeta[]> {
    return this.http.get<GuideMeta[]>('guides/index.json');
  }

  getGuide(id: string): Observable<Guide> {
    return this.http.get<Guide>(`guides/${encodeURIComponent(id)}.json`);
  }
}
