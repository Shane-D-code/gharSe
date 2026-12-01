import { cn } from '../../utils/cn'

const ink = '#5B4030'

/** Hand-drawn thali used in the craving hero and landing page. */
export function ThaliArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 250" className={cn('h-auto w-full', className)} role="img" aria-label="Hand-drawn Indian thali">
      <ellipse cx="160" cy="218" rx="108" ry="11" fill="#75432D" opacity=".1" />
      <ellipse cx="160" cy="146" rx="124" ry="86" fill="#FDF6EA" stroke={ink} strokeWidth="2" />
      <ellipse cx="160" cy="146" rx="114" ry="76" fill="#FFF9F0" stroke="#F6C96B" strokeWidth="2" />
      <ellipse cx="160" cy="146" rx="105" ry="67" fill="#FFFBF4" stroke="#E8D8C0" strokeWidth="1.5" />

      {/* rice */}
      <path
        d="M66 139c0-17 13-29 31-29s30 12 30 29c0 12-13 19-30 19s-31-7-31-19Z"
        fill="#FFFDF7"
        stroke={ink}
        strokeWidth="1.6"
      />
      <path d="M79 125c4-5 10-7 17-6M91 133c5-3 10-3 14-1M80 142c3-4 8-5 12-4M101 144c4-2 7-2 10 0" stroke="#D9C9AB" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M71 133c3-12 13-19 26-19" stroke="#F6C96B" strokeWidth="3" strokeLinecap="round" opacity=".6" />

      {/* rajma bowl */}
      <circle cx="194" cy="108" r="33" fill="#FCE1CF" stroke={ink} strokeWidth="1.6" />
      <circle cx="194" cy="108" r="27" fill="#9C4531" />
      <circle cx="194" cy="108" r="27" fill="none" stroke="#6E2B1E" strokeWidth="2" opacity=".6" />
      {[
        [185, 99],
        [201, 97],
        [210, 108],
        [196, 111],
        [184, 113],
        [194, 120],
        [207, 119],
      ].map(([cx, cy], index) => (
        <ellipse key={index} cx={cx} cy={cy} rx="4.4" ry="3.1" fill="#C4664A" stroke="#6E2B1E" strokeWidth=".9" transform={`rotate(${index * 32} ${cx} ${cy})`} />
      ))}
      <path d="M180 95c-4-6-1-12 3-14" stroke="#8DB7A0" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* dal */}
      <circle cx="248" cy="151" r="25" fill="#FEF1DE" stroke={ink} strokeWidth="1.6" />
      <circle cx="248" cy="151" r="19" fill="#E7B34F" />
      <path d="M236 149c3 4 6 4 8 0M249 155c3 3 6 2 7-1M242 158c2-2 5-3 7-1" stroke="#A9741F" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M241 143c2-3 4-3 5 0" stroke="#6C9B83" strokeWidth="1.8" strokeLinecap="round" />

      {/* sabzi */}
      <circle cx="137" cy="184" r="26" fill="#F0F6F2" stroke={ink} strokeWidth="1.6" />
      <circle cx="137" cy="184" r="20" fill="#D7E5C4" />
      <path d="M124 179c4-5 10-4 11 2M137 176c4-2 8 0 8 5M126 189c4-1 7 1 8 4M143 189c3-2 7-2 9 0" stroke="#5F8A5E" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="132" cy="184" r="2.4" fill="#F6C96B" />
      <circle cx="146" cy="181" r="2" fill="#F47755" />

      {/* rotis */}
      <g>
        <ellipse cx="60" cy="184" rx="31" ry="10" fill="#E6C48D" stroke={ink} strokeWidth="1.4" />
        <ellipse cx="60" cy="177" rx="31" ry="10" fill="#F6DCA8" stroke={ink} strokeWidth="1.4" />
        <ellipse cx="60" cy="170" rx="31" ry="10" fill="#FCE9C2" stroke={ink} strokeWidth="1.4" />
        <path d="M40 168c5-2 10-1 13 1M56 172c6-2 12-1 16 1M45 162c4-2 8-1 10 0" stroke="#D2A960" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* achar */}
      <circle cx="262" cy="103" r="15" fill="#F9DF9F" stroke={ink} strokeWidth="1.5" />
      <path d="M254 100c3 1 5 3 6 6M261 97c1 4 3 6 5 7M259 108c3-1 6-1 8 1" stroke="#CE4A2B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M265 94c-1-4 1-6 3-8" stroke="#6C9B83" strokeWidth="1.8" strokeLinecap="round" />

      {/* salad */}
      <g>
        <path d="M258 190c-8-3-13-10-11-16 7-1 13 5 14 12" fill="#A9CBB6" stroke={ink} strokeWidth="1.2" />
        <path d="M259 191c7-4 11-11 8-16-6 0-11 7-11 14" fill="#8DB7A0" stroke={ink} strokeWidth="1.2" />
        <circle cx="264" cy="186" r="5" fill="#F47755" stroke={ink} strokeWidth="1.1" />
      </g>

      {/* steam */}
      <path d="M186 62c-5-6 5-9 0-16M198 58c-4-5 4-8 0-14M210 65c-5-6 5-9 0-15" stroke="#8DB7A0" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M78 103c-4-5 3-8 0-13" stroke="#F47755" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".7" />

      <g opacity=".55">
        <path d="M287 55l1.6 4.6 4.8 1.6-4.8 1.7-1.6 4.6-1.6-4.6-4.7-1.7 4.7-1.6L287 55Z" fill="#F6C96B" />
        <path d="M34 87l1.2 3.5 3.6 1.2-3.6 1.3L34 96.7l-1.2-3.5-3.6-1.3 3.6-1.2L34 87Z" fill="#F47755" />
      </g>
    </svg>
  )
}

