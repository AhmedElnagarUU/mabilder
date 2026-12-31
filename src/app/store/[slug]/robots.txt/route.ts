import { storeRobotsResponse } from "@/features/storefront/seo/store-files";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return storeRobotsResponse((await params).slug);
}
