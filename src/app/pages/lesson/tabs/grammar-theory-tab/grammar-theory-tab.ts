import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { hasEnglishTheory, lessonTopics } from '../../../../core/models/lesson.model';
import { LangSwitch } from '../../../../shared/lang-switch/lang-switch';
import { BlockList } from '../../../../blocks/block-list/block-list';
import { TopicSwitcher } from '../../../../shared/topic-switcher/topic-switcher';
import { selectGrammarTopic } from '../../grammar-topic';
import { LessonStore } from '../../lesson.store';

@Component({
  selector: 'app-grammar-theory-tab',
  imports: [BlockList, TopicSwitcher, LangSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (active(); as current) {
      @if (hasEnglish()) {
        <div class="lang-row">
          <app-lang-switch />
        </div>
      }
      <!-- Обгортка обмежує sticky-перемикач: під спільним блоком він уже не їде за екраном. -->
      <div class="topics-area">
        @if (topics().length > 1) {
          <app-topic-switcher [topics]="topics()" [activeId]="current.id" />
        }

        <!-- Усі теми на одній сторінці: неактивні лише сховані, тож нічого не перезавантажується. -->
        <div class="topic-panels">
          @for (topic of topics(); track topic.id) {
            <div
              class="topic-panel"
              role="tabpanel"
              [class.topic-panel--hidden]="topic.id !== current.id"
              [inert]="topic.id !== current.id"
            >
              @if (topic.theory.length) {
                <app-block-list [blocks]="topic.theory" />
              } @else {
                <p class="muted">У цій темі немає пояснень.</p>
              }
            </div>
          }
        </div>
      </div>

      @if (shared().length) {
        <section class="shared" aria-label="Спільне для всіх тем">
          <app-block-list [blocks]="shared()" />
        </section>
      }
    } @else {
      <p class="muted">У цьому уроці немає пояснень.</p>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .lang-row {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 12px;
    }
    .shared {
      margin-top: 32px;
      padding-top: 32px;
      border-top: 4px solid transparent;
      border-image: linear-gradient(90deg, var(--primary) 0 70%, var(--shine) 70% 100%) 1;
    }
  `,
})
export class GrammarTheoryTab {
  /** ?topic=<id> з URL (withComponentInputBinding) */
  readonly topic = input<string>();

  private readonly store = inject(LessonStore);
  private readonly selection = selectGrammarTopic(this.store, this.topic);
  protected readonly topics = this.selection.topics;
  protected readonly active = this.selection.active;
  protected readonly hasEnglish = computed(() => {
    const lesson = this.store.lesson();
    const grammar = lesson && lessonTopics(lesson);
    return !!grammar && hasEnglishTheory(grammar);
  });
  protected readonly shared = computed(() => {
    const lesson = this.store.lesson();
    return (lesson && lessonTopics(lesson)?.shared?.theory) || [];
  });
}
