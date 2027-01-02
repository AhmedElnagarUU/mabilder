import { useState } from "react";
import { sendRequest, type ErrorCode } from "@/features/shop/request";
import { useRouter } from "@/shared/i18n/navigation";
import type { OwnContent } from "../../types";

// The only time the work of the Customize page goes to the server.
export function usePublish(ended: boolean) {
  const router = useRouter();
  const [failure, setFailure] = useState<ErrorCode | null>(ended ? "subscription_required" : null);

  // The key of the look the store has now, or null when it was not published.
  async function publish(content: OwnContent): Promise<string | null> {
    const result = await sendRequest<{ startedFrom: string }>("/api/designs/custom", "POST", content);

    setFailure(result.ok ? null : result.code);

    // The dashboard pages that were opened before show the new look too.
    if (result.ok) {
      router.refresh();
    }

    return result.ok ? result.data.startedFrom : null;
  }

  return { failure, publish };
}
