import { useEffect } from "react";
import { useRouter } from "@/shared/i18n/navigation";

// A theme is reviewed and used in another tab, so this one reads the store again when the seller comes back to it.
export function useFreshOnReturn(): void {
  const router = useRouter();

  useEffect(() => {
    function refresh(): void {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }

    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);
}
