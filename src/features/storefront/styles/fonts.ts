// The font pairs a design can use: a Latin display face, a Latin text face and an Arabic face for each.
// Nothing is preloaded, so a browser downloads only the faces a page really draws.
import {
  Alexandria, Almarai, Archivo, Cairo, Cormorant_Garamond, DM_Sans, El_Messiri, Fraunces, Hanken_Grotesk,
  IBM_Plex_Sans_Arabic, Instrument_Sans, Jost, Manrope, Markazi_Text, Newsreader, Noto_Naskh_Arabic, Outfit,
  Playfair_Display, Readex_Pro, Rubik, Tajawal,
} from "next/font/google";
import type { StoreDesign } from "../../stores/design";

// adjustFontFallback is off so Arabic letters reach the Arabic font, not a stand-in for the Latin one.
const cormorant = Cormorant_Garamond({ subsets: ["latin"], variable: "--f-cormorant", preload: false, adjustFontFallback: false });
const jost = Jost({ subsets: ["latin"], variable: "--f-jost", preload: false, adjustFontFallback: false });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--f-naskh", preload: false, adjustFontFallback: false });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--f-plex-arabic", preload: false, adjustFontFallback: false });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--f-playfair", preload: false, adjustFontFallback: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--f-dm", preload: false, adjustFontFallback: false });
const messiri = El_Messiri({ subsets: ["arabic"], variable: "--f-messiri", preload: false, adjustFontFallback: false });
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700"], variable: "--f-tajawal", preload: false, adjustFontFallback: false });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--f-newsreader", preload: false, adjustFontFallback: false });
const markazi = Markazi_Text({ subsets: ["arabic"], variable: "--f-markazi", preload: false, adjustFontFallback: false });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--f-fraunces", preload: false, adjustFontFallback: false });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--f-instrument", preload: false, adjustFontFallback: false });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-hanken", preload: false, adjustFontFallback: false });
const almarai = Almarai({ subsets: ["arabic"], weight: ["400", "700", "800"], variable: "--f-almarai", preload: false, adjustFontFallback: false });
const outfit = Outfit({ subsets: ["latin"], variable: "--f-outfit", preload: false, adjustFontFallback: false });
const alexandria = Alexandria({ subsets: ["arabic"], variable: "--f-alexandria", preload: false, adjustFontFallback: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--f-manrope", preload: false, adjustFontFallback: false });
const readex = Readex_Pro({ subsets: ["arabic"], variable: "--f-readex", preload: false, adjustFontFallback: false });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo", preload: false, adjustFontFallback: false });
const cairo = Cairo({ subsets: ["arabic"], variable: "--f-cairo", preload: false, adjustFontFallback: false });
const rubik = Rubik({ subsets: ["latin", "arabic"], variable: "--f-rubik", preload: false, adjustFontFallback: false });

export type FontPair = {
  className: string;
  display: string;
  body: string;
  weight: number;
  // Letter spacing of headings in em, for Latin only.
  tracking: number;
  // Faces with small letters are drawn larger to look the same size.
  scale: number;
  arabicScale: number;
  upper?: boolean;
  stretch?: string;
};

type Shape = Pick<FontPair, "weight" | "tracking" | "upper" | "stretch"> & Partial<Pick<FontPair, "scale" | "arabicScale">>;

function pair(
  faces: { variable: string }[],
  [display, displayArabic]: [string, string],
  [body, bodyArabic]: [string, string],
  shape: Shape,
): FontPair {
  return {
    className: faces.map((face) => face.variable).join(" "),
    display: `var(${display}), var(${displayArabic}), sans-serif`,
    body: `var(${body}), var(${bodyArabic}), sans-serif`,
    scale: 1,
    arabicScale: 0.92,
    ...shape,
  };
}

export const fontPairs: Record<StoreDesign["fonts"], FontPair> = {
  fashion: pair([cormorant, jost, naskh, plexArabic], ["--f-cormorant", "--f-naskh"], ["--f-jost", "--f-plex-arabic"], { weight: 500, tracking: -0.01, scale: 1.14 }),
  didone: pair([playfair, dmSans, messiri, tajawal], ["--f-playfair", "--f-messiri"], ["--f-dm", "--f-tajawal"], { weight: 400, tracking: -0.015 }),
  literary: pair([newsreader, instrument, markazi, tajawal], ["--f-newsreader", "--f-markazi"], ["--f-instrument", "--f-tajawal"], { weight: 450, tracking: -0.02, scale: 1.04, arabicScale: 1.2 }),
  soft: pair([fraunces, dmSans, alexandria, plexArabic], ["--f-fraunces", "--f-alexandria"], ["--f-dm", "--f-plex-arabic"], { weight: 420, tracking: -0.02, arabicScale: 0.86 }),
  clean: pair([instrument, plexArabic], ["--f-instrument", "--f-plex-arabic"], ["--f-instrument", "--f-plex-arabic"], { weight: 500, tracking: -0.03 }),
  grotesk: pair([hanken, almarai], ["--f-hanken", "--f-almarai"], ["--f-hanken", "--f-almarai"], { weight: 700, tracking: -0.035 }),
  geometric: pair([outfit, alexandria, plexArabic], ["--f-outfit", "--f-alexandria"], ["--f-outfit", "--f-plex-arabic"], { weight: 500, tracking: -0.025, arabicScale: 0.86 }),
  tech: pair([manrope, readex], ["--f-manrope", "--f-readex"], ["--f-manrope", "--f-readex"], { weight: 600, tracking: -0.035, arabicScale: 0.88 }),
  sport: pair([archivo, cairo], ["--f-archivo", "--f-cairo"], ["--f-archivo", "--f-cairo"], { weight: 800, tracking: -0.02, upper: true, stretch: "112%", scale: 0.92, arabicScale: 0.95 }),
  condensed: pair([archivo, cairo], ["--f-archivo", "--f-cairo"], ["--f-archivo", "--f-cairo"], { weight: 800, tracking: -0.01, stretch: "75%", scale: 1.1, arabicScale: 0.9 }),
  rounded: pair([rubik], ["--f-rubik", "--f-rubik"], ["--f-rubik", "--f-rubik"], { weight: 600, tracking: -0.02 }),
};
