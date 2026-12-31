// The BOCHKE mark: four white petals. Same drawing as src/app/icon.svg.
export function LogoMark({ className = "h-[23px] w-[23px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 text-white ${className}`} aria-hidden>
      <path
        fill="currentColor"
        d="M15 15V8.5A6.5 6.5 0 0 0 8.5 2H2v6.5A6.5 6.5 0 0 0 8.5 15ZM17 15h6.5A6.5 6.5 0 0 0 30 8.5V2h-6.5A6.5 6.5 0 0 0 17 8.5ZM17 17v6.5a6.5 6.5 0 0 0 6.5 6.5H30v-6.5a6.5 6.5 0 0 0-6.5-6.5ZM15 17H8.5A6.5 6.5 0 0 0 2 23.5V30h6.5a6.5 6.5 0 0 0 6.5-6.5Z"
      />
    </svg>
  );
}
