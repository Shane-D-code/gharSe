export function ScribbleUnderline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 14" aria-hidden="true" className={className} fill="none">
      <path
        d="M2 8.5c26-4.6 53-6.3 79-5 23 1.2 48 4.8 77 1.5M14 12c31-3.3 61-3.6 92-1.6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="320"
        strokeDashoffset="0"
        className="animate-draw-line"
      />
    </svg>
  )
}

export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className} fill="currentColor">
      <path d="M10 0c.6 4.9 2.5 7.4 7 9-4.5 1.6-6.4 4.1-7 9-.6-4.9-2.5-7.4-7-9 4.5-1.6 6.4-4.1 7-9Z" />
      <path
        d="M17 13c.2 1.7.9 2.5 2.5 3-1.6.5-2.3 1.3-2.5 3-.2-1.7-.9-2.5-2.5-3 1.6-.5 2.3-1.3 2.5-3Z"
        opacity=".7"
      />
    </svg>
  )
}

export function HandArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" aria-hidden="true" className={className} fill="none">
      <path
        d="M6 5c17 4 28 14 32 31M28 30c4-2 8-2 12 0M32 39c5-2 9-1 12 2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M44 43c4-5 8-9 14-12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function StarDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <path
        d="M12 2.5 14.3 9l6.7.2-5.3 4.1 1.8 6.5-5.5-3.8-5.5 3.8 1.8-6.5L3 9.2 9.7 9 12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ChilliDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none">
      <path
        d="M19 12c-3-4-7-5-9-2 1 5 4 7 7 7"
        stroke="#5B4030"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M19 12c5 4 8 11 8 17 0 6-3 10-8 11-4 1-7-3-5-7 1-2 4-3 5-6 2-5 1-10 0-15Z"
        fill="#F47755"
        stroke="#5B4030"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M20 17c2 4 3 9 2 14" stroke="#CE4A2B" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function TomatoDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none">
      <path
        d="M24 13c9 0 16 6 16 15 0 8-7 14-16 14S8 36 8 28c0-9 7-15 16-15Z"
        fill="#F47755"
        stroke="#5B4030"
        strokeWidth="1.6"
      />
      <path
        d="M24 13c-1-4 1-7 4-8M24 13c-3-3-6-3-9-1M24 13c3-1 5-3 6-6M24 13c-1-4-4-5-7-5"
        stroke="#6C9B83"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M17 23c1-3 3-4 5-4" stroke="#FFD7C9" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function LeafDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className} fill="none">
      <path
        d="M9 39C11 20 25 9 41 8c1 17-9 30-27 31"
        fill="#8DB7A0"
        stroke="#5B4030"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M11 37c9-9 17-14 27-25M21 30c-1-4-2-7-2-10M28 24c4 0 7 0 10-1" stroke="#5B4030" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function DabbaDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className={className} fill="none">
      <rect x="11" y="18" width="38" height="12" rx="3" fill="#F6C96B" stroke="#5B4030" strokeWidth="1.6" />
      <rect x="14" y="30" width="32" height="11" rx="3" fill="#F47755" stroke="#5B4030" strokeWidth="1.6" />
      <rect x="17" y="41" width="26" height="9" rx="3" fill="#8DB7A0" stroke="#5B4030" strokeWidth="1.6" />
      <path d="M30 10c0 3-2 4-2 6M24 12c0 2-1 3-1 4M36 12c0 2 1 3 1 4M30 18v0" stroke="#5B4030" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M11 21h-4c-2 0-3 2-3 4v3M49 21h4c2 0 3 2 3 4v3" stroke="#5B4030" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
