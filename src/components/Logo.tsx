export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path
        d="M16 3.5 26 9.25v11.5L16 26.5 6 20.75V9.25Z M16 10.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9Z"
        fill="#f2b705"
        fillRule="evenodd"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <rect x="4" y="28" width="24" height="2.5" rx="1.25" fill="currentColor" />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark className="size-8 shrink-0" />
      <span className="font-display text-2xl font-bold leading-none tracking-tight">Pañol</span>
    </span>
  )
}
