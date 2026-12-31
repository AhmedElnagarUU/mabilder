// The BOCHKE mark: a shopping bag with the letter B cut out of it. Same drawing as src/app/icon.svg.
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="bochke-mark" x1="5" y1="3" x2="27" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c5fbee" />
          <stop offset="0.45" stopColor="#5eead4" />
          <stop offset="1" stopColor="#14a394" />
        </linearGradient>
      </defs>
      <path
        d="M11 10.5V8a5 5 0 0 1 10 0v2.5"
        fill="none"
        stroke="url(#bochke-mark)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        fill="url(#bochke-mark)"
        fillRule="evenodd"
        d="M7.6 9.5h16.8a2.6 2.6 0 0 1 2.6 2.4l1.1 14.2a3.6 3.6 0 0 1-3.6 3.9h-17a3.6 3.6 0 0 1-3.6-3.9L5 11.9a2.6 2.6 0 0 1 2.6-2.4ZM11.4 13.4v13h5.7c2.7 0 4.5-1.5 4.5-3.8 0-1.6-.9-2.8-2.3-3.2 1-.5 1.6-1.4 1.6-2.6 0-2.1-1.6-3.4-4.1-3.4Zm2.9 2.4h2c1 0 1.6.5 1.6 1.4s-.6 1.4-1.6 1.4h-2Zm0 5h2.5c1.1 0 1.8.6 1.8 1.6s-.7 1.6-1.8 1.6h-2.5Z"
      />
    </svg>
  );
}