/** Simmering handi on a flame — the "we'll cook it" motif. */
export function PotArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 220" className={cn('h-auto w-full', className)} role="img" aria-label="Hand-drawn cooking pot">
      <circle cx="130" cy="108" r="92" fill="#F6C96B" opacity=".22" />
      <ellipse cx="132" cy="199" rx="82" ry="9" fill="#75432D" opacity=".12" />
      <path d="M84 188c4-9 8-11 11-2 4-13 9-13 13 0 5-10 9-9 12 2 3-7 7-6 9 2" stroke="#F47755" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M160 188c3-10 7-12 10-2 3-11 7-11 10 0 4-8 7-7 9 1" stroke="#F6C96B" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="132" cy="184" rx="72" ry="9" fill="#75432D" opacity=".55" />
      <rect x="94" y="176" width="76" height="8" rx="4" fill="#8F5A40" />
      <path d="M90 110h84l-7 61c-1 8-8 12-16 12h-38c-8 0-15-4-16-12l-7-61Z" fill="#75432D" stroke={ink} strokeWidth="2" />
      <path d="M96 118h72l-4 40c-20 8-44 8-64 0l-4-40Z" fill="#8F5A40" opacity=".75" />
      <path d="M83 108c0-7 5-11 12-11h74c7 0 12 4 12 11v6c0 5-5 8-12 8H95c-7 0-12-3-12-8v-6Z" fill="#9A6247" stroke={ink} strokeWidth="2" />
      <path d="M100 98c2-5 7-8 12-8h40c5 0 10 3 12 8" fill="#B47A5A" stroke={ink} strokeWidth="1.5" />
      <path d="M72 120c-10 0-14 7-14 14s5 13 13 13M190 120c10 0 14 7 14 14s-5 13-13 13" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M104 98c-8-12 4-18-2-30M132 94c-10-14 6-21 0-36M158 98c-8-12 5-18 0-30" stroke="#8DB7A0" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".9" />
      <path d="M184 74c13-14 27-11 28 2 1 10-10 15-19 7-5-5-6-12-2-16" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      <path d="M206 72c3-2 6 0 6 3" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      <g>
        <circle cx="50" cy="172" r="14" fill="#F47755" stroke={ink} strokeWidth="1.6" />
        <path d="M50 158c-1-4 2-6 4-7M50 158c-4-2-7-1-9 1M50 158c4-1 6-2 7-5" stroke="#6C9B83" strokeWidth="2" strokeLinecap="round" />
        <path d="M204 186c-4-1-8 1-9 5" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g>
        <path d="M188 166c-10-2-17-10-16-18 9-2 17 6 18 16Z" fill="#A9CBB6" stroke={ink} strokeWidth="1.4" />
        <path d="M189 167c8-3 13-11 10-18-7 0-12 8-12 16" fill="#8DB7A0" stroke={ink} strokeWidth="1.4" />
      </g>
      <path d="M24 118c8-2 14 1 18 6M30 134c7-3 13-1 17 3" stroke="#F6C96B" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
    </svg>
  )
}

