import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Уроки англійської',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  // Старі адреси (до поділу на граматику й вокабуляр) ведуть на нові.
  { path: 'lesson/lesson-03', redirectTo: 'lesson/grammar-01' },
  { path: 'lesson/lesson-03/:tab', redirectTo: 'lesson/grammar-01/:tab' },
  { path: 'lesson/lesson-04', redirectTo: 'lesson/grammar-02' },
  { path: 'lesson/lesson-04/:tab', redirectTo: 'lesson/grammar-02/:tab' },
  { path: 'lesson/lesson-01', redirectTo: '' },
  { path: 'lesson/lesson-01/:tab', redirectTo: '' },
  { path: 'lesson/lesson-02', redirectTo: '' },
  { path: 'lesson/lesson-02/:tab', redirectTo: '' },
  {
    path: 'lesson/:id',
    loadComponent: () =>
      import('./pages/lesson/lesson-layout/lesson-layout').then((m) => m.LessonLayout),
    children: [
      // Яку вкладку відкрити, залежить від типу уроку — його знаємо лише після завантаження JSON,
      // тож '' і невідомі адреси порожні, а LessonLayout перенаправляє на першу вкладку уроку.
      { path: '', pathMatch: 'full', children: [] },
      {
        path: 'grammar',
        loadComponent: () =>
          import('./pages/lesson/tabs/grammar-theory-tab/grammar-theory-tab').then(
            (m) => m.GrammarTheoryTab,
          ),
      },
      {
        path: 'grammar-practice',
        data: { section: 'grammar' },
        loadComponent: () =>
          import('./pages/lesson/tabs/practice-tab/practice-tab').then((m) => m.PracticeTab),
      },
      // Урок з фразами (kind: 'phrasal') — ті самі вкладки з темами, що й граматика.
      {
        path: 'phrases',
        loadComponent: () =>
          import('./pages/lesson/tabs/grammar-theory-tab/grammar-theory-tab').then(
            (m) => m.GrammarTheoryTab,
          ),
      },
      {
        path: 'phrases-practice',
        data: { section: 'grammar' },
        loadComponent: () =>
          import('./pages/lesson/tabs/practice-tab/practice-tab').then((m) => m.PracticeTab),
      },
      {
        path: 'vocabulary',
        loadComponent: () =>
          import('./pages/lesson/tabs/vocab-theory-tab/vocab-theory-tab').then(
            (m) => m.VocabTheoryTab,
          ),
      },
      {
        path: 'vocab-practice',
        data: { section: 'vocabulary' },
        loadComponent: () =>
          import('./pages/lesson/tabs/practice-tab/practice-tab').then((m) => m.PracticeTab),
      },
      {
        path: 'flashcards',
        loadComponent: () =>
          import('./pages/lesson/tabs/flashcards-tab/flashcards-tab').then((m) => m.FlashcardsTab),
      },
      {
        path: 'homework',
        data: { section: 'homework' },
        loadComponent: () =>
          import('./pages/lesson/tabs/practice-tab/practice-tab').then((m) => m.PracticeTab),
      },
      { path: '**', children: [] },
    ],
  },
  {
    path: 'guide/:id',
    loadComponent: () => import('./pages/guide/guide-page').then((m) => m.GuidePage),
  },
  { path: '**', redirectTo: '' },
];
