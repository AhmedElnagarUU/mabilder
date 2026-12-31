// Thin line icons of the store pages.
import type { ReactNode } from "react";

function Line({ children, className = "s-icon" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

export function BagIcon() {
  return <Line><path d="M5 8h14l-1 12.5H6L5 8Z" /><path d="M9 10.5V6.5a3 3 0 0 1 6 0v4" /></Line>;
}

export function MenuIcon() {
  return <Line><path d="M4 8h16M4 16h16" /></Line>;
}

export function CloseIcon() {
  return <Line><path d="m6 6 12 12M18 6 6 18" /></Line>;
}

export function PlusIcon() {
  return <Line><path d="M12 5v14M5 12h14" /></Line>;
}

export function TruckIcon() {
  return <Line><path d="M3 6.5h11v10H3zM14 10h4l3 3.5v3h-7z" /><circle cx="7.5" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></Line>;
}

export function CashIcon() {
  return <Line><rect x="3" y="6.5" width="18" height="11" rx="1.5" /><circle cx="12" cy="12" r="2.6" /><path d="M6 12h.01M18 12h.01" /></Line>;
}

export function ChatIcon() {
  return <Line><path d="M4 5.5h16v11H10l-4 3.5v-3.5H4z" /><path d="M8 9.5h8M8 12.5h5" /></Line>;
}

export function WhatsappIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.5 3.9 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3Z" />
    </svg>
  );
}
