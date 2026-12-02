export interface LessonTab {
  path: string;
  label: string;
  /** Зберігати ?topic=… при переході (вкладки граматики). */
  keepTopic?: boolean;
}

export const LESSON_TABS: readonly LessonTab[] = [
  { path: 'review', label: 'Повторення' },
  { path: 'grammar', label: 'Граматика', keepTopic: true },
  { path: 'grammar-practice', label: 'Граматика: тести', keepTopic: true },
  { path: 'vocabulary', label: 'Вокабуляр' },
  { path: 'vocab-practice', label: 'Вокабуляр: тести' },
  { path: 'flashcards', label: 'Флешкартки' },
];
