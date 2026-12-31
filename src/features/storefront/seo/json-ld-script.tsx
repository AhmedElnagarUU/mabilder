import { toJsonLdText } from "./json-ld";

export function JsonLd({ data }: { data: object[] }) {
  return data.map((item, index) => (
    <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdText(item) }} />
  ));
}
