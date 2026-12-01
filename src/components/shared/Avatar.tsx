import { useId } from 'react'
import type { AvatarTone } from '../../types'
import { cn, initials } from '../../utils/cn'

const toneStyles: Record<AvatarTone, string> = {
  coral: 'bg-coral-100 text-coral-700 border-coral-200',
  mango: 'bg-mango-100 text-mango-600 border-mango-300/70',
  sage: 'bg-sage-100 text-sage-700 border-sage-200',
  berry: 'bg-berry-100 text-berry-600 border-berry-200',
  peach: 'bg-peach-100 text-brown border-peach-300',
}

const avatarSizes = {
  xs: 'size-6 text-[9px]',
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-[13px]',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
}

export function PersonAvatar({
  name,
  tone = 'sage',
  size = 'sm',
  className,
}: {
  name: string
  tone?: AvatarTone
  size?: keyof typeof avatarSizes
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border font-display tracking-tight shadow-[inset_0_1px_0_rgba(255,255,255,.5)]',
        toneStyles[tone],
        avatarSizes[size],
        className,
      )}
      title={name}
      aria-label={name}
    >
      {initials(name) || 'G'}
    </span>
  )
}

const palettes = [
  { skin: '#EAC09A', hair: '#3C2A22', cloth: '#F47755', drape: '#F9DF9F', bg: '#FCE1CF' },
  { skin: '#DDA476', hair: '#2E211B', cloth: '#F6C96B', drape: '#FCE1CF', bg: '#FEF1DE' },
  { skin: '#E7B78E', hair: '#5B3A2A', cloth: '#8DB7A0', drape: '#FCF1F5', bg: '#E1EDE5' },
  { skin: '#C98F66', hair: '#211815', cloth: '#E9A2B8', drape: '#FFF6E8', bg: '#F9E2EA' },
  { skin: '#E3AE86', hair: '#4A3026', cloth: '#8DB7A0', drape: '#FCE1CF', bg: '#FEF0E7' },
  { skin: '#D49A6E', hair: '#2B1F1A', cloth: '#F47755', drape: '#F9DF9F', bg: '#FCE1CF' },
  { skin: '#E9C3A2', hair: '#6B4B3D', cloth: '#E9A2B8', drape: '#F6C96B', bg: '#F9E2EA' },
]

const ink = '#5B4030'