/** A warm home-kitchen vignette for landing + seller branding. */
export function KitchenArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={cn('h-auto w-full', className)} role="img" aria-label="A home kitchen illustration">
      <rect x="8" y="12" width="384" height="276" rx="26" fill="#FDF3E4" stroke="#E7D3B4" />
      <circle cx="322" cy="62" r="30" fill="#F6C96B" opacity=".45" />
      <path d="M60 158c0-58 42-92 94-92s94 34 94 92Z" fill="#F8EEDB" stroke={ink} strokeWidth="1.5" />
      <path d="M80 156c0-44 32-72 74-72s74 28 74 72Z" fill="#FCE1CF" />
      <path d="M102 156c0-32 22-52 52-52s52 20 52 52Z" fill="#FDF3E4" />
      <path d="M154 104v52M154 130h-30M154 146h30" stroke="#8DB7A0" strokeWidth="3" strokeLinecap="round" />

      {/* shelf */}
      <path d="M42 76h88M258 88h96" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      <g>
        <rect x="48" y="48" width="18" height="28" rx="4" fill="#F47755" stroke={ink} strokeWidth="1.5" />
        <rect x="72" y="38" width="20" height="38" rx="4" fill="#F6C96B" stroke={ink} strokeWidth="1.5" />
        <rect x="98" y="54" width="16" height="22" rx="3" fill="#8DB7A0" stroke={ink} strokeWidth="1.5" />
        <path d="M50 48c2-4 5-5 7-2M75 38c2-4 6-5 8-2M100 54c2-3 4-3 6-1" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <g>
        <path d="M272 70c0-10 6-16 13-16s13 6 13 16Z" fill="#E9A2B8" stroke={ink} strokeWidth="1.4" />
        <path d="M298 70h-26" stroke={ink} strokeWidth="1.4" />
        <path d="M310 58c5-2 9 0 10 4s-2 8-7 8" fill="#8DB7A0" stroke={ink} strokeWidth="1.3" />
        <path d="M322 46c2-4 5-4 6 0" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
      </g>

      {/* shelf plants + jars */}
      <g>
        <path d="M334 65c0-12 8-20 18-22 1 12-7 21-18 22Z" fill="#A9CBB6" stroke={ink} strokeWidth="1.3" />
        <path d="M334 65c-8-6-13-15-11-22 8 2 13 11 12 20" fill="#8DB7A0" stroke={ink} strokeWidth="1.3" />
        <path d="M330 65h16l-2 15h-12Z" fill="#FCE1CF" stroke={ink} strokeWidth="1.3" />
      </g>

      {/* hanging utensils */}
      <path d="M240 44v22M240 66c-2 6-7 8-11 6" stroke={ink} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <ellipse cx="225" cy="77" rx="7" ry="9" fill="#B47A5A" stroke={ink} strokeWidth="1.4" />

      {/* chef */}
      <g>
        <path d="M72 292c0-44 24-66 54-66s54 22 54 66Z" fill="#F47755" stroke={ink} strokeWidth="1.6" />
        <path d="M100 236l26 26 26-26" fill="none" stroke="#A83C24" strokeWidth="2" />
        <path d="M126 222c-10 0-17 6-17 15v17c0 7 8 12 17 12s17-5 17-12v-17c0-9-7-15-17-15Z" fill="#EAC09A" stroke={ink} strokeWidth="1.6" />
        <circle cx="126" cy="218" r="27" fill="#EAC09A" stroke={ink} strokeWidth="1.6" />
        <path d="M99 216c-2-24 11-35 27-35s29 11 27 35c-4-12-12-17-27-17s-23 5-27 17Z" fill="#3C2A22" stroke={ink} strokeWidth="1.5" />
        <circle cx="160" cy="196" r="12" fill="#3C2A22" stroke={ink} strokeWidth="1.4" />
        <circle cx="126" cy="206" r="2.2" fill="#F47755" />
        <circle cx="117" cy="220" r="2.2" fill={ink} />
        <circle cx="135" cy="220" r="2.2" fill={ink} />
        <path d="M120 229c4 4 8 4 12 0" stroke={ink} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <ellipse cx="109" cy="226" rx="4" ry="2.4" fill="#F47755" opacity=".4" />
        <ellipse cx="143" cy="226" rx="4" ry="2.4" fill="#F47755" opacity=".4" />
        <path d="M112 258h28M112 268h22" stroke="#FCE1CF" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      </g>

      {/* counter */}
      <path d="M180 232h192v60H180Z" fill="#F8EEDB" />
      <path d="M180 224h192v10H180Z" fill="#E8D8C0" stroke={ink} strokeWidth="1.5" />
      <path d="M180 224h192" stroke={ink} strokeWidth="1.5" />

      {/* stove + pot */}
      <g>
        <rect x="232" y="208" width="90" height="16" rx="5" fill="#75432D" stroke={ink} strokeWidth="1.5" />
        <ellipse cx="277" cy="207" rx="28" ry="5" fill="#5B4030" />
        <path d="M252 206c2-17 8-27 25-27s23 10 25 27Z" fill="#9A6247" stroke={ink} strokeWidth="1.6" />
        <path d="M246 182h62v6h-62Z" fill="#75432D" stroke={ink} strokeWidth="1.5" />
        <path d="M266 172c-5-6 3-9 0-15M281 168c-4-5 2-8 0-13" stroke="#8DB7A0" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M247 182c-8 0-11 5-11 10s4 9 10 9M308 182c8 0 11 5 11 10s-4 9-10 9" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>

      {/* rolling board + roti */}
      <g>
        <ellipse cx="345" cy="202" rx="24" ry="7" fill="#E6C48D" stroke={ink} strokeWidth="1.3" />
        <ellipse cx="345" cy="197" rx="24" ry="7" fill="#FCE9C2" stroke={ink} strokeWidth="1.3" />
        <rect x="326" y="181" width="38" height="5" rx="2.5" fill="#B47A5A" stroke={ink} strokeWidth="1.2" transform="rotate(-8 345 183)" />
      </g>

      {/* herb + chilli hanging */}
      <g>
        <path d="M350 112c-10 8-13 22-8 34M350 112c9 9 11 21 6 33" stroke="#6C9B83" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M345 124c-6-1-9-5-9-9 5-1 9 2 10 6M354 132c5-2 8-5 8-10-4 0-8 3-9 7M349 142c-5 1-8-2-9-6 4-1 8 1 10 4" fill="#8DB7A0" stroke={ink} strokeWidth="1.1" />
      </g>

      {/* stool */}
      <g opacity=".9">
        <path d="M52 268h44v5H52Z" fill="#B47A5A" stroke={ink} strokeWidth="1.3" />
        <path d="M58 273v18M90 273v18M58 280h32" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** Delivery scooter carrying a tiffin — tracking + checkout motif. */
