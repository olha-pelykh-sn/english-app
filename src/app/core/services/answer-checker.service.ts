import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AnswerCheckerService {
  /**
   * trim, нижній регістр, кілька пробілів → один, ’ ‘ ` ´ → ',
   * без пробілу перед розділовими знаками, без фінальних . ! ?
   */
  normalize(value: string): string {
    return value
      .toLowerCase()
      .replace(/[‘’ʼ`´]/g, "'")
      .replace(/\s+/g, ' ')
      .replace(/ ([.,!?])/g, '$1')
      .trim()
      .replace(/[.!?]+$/, '')
      .trim();
  }

  checkInput(value: string, answers: readonly string[]): boolean {
    const v = this.normalize(value);
    return v.length > 0 && answers.some((a) => this.normalize(a) === v);
  }

  checkChoice(selected: number, answer: number): boolean {
    return selected === answer;
  }
}
