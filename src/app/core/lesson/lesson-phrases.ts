import { InjectionToken, Signal, signal } from '@angular/core';
import { Block, Lesson, grammarTopics } from '../models/lesson.model';

/**
 * Фрази поточного уроку (take a back seat, take the lead…) для перевірки перекладу з ШІ.
 * Надає LessonLayout; поза уроком (довідники) — порожній список.
 */
export const LESSON_PHRASES = new InjectionToken<Signal<readonly string[]>>('LESSON_PHRASES', {
  factory: () => signal([]),
});

/** Нумерована фраза в теорії: `**1\. <abbr title="…">Take a nap</abbr>** — …` */
const NUMBERED_PHRASE = /\*\*\d+\\.\s*(.+?)\*\*/g;

/**
 * Усі фрази з теорії уроку з фразами (kind: "phrasal"), у порядку появи й без повторів.
 * «Take the lead / Take the initiative» — дві фрази. В інших уроках фраз немає.
 */
export function lessonPhrases(lesson: Lesson | null): string[] {
  const phrases = lesson?.phrases;
  if (!phrases) return [];
  const blocks: Block[] = [
    ...grammarTopics(phrases).flatMap((t) => t.theory),
    ...(phrases.shared?.theory ?? []),
  ];
  const found = new Map<string, string>();
  for (const block of blocks) {
    if (block.type !== 'theory') continue;
    for (const match of block.markdown.matchAll(NUMBERED_PHRASE)) {
      const text = match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      for (const phrase of text.split(/\s+\/\s+/)) {
        const key = phrase.toLowerCase();
        if (phrase && !found.has(key)) found.set(key, phrase);
      }
    }
  }
  return [...found.values()];
}
