import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { allGrammarPractice } from '../../../core/models/lesson.model';
import { LessonStore } from '../lesson.store';
import { LESSON_TABS } from '../lesson-tabs';

@Component({
  selector: 'app-lesson-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  providers: [LessonStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lesson-layout.html',
  styleUrl: './lesson-layout.css',
})
export class LessonLayout {
  /** :id з роуту (withComponentInputBinding) */
  readonly id = input.required<string>();

  protected readonly store = inject(LessonStore);
  protected readonly tabs = LESSON_TABS;
  private readonly title = inject(Title);

  protected readonly taskCount = computed(() => {
    const lesson = this.store.lesson();
    if (!lesson) return 0;
    return allGrammarPractice(lesson.grammar).length + lesson.vocabulary.practice.length;
  });

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => this.store.load(id));
    });
    effect(() => {
      const lesson = this.store.lesson();
      if (lesson) this.title.setTitle(`Урок ${lesson.number}: ${lesson.title}`);
    });
  }
}
