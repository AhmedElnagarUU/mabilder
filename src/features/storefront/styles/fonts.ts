// The font pairs a design can use: Latin display, Latin body and an Arabic face.
// An Arabic face made for headings gets a plainer one for running text.
// Nothing is preloaded, so a browser downloads only the faces a page really draws.
import {
  Alexandria, Amiri, Anton, Archivo, Aref_Ruqaa, Baloo_Bhaijaan_2, Bodoni_Moda, Bricolage_Grotesque, Caprasimo,
  Cormorant_Garamond, DM_Sans, El_Messiri, Figtree, Gloock, Hanken_Grotesk, IBM_Plex_Mono, IBM_Plex_Sans,
  IBM_Plex_Sans_Arabic, Italiana, Jost, Karla, Lalezar, Lemonada, Manrope, Marhey, Mulish, Noto_Naskh_Arabic, Nunito,
  Onest, Readex_Pro, Reem_Kufi, Syne, Tajawal, Unbounded, Young_Serif,
} from "next/font/google";
import type { StoreDesign } from "../../stores/design";

// adjustFontFallback is off so Arabic letters reach the Arabic font, not a stand-in for the Latin one.
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-atelier-display", preload: false, adjustFontFallback: false });
const jost = Jost({ subsets: ["latin"], variable: "--f-atelier-body", preload: false, adjustFontFallback: false });
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--f-atelier-arabic", preload: false, adjustFontFallback: false });
const baloo = Baloo_Bhaijaan_2({ subsets: ["latin", "arabic"], variable: "--f-pop-display", preload: false, adjustFontFallback: false });
const nunito = Nunito({ subsets: ["latin"], variable: "--f-pop-body", preload: false, adjustFontFallback: false });
const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--f-noir-display", preload: false, adjustFontFallback: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--f-noir-body", preload: false, adjustFontFallback: false });
const messiri = El_Messiri({ subsets: ["arabic"], variable: "--f-noir-arabic", preload: false, adjustFontFallback: false });

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--f-anton", preload: false, adjustFontFallback: false });
const archivo = Archivo({ subsets: ["latin"], variable: "--f-archivo", preload: false, adjustFontFallback: false });
const lalezar = Lalezar({ subsets: ["arabic"], weight: "400", variable: "--f-lalezar", preload: false, adjustFontFallback: false });
const syne = Syne({ subsets: ["latin"], variable: "--f-syne", preload: false, adjustFontFallback: false });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-hanken", preload: false, adjustFontFallback: false });
const alexandria = Alexandria({ subsets: ["arabic"], variable: "--f-alexandria", preload: false, adjustFontFallback: false });
const youngSerif = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--f-young", preload: false, adjustFontFallback: false });
const karla = Karla({ subsets: ["latin"], variable: "--f-karla", preload: false, adjustFontFallback: false });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--f-naskh", preload: false, adjustFontFallback: false });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--f-unbounded", preload: false, adjustFontFallback: false });
const onest = Onest({ subsets: ["latin"], variable: "--f-onest", preload: false, adjustFontFallback: false });
const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--f-gloock", preload: false, adjustFontFallback: false });
const figtree = Figtree({ subsets: ["latin"], variable: "--f-figtree", preload: false, adjustFontFallback: false });
const ruqaa = Aref_Ruqaa({ subsets: ["arabic"], weight: ["400", "700"], variable: "--f-ruqaa", preload: false, adjustFontFallback: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-bricolage", preload: false, adjustFontFallback: false });
const readex = Readex_Pro({ subsets: ["arabic"], variable: "--f-readex", preload: false, adjustFontFallback: false });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--f-plex-mono", preload: false, adjustFontFallback: false });
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], variable: "--f-plex-sans", preload: false, adjustFontFallback: false });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--f-plex-arabic", preload: false, adjustFontFallback: false });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--f-italiana", preload: false, adjustFontFallback: false });
const mulish = Mulish({ subsets: ["latin"], variable: "--f-mulish", preload: false, adjustFontFallback: false });
const marhey = Marhey({ subsets: ["arabic"], variable: "--f-marhey", preload: false, adjustFontFallback: false });
const reemKufi = Reem_Kufi({ subsets: ["latin", "arabic"], variable: "--f-reem", preload: false, adjustFontFallback: false });
const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--f-tajawal", preload: false, adjustFontFallback: false });
const caprasimo = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--f-caprasimo", preload: false, adjustFontFallback: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--f-dm", preload: false, adjustFontFallback: false });
const lemonada = Lemonada({ subsets: ["arabic"], variable: "--f-lemonada", preload: false, adjustFontFallback: false });

