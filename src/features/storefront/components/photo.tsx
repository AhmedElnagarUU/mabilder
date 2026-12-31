// Owners paste images from any host, so next/image and its allowed hosts do not fit here.
export function Photo({
  src,
  alt,
  className = "",
  eager = false,
  width = 900,
  height = 1200,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  width?: number;
  height?: number;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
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
