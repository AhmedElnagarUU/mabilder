import { whatsappUrl } from "../links";
import { WhatsappIcon } from "@/shared/ui/whatsapp-icon";

export function WhatsappButton({ phone, label }: { phone: string; label: string }) {
  return (
    <a
      href={whatsappUrl(phone)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="s-whatsapp fixed end-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1faa53] text-white shadow-lg shadow-black/25"
    >
      <WhatsappIcon />
    </a>
  );
}
