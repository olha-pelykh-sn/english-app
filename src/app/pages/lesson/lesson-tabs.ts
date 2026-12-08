import { LessonKind } from '../../core/models/lesson.model';

export interface LessonTab {
  path: string;
  label: string;
  /** Зберігати ?topic=… при переході (вкладки граматики). */
  keepTopic?: boolean;
}

/** Вкладки уроку залежно від його типу. Перша — та, що відкривається за /lesson/:id. */
export const LESSON_TABS: Readonly<Record<LessonKind, readonly LessonTab[]>> = {
  grammar: [
    { path: 'grammar', label: 'Граматика', keepTopic: true },
    { path: 'grammar-practice', label: 'Граматика: тести', keepTopic: true },
  ],
  vocabulary: [
    { path: 'vocabulary', label: 'Вокабуляр' },
    { path: 'vocab-practice', label: 'Вокабуляр: тести' },
    { path: 'flashcards', label: 'Флешкартки' },
  ],
  phrasal: [
    { path: 'phrases', label: 'Фрази', keepTopic: true },
    { path: 'phrases-practice', label: 'Фрази: тести', keepTopic: true },
  ],
};

/** Остання вкладка будь-якого уроку — лише якщо в JSON є homework. */
export const HOMEWORK_TAB: LessonTab = { path: 'homework', label: 'Homework' };

export const LESSON_KIND_LABEL: Readonly<Record<LessonKind, string>> = {
  grammar: 'Граматика',
  vocabulary: 'Вокабуляр',
  phrasal: 'Phrasal verbs',
};
