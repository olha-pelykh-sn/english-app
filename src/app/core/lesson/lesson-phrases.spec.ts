import { Lesson } from '../models/lesson.model';
import { lessonPhrases } from './lesson-phrases';

const theory = (markdown: string) => ({ type: 'theory' as const, markdown });

describe('lessonPhrases', () => {
  it('takes the numbered phrases from every topic and the shared theory, once each', () => {
    const lesson: Lesson = {
      id: 'phrasal-01',
      kind: 'phrasal',
      number: 1,
      title: 'Take',
      phrases: {
        topics: [
          {
            id: 'work',
            title: 'Work',
            theory: [
              theory(
                '## Work\n**1\\. <abbr title="відійти на другий план">Take a back seat</abbr>** — to let others lead.\n' +
                  'He <b>took a back seat</b>.\n\n**2\\. <abbr title="взяти провід / проявити ініціативу">Take the lead / Take the initiative</abbr>** — …',
              ),
            ],
            practice: [],
          },
        ],
        shared: { theory: [theory('**1\\. <abbr title="подрімати">Take a nap</abbr>** — …\n**2\\. Take a back seat** — again')] },
      },
    };

    expect(lessonPhrases(lesson)).toEqual(['Take a back seat', 'Take the lead', 'Take the initiative', 'Take a nap']);
  });

  it('is empty outside a phrasal lesson', () => {
    expect(lessonPhrases(null)).toEqual([]);
    expect(lessonPhrases({ id: 'vocabulary-01', kind: 'vocabulary', number: 1, title: 'Family', vocabulary: { words: [], practice: [] } })).toEqual([]);
  });
});
