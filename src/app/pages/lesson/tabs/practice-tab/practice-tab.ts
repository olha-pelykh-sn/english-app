import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { BlockList } from '../../../../blocks/block-list/block-list';
import { TopicSwitcher } from '../../../../shared/topic-switcher/topic-switcher';
import { selectGrammarTopic } from '../../grammar-topic';
import { LessonStore } from '../../lesson.store';

export type PracticeSection = 'grammar' | 'vocabulary' | 'homework';

/** Одна вкладка для «Граматика: тести», «Фрази: тести», «Вокабуляр: тести» і «Homework». section приходить з data роуту. */
@Component({
  selector: 'app-practice-tab',
  imports: [BlockList, TopicSwitcher],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (section() === 'grammar') {
      @if (active(); as current) {
        @if (topics().length > 1) {
          <app-topic-switcher [topics]="topics()" [activeId]="current.id" />
        }
        <!-- Усі теми на одній сторінці: при перемиканні відповіді й підсумок кожної теми зберігаються. -->
        <div class="topic-panels">
          @for (topic of topics(); track topic.id) {
            <div
              class="topic-panel"
              role="tabpanel"
              [class.topic-panel--hidden]="topic.id !== current.id"
              [inert]="topic.id !== current.id"
            >
              @if (topic.practice.length) {
                <app-block-list [blocks]="topic.practice" />
              } @else {
                <p class="muted">У цій темі поки немає завдань.</p>
              }
            </div>
          }
        </div>
      } @else {
        <p class="muted">У цьому уроці поки немає завдань.</p>
      }
    } @else {
      @if (blocks().length) {
        <app-block-list [blocks]="blocks()" />
      } @else {
        <p class="muted">У цьому уроці поки немає завдань.</p>
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class PracticeTab {
  readonly section = input<PracticeSection>('grammar');
  /** ?topic=<id> з URL — лише для граматики й фраз */
  readonly topic = input<string>();

  private readonly store = inject(LessonStore);
  private readonly selection = selectGrammarTopic(this.store, this.topic, true);
  protected readonly topics = this.selection.topics;
  protected readonly active = this.selection.active;
  protected readonly blocks = computed(() => {
    const lesson = this.store.lesson();
    return (this.section() === 'homework' ? lesson?.homework : lesson?.vocabulary?.practice) ?? [];
  });
}
