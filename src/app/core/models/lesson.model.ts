export interface Word {
  en: string;
  uk: string;
  image?: string; // шлях відносно public/, напр. "images/breakfast.png"
  example?: string;
  transcription?: string;
}

export type Block =
  | { type: 'heading'; text: string } // заголовок групи завдань, напр. «Розстав літери»
  | { type: 'theory'; markdown: string; en?: string; image?: string } // en — той самий текст англійською (перемикач УКР / ENG)
  | { type: 'choice'; question: string; options: string[]; answer: number; explanation?: string } // answer = індекс
  | { type: 'input'; question: string; answers: string[]; explanation?: string } // усі прийнятні варіанти
  // explanation — показується після відповіді (і правильної, і ні)
  | { type: 'listening'; audio: string; questions: Block[] }
  // вільне письмо: текст учня перевіряє бекенд (quick-check); у підсумок «X з Y» не входить
  | { type: 'writing'; question: string; phrase?: string; explanation?: string };

export type BlockType = Block['type'];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;
export type TheoryBlock = BlockOf<'theory'>;
export type ChoiceBlock = BlockOf<'choice'>;
export type InputBlock = BlockOf<'input'>;
export type ListeningBlock = BlockOf<'listening'>;
export type WritingBlock = BlockOf<'writing'>;

/**
 * Граматичний урок має лише вкладки граматики, словниковий — лише вокабуляр і флешкартки,
 * урок зі сталими фразами (phrasal) — вкладки «Фрази» і «Фрази: тести».
 */
export type LessonKind = 'grammar' | 'vocabulary' | 'phrasal';

export interface Lesson {
  $schema?: string;
  id: string; // grammar-01, vocabulary-01, phrasal-01 …
  kind: LessonKind;
  number: number; // нумерація окрема для кожного типу
  title: string;
  grammar?: Grammar; // для kind: 'grammar'
  vocabulary?: Vocabulary; // для kind: 'vocabulary'
  phrases?: Grammar; // для kind: 'phrasal' — той самий формат, що й grammar (теми, shared)
  homework?: Block[]; // вкладка «Homework»: повторення й закріплення всього уроку
}

export interface Vocabulary {
  words: Word[];
  notes?: Block[];
  practice: Block[];
}

/** Підсекція граматики, напр. «Present Simple» і «Present Continuous» в одному уроці. */
export interface GrammarTopic {
  id: string; // для URL: ?topic=<id>
  title: string;
  theory: Block[];
  practice: Block[];
}

/**
 * Або одна тема (theory + practice), або кілька підсекцій (topics).
 * Якщо задано topics, theory / practice можна не писати.
 */
export interface Grammar {
  theory?: Block[];
  practice?: Block[];
  topics?: GrammarTopic[];
  /** Спільне для всіх тем (напр. порівняння часів і типові помилки). */
  shared?: SharedGrammar;
}

/**
 * theory — на вкладці «Граматика» під обраною темою, хоч яку обрано;
 * practice — на вкладці «Граматика: тести» окремою підвкладкою з назвою title.
 */
export interface SharedGrammar {
  title?: string;
  theory?: Block[];
  practice?: Block[];
}

/** id підвкладки зі спільними тестами (?topic=shared) — не використовуйте його для власних тем. */
export const SHARED_TOPIC_ID = 'shared';


/** Теорія й тести з темами: grammar граматичного уроку або phrases уроку з фразами. */
export function lessonTopics(lesson: Lesson): Grammar | undefined {
  return lesson.grammar ?? lesson.phrases;
}

/** Усі теми граматики уроку. Урок без topics → одна тема без назви. */
export function grammarTopics(grammar: Grammar): GrammarTopic[] {
  if (grammar.topics?.length) return grammar.topics;
  return [{ id: 'main', title: '', theory: grammar.theory ?? [], practice: grammar.practice ?? [] }];
}

/** Усі граматичні вправи уроку з усіх тем (для лічильника завдань). */
export function allGrammarPractice(grammar: Grammar): Block[] {
  return [...grammarTopics(grammar).flatMap((t) => t.practice), ...(grammar.shared?.practice ?? [])];
}

/** Теми для вкладки «Граматика: тести»: теми уроку + підвкладка зі спільними тестами, якщо вони є. */
export function grammarPracticeTopics(grammar: Grammar): GrammarTopic[] {
  const topics = grammarTopics(grammar);
  const practice = grammar.shared?.practice ?? [];
  if (!practice.length) return topics;
  const title = grammar.shared?.title || 'Усі теми разом';
  return [...topics, { id: SHARED_TOPIC_ID, title, theory: [], practice }];
}

/** Довідник — окрема сторінка з теорією і тестами, не прив'язана до уроку (напр. stative verbs). */
export interface Guide {
  $schema?: string;
  id: string;
  title: string;
  subtitle?: string;
  theory: Block[];
  practice: Block[];
}

export interface GuideMeta {
  id: string;
  title: string;
  subtitle?: string;
}

export interface LessonMeta {
  id: string;
  kind: LessonKind;
  number: number;
  title: string;
}

/** Чи є в уроці теорія з англійською версією — тоді на вкладці теорії з'являється перемикач мови. */
export function hasEnglishTheory(grammar: Grammar): boolean {
  const blocks = [...grammarTopics(grammar).flatMap((t) => t.theory), ...(grammar.shared?.theory ?? [])];
  return blocks.some((b) => b.type === 'theory' && !!b.en);
}

/** Кількість блоків, які перевіряються (choice / input), включно з вкладеними в listening. */
export function countGradable(blocks: readonly Block[]): number {
  let total = 0;
  for (const b of blocks) {
    switch (b.type) {
      case 'choice':
      case 'input':
        total++;
        break;
      case 'listening':
        total += countGradable(b.questions);
        break;
      case 'heading':
      case 'theory':
      case 'writing':
        break;
    }
  }
  return total;
}
