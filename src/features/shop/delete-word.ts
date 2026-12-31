// Letter case and spaces around the word do not matter: phones change both while typing.
export function isDeleteWord(typed: string, word: string): boolean {
  return typed.trim().toUpperCase() === word.toUpperCase();
}
