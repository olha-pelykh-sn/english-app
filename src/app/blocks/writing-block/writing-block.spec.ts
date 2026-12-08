import { containsPhrase } from './writing-block';

describe('containsPhrase', () => {
  it('accepts any form of take', () => {
    expect(containsPhrase('Yesterday I took a nap after lunch.', 'take a nap')).toBe(true);
    expect(containsPhrase('She has taken part in the race.', 'take part in')).toBe(true);
  });

  it('ignores placeholders like something / someone', () => {
    expect(containsPhrase('We take clean water for granted.', 'take something for granted')).toBe(true);
    expect(containsPhrase('The news took me by surprise.', 'take someone by surprise')).toBe(true);
  });

  it('notices a missing phrase', () => {
    expect(containsPhrase('I had a rest after lunch.', 'take a nap')).toBe(false);
    expect(containsPhrase('I took care of my sister.', 'take part in')).toBe(false);
  });
});
