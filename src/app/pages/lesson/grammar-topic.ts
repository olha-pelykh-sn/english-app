import { Signal, computed } from '@angular/core';
import { GrammarTopic, grammarPracticeTopics, grammarTopics } from '../../core/models/lesson.model';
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
    if (!lesson?.grammar) return [];
    return forPractice ? grammarPracticeTopics(lesson.grammar) : grammarTopics(lesson.grammar);
  });
  const active = computed<GrammarTopic | undefined>(() => {
    const list = topics();
    return list.find((t) => t.id === topicId()) ?? list[0];
  });
  return { topics, active };
}
