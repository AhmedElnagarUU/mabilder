// The work on the Customize page that is not published yet. It stays in this browser, one copy for each store.
import { shownSection } from "../../own-sections";
import type { Starters } from "../../starters";
import { saveOwnSchema, type OwnContent } from "../../types";

// startedFrom: the look of the store the work began with. content is null while there is nothing to publish.
export type Work = { startedFrom: string; content: OwnContent | null };
export type WorkStart = { state: "fresh" | "resumed" | "other_look"; content: OwnContent };

const keyOf = (storeId: string) => `bochke:customize:${storeId}`;

// What customers would see: the ready words stand in for a field that is empty for a moment.
export function shownContent(content: OwnContent, starters: Starters): OwnContent {
  return { ...content, design: { ...content.design, sections: content.design.sections.map((section) => shownSection(section, starters)) } };
}

// null for a copy that cannot be used any more, for example from before an update of BOCHKE.
export function parseWork(raw: string | null, starters: Starters): Work | null {
  try {
    const { startedFrom, content } = JSON.parse(raw ?? "") as Work;

    if (typeof startedFrom !== "string") {
      return null;
    }

    if (content === null) {
      return { startedFrom, content };
    }

    const parsed = saveOwnSchema.safeParse(shownContent(content, starters));
    // The sections as they were left, also with an empty field.
    return parsed.success
      ? { startedFrom, content: { ...parsed.data, design: { ...parsed.data.design, sections: content.design.sections } } }
      : null;
  } catch {
    return null;
  }
}

export function readWork(storeId: string, starters: Starters): Work | null {
  try {
    return parseWork(window.localStorage.getItem(keyOf(storeId)), starters);
  } catch {
    return null;
  }
}

export function writeWork(storeId: string, work: Work): void {
  try {
    window.localStorage.setItem(keyOf(storeId), JSON.stringify(work));
  } catch {
    // The page says that nothing is kept: canKeepWork.
  }
}

// false when the browser keeps nothing, for example with its storage blocked.
export function canKeepWork(): boolean {
  try {
    window.localStorage.setItem(keyOf("try"), "");
    window.localStorage.removeItem(keyOf("try"));
    return true;
  } catch {
    return false;
  }
}

// unfinished is what an older BOCHKE kept on the server: used only while this browser has no copy of its own.
export function startWork(work: Work | null, start: { current: OwnContent; startedFrom: string; unfinished: OwnContent | null }): WorkStart {
  const content = work ? work.content : start.unfinished;

  if (!content) {
    return { state: "fresh", content: start.current };
  }

  return { state: work && work.startedFrom !== start.startedFrom ? "other_look" : "resumed", content };
}
