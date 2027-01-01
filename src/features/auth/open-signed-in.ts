import { getPathname } from "@/shared/i18n/navigation";

// A full page load, not the router: pages loaded ahead while signed out are remembered as
// "go to sign-in", and the router would follow that back to the form.
export function openSignedIn(nextPath: string, locale: string): void {
  window.location.replace(getPathname({ href: nextPath, locale }));
}