export function DeliveryArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 200" className={cn('h-auto w-full', className)} role="img" aria-label="Home food delivery illustration">
      <circle cx="196" cy="72" r="48" fill="#F6C96B" opacity=".35" />
      <path d="M18 166h248" stroke="#E7D3B4" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
      <circle cx="106" cy="153" r="25" fill="#FDF6EA" stroke={ink} strokeWidth="3" />
      <circle cx="106" cy="153" r="10" fill="#F6C96B" stroke={ink} strokeWidth="2" />
      <circle cx="204" cy="153" r="25" fill="#FDF6EA" stroke={ink} strokeWidth="3" />
      <circle cx="204" cy="153" r="10" fill="#F6C96B" stroke={ink} strokeWidth="2" />
      <path d="M70 132c-6-28 4-48 32-50h32l17 47" fill="#8DB7A0" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M80 124h64l8 20H92Z" fill="#A9CBB6" stroke={ink} strokeWidth="2" />
      <path d="M130 82h25l13 39h-25Z" fill="#8DB7A0" stroke={ink} strokeWidth="2" />
      <path d="M158 121h33c8 0 13 5 13 13" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M105 75c1-12 9-18 21-18" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="83" cy="82" r="9" fill="#FFF6E8" stroke={ink} strokeWidth="2" />
      <path d="M105 60h-28" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <g>
        <rect x="178" y="92" width="42" height="14" rx="4" fill="#F6C96B" stroke={ink} strokeWidth="1.8" />
        <rect x="178" y="106" width="42" height="14" rx="4" fill="#F47755" stroke={ink} strokeWidth="1.8" />
        <rect x="178" y="120" width="42" height="14" rx="4" fill="#8DB7A0" stroke={ink} strokeWidth="1.8" />
        <path d="M199 86c-2-4 2-6 0-10M208 86c-2-4 2-6 0-10" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <path d="M32 92h38M22 110h30M38 128h22" stroke={ink} strokeWidth="2.6" strokeLinecap="round" opacity=".35" />
      <path d="M244 120c7-2 12 1 15 5M238 134c6-2 10 0 13 3" stroke="#F47755" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
    </svg>
  )
}

/** Small empty state bowl. */
export function BowlArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 140" className={cn('h-auto w-full', className)} role="img" aria-label="Empty bowl illustration">
      <ellipse cx="80" cy="119" rx="48" ry="7" fill="#75432D" opacity=".1" />
      <path d="M25 62h110c-2 35-25 52-55 52S27 97 25 62Z" fill="#FDF6EA" stroke={ink} strokeWidth="2" />
      <path d="M38 76h84" stroke="#F6C96B" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <path d="M56 60c-4-9 4-13 0-23M80 56c-4-10 4-14 0-25M103 60c-4-9 4-13 0-23" stroke="#8DB7A0" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".7" />
      <path d="M138 40c4-8 11-9 16-5M132 28c2-5 7-7 11-5" stroke="#F47755" strokeWidth="2.2" strokeLinecap="round" opacity=".6" />
      <path d="M29 48c3-7 10-9 15-5" stroke="#F6C96B" strokeWidth="2.2" strokeLinecap="round" opacity=".8" />
    </svg>
  )
}
