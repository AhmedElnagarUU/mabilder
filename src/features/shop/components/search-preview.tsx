import { panel } from "./styles";

// Roughly how the store shows in a Google result.
export function SearchPreview({ url, title, description }: { url: string; title: string; description: string }) {
  return (
    <div className={`${panel} space-y-1`}>
      <p dir="ltr" className="truncate text-start text-sm text-muted">
        {url}
      </p>
      <p dir="auto" className="truncate text-lg text-accent">
        {title}
      </p>
      <p dir="auto" className="line-clamp-2 break-words text-[15px] text-soft">
        {description}
      </p>
    </div>
  );
}
