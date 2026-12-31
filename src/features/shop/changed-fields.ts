// The fields of `next` whose value differs from `saved`. Values are compared with ===.
export function changedFields<T extends object>(saved: T, next: T): Partial<T> {
  const changed: Partial<T> = {};

  for (const key of Object.keys(next) as (keyof T)[]) {
    if (saved[key] !== next[key]) {
      changed[key] = next[key];
    }
  }

  return changed;
}
