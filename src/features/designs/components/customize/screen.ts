// What the settings of the Customize page show: one of the two lists, or the settings of one part.
export type Screen =
  | { name: "page" | "style" | "top" | "logo" | "menu" | "first" | "info" | "footer" | "add" | "colors" | "letters" }
  | { name: "part"; index: number };

export const pageList: Screen = { name: "page" };

// Which list a screen belongs to, and where its back button goes.
export function listOf({ name }: Screen): "page" | "style" {
  return name === "style" || name === "colors" || name === "letters" ? "style" : "page";
}

// The name the preview knows a part by. null: nothing of the store is marked.
export function partOf(screen: Screen | null): string | null {
  switch (screen?.name) {
    case "part":
      return String(screen.index);
    case "first":
      return "hero";
    case "top":
    case "logo":
    case "menu":
    case "info":
    case "footer":
      return screen.name;
    default:
      return null;
  }
}

export function screenOf(part: string): Screen {
  switch (part) {
    case "hero":
      return { name: "first" };
    case "top":
    case "logo":
    case "menu":
    case "info":
    case "footer":
      return { name: part };
    default:
      return { name: "part", index: Number(part) };
  }
}