export type FontPair = {
  className: string;
  display: string;
  body: string;
  weight: number;
  // The display face's average letter width in em, to size huge lines to the space they have.
  width: number;
  upper?: boolean;
};

function pair(
  faces: { variable: string }[],
  [display, displayArabic]: [string, string],
  [body, bodyArabic]: [string, string],
  shape: { weight: number; width: number; upper?: boolean },
): FontPair {
  return {
    className: faces.map((face) => face.variable).join(" "),
    display: `var(${display}), var(${displayArabic}), sans-serif`,
    body: `var(${body}), var(${bodyArabic}), sans-serif`,
    ...shape,
  };
}

export const fontPairs: Record<StoreDesign["fonts"], FontPair> = {
  couture: pair([cormorant, jost, amiri], ["--f-atelier-display", "--f-atelier-arabic"], ["--f-atelier-body", "--f-atelier-arabic"], { weight: 500, width: 0.56 }),
  playful: pair([baloo, nunito], ["--f-pop-display", "--f-pop-display"], ["--f-pop-body", "--f-pop-display"], { weight: 800, width: 0.63 }),
  luxe: pair([bodoni, manrope, messiri], ["--f-noir-display", "--f-noir-arabic"], ["--f-noir-body", "--f-noir-arabic"], { weight: 400, width: 0.64 }),
  poster: pair([anton, archivo, lalezar, tajawal], ["--f-anton", "--f-lalezar"], ["--f-archivo", "--f-tajawal"], { weight: 400, width: 0.56, upper: true }),
  wide: pair([syne, hanken, alexandria], ["--f-syne", "--f-alexandria"], ["--f-hanken", "--f-alexandria"], { weight: 800, width: 1.16 }),
  bookish: pair([youngSerif, karla, naskh], ["--f-young", "--f-naskh"], ["--f-karla", "--f-naskh"], { weight: 400, width: 0.7 }),
  future: pair([unbounded, onest, alexandria], ["--f-unbounded", "--f-alexandria"], ["--f-onest", "--f-alexandria"], { weight: 700, width: 0.9 }),
  heritage: pair([gloock, figtree, ruqaa, naskh], ["--f-gloock", "--f-ruqaa"], ["--f-figtree", "--f-naskh"], { weight: 400, width: 0.66 }),
  friendly: pair([bricolage, readex], ["--f-bricolage", "--f-readex"], ["--f-bricolage", "--f-readex"], { weight: 800, width: 0.69 }),
  archive: pair([plexMono, plexSans, plexArabic], ["--f-plex-mono", "--f-plex-arabic"], ["--f-plex-sans", "--f-plex-arabic"], { weight: 600, width: 0.62 }),
  deco: pair([italiana, mulish, marhey, tajawal], ["--f-italiana", "--f-marhey"], ["--f-mulish", "--f-tajawal"], { weight: 400, width: 0.64, upper: true }),
  kufi: pair([reemKufi, tajawal], ["--f-reem", "--f-reem"], ["--f-tajawal", "--f-tajawal"], { weight: 700, width: 0.68 }),
  retro: pair([caprasimo, dmSans, lemonada, tajawal], ["--f-caprasimo", "--f-lemonada"], ["--f-dm", "--f-tajawal"], { weight: 400, width: 0.69 }),
};
