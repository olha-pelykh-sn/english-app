import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { QuickCheckResult } from '../../core/api/quick-check-api';
import { LESSON_PHRASES } from '../../core/lesson/lesson-phrases';
import { InputBlock as InputBlockData } from '../../core/models/lesson.model';
import { InputBlock } from './input-block';

const BLOCK: InputBlockData = {
  type: 'input',
  question: 'Вона сфотографувала захід сонця.',
  answers: ['She took a picture of the sunset', 'She took a photo of the sunset'],
  explanation: '**Take a picture of** something — сфотографувати.',
};

const result = (
  translation: QuickCheckResult['translation'],
  correctedText = 'x',
  mistakes: QuickCheckResult['mistakes'] = [],
): QuickCheckResult => ({
  correctedText,
  mistakes,
  improvement: null,
  translation,
});

describe('InputBlock', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LESSON_PHRASES, useValue: signal(['take a picture of', 'take a break']) },
      ],
    }),
  );

  async function answer(text: string, translate = true) {
    const fixture = TestBed.createComponent(InputBlock);
    fixture.componentRef.setInput('block', BLOCK);
    fixture.componentRef.setInput('translate', translate);
    const answered: boolean[] = [];
    fixture.componentInstance.answered.subscribe((ok) => answered.push(ok));
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    el.querySelector('button')!.click();
    await fixture.whenStable();
    return { fixture, el, input, answered, http: TestBed.inject(HttpTestingController) };
  }

  async function settle(fixture: { whenStable(): Promise<unknown> }) {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  it('accepts an answer from the key without asking the AI', async () => {
    const { el, answered, http } = await answer('she took a photo of the sunset.');
    http.expectNone('/api/grammar/quick-check');
    expect(answered).toEqual([true]);
    expect(el.textContent).toContain('✓ Правильно!');
  });

  it('turns green when the AI accepts an answer that is not in the key', async () => {
    const { fixture, el, input, answered, http } = await answer('She took a photograph of the sunset');

    const req = http.expectOne('/api/grammar/quick-check');
    expect(req.request.body).toEqual({
      text: 'She took a photograph of the sunset',
      source: BLOCK.question,
      phrases: ['take a picture of', 'take a break'],
      answers: BLOCK.answers,
    });
    expect(el.textContent).toContain('перевіряю твій варіант');
    expect(answered).toEqual([]); // the score waits for the verdict

    req.flush(result({ result: 'correct', explanation: '' }));
    await settle(fixture);

    expect(answered).toEqual([true]);
    expect(input.classList).toContain('is-correct');
    expect(el.textContent).toContain('Твого варіанту немає в ключі, але він теж підходить');
    expect(el.textContent).toContain('Варіант із ключа: She took a picture of the sunset');
  });

  it('shows the corrected text and the mistakes, like free writing', async () => {
    const { fixture, el, input, answered, http } = await answer('She took a picture at the sunset');
    http.expectOne('/api/grammar/quick-check').flush(
      result({ result: 'incorrect', explanation: 'Після take a picture вживаємо of.' }, 'She took a picture of the sunset.', [
        { original: 'at', corrected: 'of', explanation: 'Take a picture of something.' },
      ]),
    );
    await settle(fixture);

    expect(answered).toEqual([false]);
    expect(input.classList).toContain('is-wrong');
    // The corrected text is the key's answer, already shown above: not repeated.
    expect(el.querySelector('app-check-result .corrected')).toBeNull();
    expect(el.querySelector('app-check-result .wrong')?.textContent).toBe('at');
    expect(el.querySelector('app-check-result .right')?.textContent).toBe('of');
    expect(el.querySelector('app-check-result li')?.textContent).toContain('Take a picture of something.');
    // The verdict's own explanation isn't repeated when there are mistakes to show.
    expect(el.textContent).not.toContain('Після take a picture вживаємо of.');
  });

  it('shows the corrected text when it differs from the key', async () => {
    const { fixture, el, http } = await answer('She took photo of the sunset');
    http.expectOne('/api/grammar/quick-check').flush(
      result({ result: 'partlyCorrect', explanation: 'Артикль.' }, 'She took a photo of the sunset at once.', [
        { original: 'took photo', corrected: 'took a photo', explanation: 'Use an article.' },
      ]),
    );
    await settle(fixture);

    expect(el.querySelector('app-check-result .corrected')?.textContent).toBe('She took a photo of the sunset at once.');
  });

  it('falls back to the verdict when the AI lists no mistakes', async () => {
    const { fixture, el, http } = await answer('She painted the sunset');
    http
      .expectOne('/api/grammar/quick-check')
      .flush(result({ result: 'incorrect', explanation: 'Тут інший зміст: painted — намалювала.' }, 'She took a picture of the sunset.'));
    await settle(fixture);

    expect(el.querySelector('app-check-result .mistakes')).toBeNull();
    expect(el.textContent).toContain('Тут інший зміст: painted — намалювала.');
  });

  it('marks a small slip as partly correct: yellow, with the mistakes, not counted', async () => {
    const { fixture, el, input, answered, http } = await answer('She take a picture of the sunset');
    http
      .expectOne('/api/grammar/quick-check')
      .flush(
        result({ result: 'partlyCorrect', explanation: 'Минулий час: took, а не take.' }, 'She took a picture of the sunset.', [
          { original: 'take', corrected: 'took', explanation: 'Use the past simple for a finished action.' },
        ]),
      );
    await settle(fixture);

    expect(answered).toEqual([false]);
    expect(input.classList).toContain('is-partly');
    expect(input.classList).not.toContain('is-wrong');
    expect(el.textContent).toContain('Правильна відповідь: She took a picture of the sunset');
    expect(el.querySelector('app-check-result li')?.textContent).toContain('Use the past simple for a finished action.');
  });

  it('falls back to the key quietly when the server is unreachable', async () => {
    const { fixture, el, answered, http } = await answer('She made a photo of the sunset');
    http.expectOne('/api/grammar/quick-check').error(new ProgressEvent('error'));
    await settle(fixture);

    expect(answered).toEqual([false]);
    expect(el.textContent).toContain('Правильна відповідь: She took a picture of the sunset');
    expect(el.textContent).not.toContain('ШІ');
  });

  it('does not ask the AI outside Translate into English', async () => {
    const { answered, http } = await answer('wrong', false);
    http.expectNone('/api/grammar/quick-check');
    expect(answered).toEqual([false]);
  });
});
