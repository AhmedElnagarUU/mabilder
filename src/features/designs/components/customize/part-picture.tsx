import type { PublicProduct } from "@/features/products/types";
import type { DesignPalette, DesignSection } from "@/features/stores/design";

type Props = { section: DesignSection; palette: DesignPalette; products: PublicProduct[]; samplePhoto: string };

function photosOf(section: DesignSection, products: PublicProduct[], samplePhoto: string): string[] {
  const own = products.flatMap((product) => product.photos.slice(0, 1));

  switch (section.type) {
    case "gallery":
      return section.photoUrls;
    case "banner":
    case "story":
      return section.photoUrl ? [section.photoUrl] : [];
    case "featured":
      return products.find((product) => product.id === section.productId)?.photos ?? own;
    default:
      return own.length > 0 ? own : [samplePhoto];
  }
}

function Photo({ url, className = "" }: { url?: string; className?: string }) {
  return <span className={`block h-full w-full bg-current/15 bg-cover bg-center ${className}`} style={url ? { backgroundImage: `url("${encodeURI(url)}")` } : undefined} />;
}

function Lines({ count = 3 }: { count?: number }) {
  return (
    <span className="flex w-full flex-col justify-center gap-[12%]">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="block h-[3px] rounded-full bg-current" style={{ width: index === 0 ? "70%" : "100%" }} />
      ))}
    </span>
  );
}

// A small drawing of one part of the page, in the store's own colours and photos.
export function PartPicture({ section, palette, products, samplePhoto }: Props) {
  const photos = photosOf(section, products, samplePhoto);
  const at = (index: number) => photos[index % Math.max(1, photos.length)];

  const picture = {
    products: () => <><Photo url={at(0)} /><Photo url={at(1)} /></>,
    categories: () => <>{[0, 1, 2].map((index) => <span key={index} className="my-auto aspect-square w-1/3"><Photo url={at(index)} className="rounded-full" /></span>)}</>,
    featured: () => <Photo url={at(0)} />,
    story: () => <>{photos.length > 0 ? <Photo url={at(0)} /> : null}<Lines /></>,
    banner: () => <span className="relative w-full text-white"><Photo url={at(0)} className="brightness-75" /><span className="absolute inset-x-[15%] top-1/2 h-[4px] rounded-full bg-current" /></span>,
    gallery: () => <span className="grid w-full grid-cols-2 gap-[3px]">{[0, 1, 2, 3].map((index) => <Photo key={index} url={at(index)} />)}</span>,
    statement: () => <span className="m-auto text-2xl leading-none font-semibold">Aa</span>,
    ticker: () => <span className="m-auto flex w-full items-center gap-1.5">{[0, 1, 2].map((index) => <span key={index} className="h-[4px] flex-1 rounded-full bg-current" />)}</span>,
    questions: () => <Lines />,
  }[section.type];

  return (
    <span aria-hidden className="flex h-full w-full gap-[4px] overflow-hidden rounded-lg p-[5px]" style={{ background: palette.background, color: palette.ink }}>
      {picture()}
    </span>
  );
}
