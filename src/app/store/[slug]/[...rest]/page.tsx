import { notFound } from "next/navigation";

// Any other path of a store (and, on a store address, any path of the app) is the store's 404.
export default function UnknownStorePage(): never {
  notFound();
}
