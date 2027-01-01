import assert from "node:assert/strict";
import { test } from "node:test";
import { headlineSize, letterCount } from "../../src/features/storefront/components/heroes/letters";
import { heroProduct } from "../../src/features/storefront/components/heroes/hero-product";
import type { HeroProps } from "../../src/features/storefront/components/heroes/types";

const sizes = (headline: string) => headlineSize(headline) as Record<string, number>;

test("very large words fit: the longest word and the length of the headline are measured", () => {
  assert.equal(letterCount("ab"), 4);
  assert.ok(letterCount("mmmmm") > letterCount("iiiii"));
  assert.equal(sizes("See all glasses")["--word"], 7);
  assert.ok(sizes("A headline that is as long as a seller can type here")["--long"] < sizes("Short one")["--long"]);
  assert.equal(sizes("")["--word"], 4);
});

test("the first screen shows the featured product, else the first that can be bought", () => {
  const products = [{ id: "a", soldOut: true }, { id: "b", soldOut: false }, { id: "c", soldOut: false }] as HeroProps["products"];
  const store = (productId?: string) =>
    ({ design: productId ? { sections: [{ type: "featured", productId }] } : null }) as unknown as HeroProps["store"];

  assert.equal(heroProduct({ store: store(), products })?.id, "b");
  assert.equal(heroProduct({ store: store("c"), products })?.id, "c");
  assert.equal(heroProduct({ store: store("gone"), products })?.id, "b");
  assert.equal(heroProduct({ store: store(), products: products.slice(0, 1) }), undefined);
});
