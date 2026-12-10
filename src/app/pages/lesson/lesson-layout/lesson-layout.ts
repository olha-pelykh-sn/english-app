import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import {
  allGrammarPractice,
  countGradable,
  hasEnglishTheory,
  lessonTopics,
} from '../../../core/models/lesson.model';
import { LangSwitch } from '../../../shared/lang-switch/lang-switch';
import { LESSON_PHRASES, lessonPhrases } from '../../../core/lesson/lesson-phrases';
import { LessonStore } from '../lesson.store';
import { HOMEWORK_TAB, LESSON_KIND_LABEL, LESSON_TABS } from '../lesson-tabs';

@Component({
  selector: 'app-lesson-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LangSwitch],
  providers: [
    LessonStore,
    {
      provide: LESSON_PHRASES,
      useFactory: () => {
        const store = inject(LessonStore);
        return computed(() => lessonPhrases(store.lesson()));
      },
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lesson-layout.html',
  styleUrl: './lesson-layout.css',
})
export class LessonLayout {
  /** :id з роуту (withComponentInputBinding) */
  readonly id = input.required<string>();

  protected readonly store = inject(LessonStore);
  protected readonly kindLabel = LESSON_KIND_LABEL;
  private readonly title = inject(Title);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly tabs = computed(() => {
    const lesson = this.store.lesson();
    if (!lesson) return [];
    const tabs = LESSON_TABS[lesson.kind];
    return lesson.homework?.length ? [...tabs, HOMEWORK_TAB] : tabs;
  });

  protected readonly wordCount = computed(() => this.store.lesson()?.vocabulary?.words.length ?? 0);

  protected readonly taskCount = computed(() => {
    const lesson = this.store.lesson();
    if (!lesson) return 0;
    const topics = lessonTopics(lesson);
    const grammar = topics ? countGradable(allGrammarPractice(topics)) : 0;
    return (
      grammar +
      countGradable(lesson.vocabulary?.practice ?? []) +
      countGradable(lesson.homework ?? [])
    );
  });

  /** 1 слово, 2 слова, 5 слів — українське відмінювання після числа. */
  protected plural(n: number, one: string, few: string, many: string): string {
    const d = n % 10;
    const dd = n % 100;
    if (d === 1 && dd !== 11) return one;
    if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return few;
    return many;
  }

  /** Поточна адреса — щоб після кожної навігації перевіряти, чи вкладка підходить уроку. */
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  /** УКР / ENG — у рядку вкладок, лише на вкладці теорії і якщо в уроці є англійська версія (поле en). */
  protected readonly showLangSwitch = computed(() => {
    this.url();
    const lesson = this.store.lesson();
    const topics = lesson && lessonTopics(lesson);
    if (!topics || !hasEnglishTheory(topics)) return false;
    const current = this.route.firstChild?.snapshot.url[0]?.path;
    return current === 'grammar' || current === 'phrases';
  });

  constructor() {
    // /lesson/:id, невідома вкладка або вкладка іншого типу уроку → перша вкладка цього уроку
    effect(() => {
      this.url();
      const tabs = this.tabs();
      if (!tabs.length) return;
      const current = this.route.firstChild?.snapshot.url[0]?.path;
      if (tabs.some((t) => t.path === current)) return;
      untracked(() =>
        this.router.navigate([tabs[0].path], {
          relativeTo: this.route,
          replaceUrl: true,
          queryParamsHandling: 'preserve',
        }),
      );
    });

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