export function ChefAvatar({
  variant = 1,
  tone = 'coral',
  name = 'Home chef',
  size = 40,
  className,
  showVerified = false,
}: {
  variant?: number
  tone?: AvatarTone
  name?: string
  size?: number
  className?: string
  showVerified?: boolean
}) {
  const id = useId().replace(/:/g, '')
  const palette = palettes[Math.abs(variant) % palettes.length]
  const isScarf = variant % 7 === 5
  const isLongHair = variant % 7 === 4
  const isBob = variant % 7 === 3
  const isBun = !isScarf && !isLongHair && !isBob

  return (
    <span
      className={cn('relative inline-flex shrink-0', className)}
      style={{ width: size, height: size }}
      title={name}
      aria-label={name}
    >
      <svg viewBox="0 0 80 80" className="size-full" role="img">
        <defs>
          <clipPath id={`avatar-clip-${id}`}>
            <circle cx="40" cy="40" r="39" />
          </clipPath>
        </defs>
        <circle cx="40" cy="40" r="39" fill={palette.bg} stroke={toneStyles[tone].includes('coral') ? '#F2C7D5' : '#E7D3B4'} strokeWidth="1" />
        <g clipPath={`url(#avatar-clip-${id})`}>
          <circle cx="12" cy="14" r="7" fill="#FFFFFF" opacity=".22" />
          <circle cx="68" cy="20" r="10" fill="#FFFFFF" opacity=".18" />
          <circle cx="60" cy="66" r="12" fill="#FFFFFF" opacity=".14" />
          <path d="M8 80c2-15 13-23 32-23s30 8 32 23Z" fill={palette.cloth} stroke={ink} strokeWidth="1.5" />
          <path d="M40 57c-6 0-10 2-13 5l5 18h16l5-18c-3-3-7-5-13-5Z" fill={palette.drape} stroke={ink} strokeWidth="1.2" />
          <path d="M34 61l6 7 6-7" fill="none" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M34 54v8c0 3 2.7 5 6 5s6-2 6-5v-8Z" fill={palette.skin} stroke={ink} strokeWidth="1.4" />
          <ellipse cx="40" cy="39" rx="14" ry="15.5" fill={palette.skin} stroke={ink} strokeWidth="1.5" />
          <ellipse cx="25.5" cy="40" rx="3.2" ry="4" fill={palette.skin} stroke={ink} strokeWidth="1.3" />
          <ellipse cx="54.5" cy="40" rx="3.2" ry="4" fill={palette.skin} stroke={ink} strokeWidth="1.3" />

          {isScarf ? (
            <>
              <path d="M23 38c-1-16 7-23 17-23s18 7 17 23c-1 6-3 9-4 12H27c-1-3-3-6-4-12Z" fill={palette.drape} stroke={ink} strokeWidth="1.4" />
              <path d="M28 33c3-7 8-10 12-10s9 3 12 10c-4-3-8-4-12-4s-8 1-12 4Z" fill={palette.hair} opacity=".8" />
              <path d="M25 49c-2 10 0 20 5 28M55 49c2 10 0 20-5 28" stroke={ink} strokeWidth="1.2" fill="none" />
            </>
          ) : (
            <>
              <path
                d="M26 37c-1.5-13 5-20 14-20s15.5 7 14 20c-2.5-6-6-9-14-9s-11.5 3-14 9Z"
                fill={palette.hair}
                stroke={ink}
                strokeWidth="1.4"
              />
              {isBun ? <circle cx="55" cy="22" r="7.5" fill={palette.hair} stroke={ink} strokeWidth="1.4" /> : null}
              {isBun ? <circle cx="55" cy="22" r="3" fill="none" stroke={palette.bg} strokeWidth="1" opacity=".7" /> : null}
              {isLongHair ? (
                <>
                  <path d="M26 34c-2 12-1 22 2 31l-7 1c-3-11-2-25 5-32ZM54 34c2 12 1 22-2 31l7 1c3-11 2-25-5-32Z" fill={palette.hair} stroke={ink} strokeWidth="1.2" />
                </>
              ) : null}
              {isBob ? (
                <>
                  <path d="M26 34c-2 10 0 17 4 21l-5 2c-5-7-5-17-3-23ZM54 34c2 10 0 17-4 21l5 2c5-7 5-17 3-23Z" fill={palette.hair} stroke={ink} strokeWidth="1.2" />
                </>
              ) : null}
              {variant % 7 === 6 ? (
                <g>
                  <circle cx="28" cy="28" r="2.6" fill="#F6C96B" stroke={ink} strokeWidth=".9" />
                  <circle cx="24" cy="31" r="2.2" fill="#F47755" stroke={ink} strokeWidth=".9" />
                  <circle cx="30" cy="32" r="2" fill="#FFF6E8" stroke={ink} strokeWidth=".9" />
                </g>
              ) : null}
            </>
          )}

          <path d="M32.5 38.5c1.1-.8 3-.8 4 0M43.5 38.5c1.1-.8 3-.8 4 0" stroke={ink} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <circle cx="34.5" cy="41" r="1.5" fill={ink} />
          <circle cx="45.5" cy="41" r="1.5" fill={ink} />
          <path d="M39.5 44.5c0 1 .4 1.6 1 2" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M35.5 48c2.4 2 6.6 2 9 0" stroke={ink} strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <circle cx="40" cy="36.5" r="1.2" fill="#F47755" />
          <ellipse cx="31" cy="45.5" rx="3" ry="1.7" fill="#F47755" opacity=".33" />
          <ellipse cx="49" cy="45.5" rx="3" ry="1.7" fill="#F47755" opacity=".33" />
          <circle cx="54.5" cy="47" r="1.7" fill="#F6C96B" stroke={ink} strokeWidth=".9" />
          <circle cx="25.5" cy="47" r="1.7" fill="#F6C96B" stroke={ink} strokeWidth=".9" />
        </g>
        <circle cx="40" cy="40" r="39" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity=".55" />
      </svg>
      {showVerified ? (
        <span className="absolute -bottom-0.5 -right-0.5 flex size-[38%] min-h-4 min-w-4 items-center justify-center rounded-full border-2 border-paper bg-sage-400 text-paper">
          <svg viewBox="0 0 12 12" className="size-[55%]" fill="none">
            <path d="M2.5 6.2 5 8.6l4.5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : null}
    </span>
  )
}

export function AvatarStack({
  members,
  total,
  size = 'sm',
  className,
}: {
  members: { name: string; tone: AvatarTone }[]
  total?: number
  size?: keyof typeof avatarSizes
  className?: string
}) {
  const shown = members.slice(0, 4)
  const remainder = Math.max(0, (total ?? members.length) - shown.length)
  return (
    <div className={cn('flex items-center', className)}>
      <div className="flex -space-x-2">
        {shown.map((member, index) => (
          <PersonAvatar
            key={`${member.name}-${index}`}
            name={member.name}
            tone={member.tone}
            size={size}
            className="ring-2 ring-paper"
          />
        ))}
      </div>
      {remainder > 0 ? (
        <span className={cn('ml-2 font-sans text-[10px] font-bold text-brown/70')}>
          +{remainder} more
        </span>
      ) : null}
    </div>
  )
}
