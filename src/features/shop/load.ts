// Returns null when loading failed, so that a page can show its own message.
export async function tryLoad<T>(load: () => Promise<T>): Promise<{ data: T } | null> {
  try {
    return { data: await load() };
  } catch (error) {
    console.error(error);
    return null;
  }
}
