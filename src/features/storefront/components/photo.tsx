import { photoSrcSet } from "../photo-sizes";

// A photo from our own bucket comes in the size the screen needs. Owners paste photos from any other site too,
// and those are shown as they are. sizes is the width it is drawn at. The wide photos
// take 130vw: a tall screen cuts the sides of a wide photo, and would show it soft otherwise.
export function Photo({
  src,
  alt,
  className = "",
  eager = false,
  width = 900,
  height = 1200,
  sizes = "130vw",
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
}) {
  const srcSet = photoSrcSet(src);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet && sizes}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
      className={`object-cover ${className}`}
    />
  );
}
