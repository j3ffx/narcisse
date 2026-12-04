import { describe, expect, it } from 'vitest';
import { usernameVariants } from './usernames';

describe('usernameVariants', () => {
  it('joins letters and digits with each separator', () => {
    expect(usernameVariants('jeanne42')).toEqual(['jeanne.42', 'jeanne_42', 'jeanne-42']);
  });

  it('swaps the separator a username already has, and drops it', () => {
    expect(usernameVariants('jeanne_exemple')).toEqual([
      'jeanneexemple',
      'jeanne.exemple',
      'jeanne-exemple',
    ]);
  });

  it('leaves out the variants already declared, whatever their case', () => {
    expect(usernameVariants('jeanne.exemple', ['Jeanne_Exemple', 'jeanneexemple'])).toEqual([
      'jeanne-exemple',
    ]);
  });

  it('has nothing to offer for a username in one piece, or in too many', () => {
    expect(usernameVariants('jeanne')).toEqual([]);
    expect(usernameVariants('a1b2c3')).toEqual([]);
  });
});
