import { Photo } from "./photo";

// Swiped with CSS scroll snap; no JavaScript.
export function Gallery({
  photos,
  label,
  photoLabels,
}: {
  photos: string[];
  label: string;
  photoLabels: string[];
}) {
  return (
    <ul aria-label={label} tabIndex={0} className={photos.length > 1 ? "s-gallery" : "s-gallery s-gallery-single"}>
      {photos.map((photo, index) => (
        <li key={`${index}-${photo}`} className="s-gallery-item">
          <Photo src={photo} alt={photoLabels[index]} eager={index === 0} sizes="(min-width: 768px) 32rem, 100vw" className="h-full w-full" />
          {photos.length > 1 ? (
            <span aria-hidden className="s-gallery-number">
              {index + 1} / {photos.length}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
