import { Signal, computed } from '@angular/core';
import { GrammarTopic, grammarPracticeTopics, grammarTopics, lessonTopics } from '../../core/models/lesson.model';
import { LessonStore } from './lesson.store';

/**
 * Теми граматики поточного уроку + активна тема за ?topic=<id>.
 * Невідомий або відсутній id → перша тема.
 * forPractice: додати підвкладку зі спільними тестами (grammar.shared.practice).
 */
export function selectGrammarTopic(
  store: LessonStore,
  topicId: Signal<string | undefined>,
  forPractice = false,
) {
  const topics = computed<GrammarTopic[]>(() => {
    const lesson = store.lesson();
    const grammar = lesson && lessonTopics(lesson);
    if (!grammar) return [];
    return forPractice ? grammarPracticeTopics(grammar) : grammarTopics(grammar);
  });
  const active = computed<GrammarTopic | undefined>(() => {
    const list = topics();
    return list.find((t) => t.id === topicId()) ?? list[0];
  });
  return { topics, active };
}
