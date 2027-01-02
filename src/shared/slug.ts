// The address of a category or a page, in the letters the seller wrote: Arabic words help an Arabic search.
export function slugOf(name: string): string {
  const words = name.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu);
  return words?.join("-") ?? "page";
}

export function freeSlug(name: string, taken: Set<string>): string {
  const slug = slugOf(name);
  let free = slug;

  for (let number = 2; taken.has(free); number += 1) {
    free = `${slug}-${number}`;
  }

  return free;
}

// An address may arrive with its letters written as %D8%AD.
export function readSlug(param: string): string {
  try {
    return decodeURIComponent(param).normalize("NFKC").toLowerCase();
  } catch {
    return param;
  }
}
