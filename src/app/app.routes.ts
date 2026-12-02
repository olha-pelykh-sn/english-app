import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Уроки англійської',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'lesson/:id',
    loadComponent: () =>
      import('./pages/lesson/lesson-layout/lesson-layout').then((m) => m.LessonLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'review' },
      {
        path: 'review',
        loadComponent: () =>
          import('./pages/lesson/tabs/review-tab/review-tab').then((m) => m.ReviewTab),
      },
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
      { path: '**', redirectTo: 'review' },
    ],
  },
  {
    path: 'guide/:id',
    loadComponent: () => import('./pages/guide/guide-page').then((m) => m.GuidePage),
  },
  { path: '**', redirectTo: '' },
];
