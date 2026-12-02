import { AnswerCheckerService } from './answer-checker.service';

describe('AnswerCheckerService', () => {
  const s = new AnswerCheckerService();

  it('normalizes case, spaces, apostrophes and final punctuation', () => {
    expect(s.normalize('  DON’T   play. ')).toBe("don't play");
    expect(s.normalize('Hello!!')).toBe('hello');
    expect(s.normalize('it`s')).toBe("it's");
    expect(s.normalize('How much have you saved ?')).toBe('how much have you saved');
    expect(s.normalize('Yes , I have')).toBe('yes, i have');
  });

  it('treats the final question mark as optional', () => {
    const answers = ['How long have you been learning Korean?'];
    expect(s.checkInput('how long have you been learning korean', answers)).toBe(true);
    expect(s.checkInput('How long have you been learning Korean ?', answers)).toBe(true);
  });

  it('accepts any of several answers', () => {
    expect(s.checkInput('do not play', ["don't play", 'do not play'])).toBe(true);
    expect(s.checkInput("  Don’t Play!", ["don't play", 'do not play'])).toBe(true);
    expect(s.checkInput('doesnt play', ["don't play"])).toBe(false);
    expect(s.checkInput('   ', [''])).toBe(false);
  });

  it('checks choice by index', () => {
    expect(s.checkChoice(1, 1)).toBe(true);
    expect(s.checkChoice(0, 1)).toBe(false);
  });
});
