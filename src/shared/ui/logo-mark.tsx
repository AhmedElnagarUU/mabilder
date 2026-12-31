// The BOCHKE mark: the letter B as a shopping bag, in white. Same drawing as src/app/icon.svg.
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`text-white ${className}`} aria-hidden>
      <path d="M10 11V8.4a4.6 4.6 0 0 1 9.2 0V11" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8 10h11.4a5.7 5.7 0 0 1 4.2 9.5A5.6 5.6 0 0 1 20.2 30H8a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2ZM11 14.3v3.4h7.6a1.7 1.7 0 0 0 0-3.4ZM11 22v3.7h8.3a1.85 1.85 0 0 0 0-3.7Z"
      />
    </svg>
  );
}
