import { AnimatePresence, animate, motion, useMotionValue, useTransform, type HTMLMotionProps } from 'framer-motion'
import {
  Sparkles,
  ArrowLeft, Check, Coffee, Dices, Dumbbell, MountainSnow, Palette, Presentation, Utensils, X, Music, BookOpen,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AVATAR_TONES, PEOPLE } from './data'
import { EASE_IN_OUT, EASE_OUT, SPRING, useNav } from './nav'

// ───────────────────────── Photos ─────────────────────────
// Drop JPG/PNG/WebP files into src/assets/photos named after the cover keys
// (games, sketch, badminton, pottery, outdoors, food, workshop, priya, riya, ananya, face…)
// and they replace the illustrated fallbacks automatically.
const PHOTOS = import.meta.glob('./assets/photos/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' }) as Record<string, string>
export const photo = (key?: string) => {
  if (!key) return undefined
  const hit = Object.entries(PHOTOS).find(([p]) => p.split('/').pop()!.replace(/\.\w+$/, '') === key)
  return hit?.[1]
}

const COVER_ART: Record<string, { from: string; to: string; ink: string; Icon: typeof Coffee }> = {
  games: { from: '#ffcf9f', to: '#ff8a3d', ink: '#7a2e05', Icon: Dices },
  sketch: { from: '#f6e3c9', to: '#e5b98a', ink: '#6b4420', Icon: Palette },
  badminton: { from: '#cfe6dc', to: '#76b79a', ink: '#1f5a40', Icon: Dumbbell },
  pottery: { from: '#ecd2c0', to: '#c98d6a', ink: '#5e2f17', Icon: Palette },
  outdoors: { from: '#ffd6a8', to: '#f07b5a', ink: '#6b2414', Icon: MountainSnow },
  food: { from: '#ffe2b8', to: '#f5a54a', ink: '#6b3a05', Icon: Utensils },
  workshop: { from: '#dcdcf7', to: '#8f8fe0', ink: '#2f2f8a', Icon: Presentation },
  music: { from: '#f5d2e3', to: '#d97aa8', ink: '#5c1c3d', Icon: Music },
  books: { from: '#e6e1d6', to: '#b9ab8e', ink: '#4a3f28', Icon: BookOpen },
  other: { from: '#ffe7d4', to: '#ffb27a', ink: '#7a2e05', Icon: Sparkles },
}

export function Cover({ kind, className, style, rounded, children }: { kind: string; className?: string; style?: React.CSSProperties; rounded?: number; children?: ReactNode }) {
  const src = photo(kind)
  const art = COVER_ART[kind] ?? COVER_ART.games
  return (
    <div className={`cover ${className ?? ''}`} style={{ borderRadius: rounded, ...style }}>
      {src ? <img src={src} alt="" draggable={false} /> : (
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(150deg, ${art.from}, ${art.to})` }}>
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }} preserveAspectRatio="xMidYMid slice" viewBox="0 0 200 150">
            <circle cx="160" cy="20" r="46" fill="#fff" opacity=".18" />
            <circle cx="26" cy="138" r="54" fill="#fff" opacity=".14" />
            <circle cx="120" cy="120" r="18" fill={art.ink} opacity=".08" />
            <path d="M0 110 Q50 90 100 108 T200 100 V150 H0Z" fill={art.ink} opacity=".07" />
          </svg>
          <art.Icon size={44} strokeWidth={1.5} color={art.ink} style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', opacity: 0.55 }} />
        </div>
      )}
      {children}
    </div>
  )
}

// ───────────────────────── Avatars ─────────────────────────
export function Avatar({ id, size = 40, name, initials, tone, ring }: { id?: string; size?: number; name?: string; initials?: string; tone?: number; ring?: boolean }) {
  const p = id ? PEOPLE[id] : undefined
  const t = AVATAR_TONES[(tone ?? p?.tone ?? 1) % AVATAR_TONES.length]
  const ini = initials ?? p?.initials ?? (name ? name.slice(0, 2).toUpperCase() : '?')
  const src = photo(p?.photo ?? (id === 'me' ? 'ananya' : undefined))
  return (
    <span className="avatar" style={{ width: size, height: size, background: t.bg, color: t.fg, fontSize: size * 0.32, boxShadow: ring ? '0 0 0 2px #fff' : undefined }}>
      {src ? <img src={src} alt="" /> : ini}
    </span>
  )
}

export function AvatarStack({ ids, size = 24 }: { ids: string[]; size?: number }) {
  const tones = ['#ff9a3c', '#5b5bd6', '#2e9e6b']
  return (
    <span className="avatar-stack">
      {ids.slice(0, 3).map((id, i) => (
        <motion.span key={id} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.05 * i, ...SPRING }}
          className="avatar" style={{ width: size, height: size, background: tones[i % 3] }} />
      ))}
    </span>
  )
}

// ───────────────────────── Buttons ─────────────────────────
type BtnProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark'
  size?: 'small' | 'tiny'
  loading?: boolean
  loadingText?: string
  icon?: ReactNode
  children?: ReactNode
}
// Press state: Figma "State=Pressed" variant, SMART_ANIMATE 80ms ease-out.
export function Button({ variant = 'primary', size, loading, loadingText, icon, children, className, disabled, ...rest }: BtnProps) {
  return (
    <motion.button
      className={`btn ${variant} ${size ?? ''} ${className ?? ''}`}
      whileTap={disabled || loading ? undefined : { scale: 0.97, transition: { duration: 0.08, ease: EASE_OUT } }}
      disabled={disabled}
      aria-busy={loading}
      {...rest}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {loading ? (
          <motion.span key="l" className="row gap8" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            <span className="spinner" style={variant !== 'primary' ? { borderColor: 'rgba(0,0,0,.15)', borderTopColor: 'currentColor' } : undefined} />
            {loadingText ?? children}
          </motion.span>
        ) : (
          <motion.span key="c" className="row gap8" style={{ justifyContent: 'center' }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            {icon}{children}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

export function IconButton({ children, onClick, variant, label, className }: { children: ReactNode; onClick?: () => void; variant?: 'glass' | 'dark'; label: string; className?: string }) {
  return (
    <motion.button aria-label={label} className={`icon-btn ${variant ?? ''} ${className ?? ''}`} onClick={onClick}
      whileTap={{ scale: 0.88 }} transition={{ duration: 0.08 }}>
      {children}
    </motion.button>
  )
}

export function BackButton({ onClick, close, variant }: { onClick?: () => void; close?: boolean; variant?: 'glass' | 'dark' }) {
  const nav = useNav()
  return (
    <IconButton label={close ? 'Close' : 'Back'} variant={variant} onClick={onClick ?? (() => nav.back())}>
      {close ? <X size={20} /> : <ArrowLeft size={20} />}
    </IconButton>
  )
}

// ───────────────────────── Chips & controls ─────────────────────────
// Chip select: SMART_ANIMATE 180ms ease-out between Default and Selected.
export function Chip({ on, onClick, children, interest, small, icon }: { on?: boolean; onClick?: () => void; children: ReactNode; interest?: boolean; small?: boolean; icon?: ReactNode }) {
  return (
    <motion.button className={`chip ${on ? 'selected' : ''} ${interest ? 'interest' : ''} ${small ? 'small' : ''}`} onClick={onClick}
      whileTap={{ scale: 0.94 }} transition={{ duration: 0.18, ease: EASE_OUT }} aria-pressed={on}>
      {icon}
      <AnimatePresence initial={false}>
        {on && interest && (
          <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: 'auto', opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.18 }} style={{ display: 'inline-flex', overflow: 'hidden' }}>
            <Check size={14} strokeWidth={2.6} />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </motion.button>
  )
}

export function Segmented<T extends string>({ value, options, onChange, id }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; id: string }) {
  return (
    <div className="segmented" role="tablist">
      {options.map(o => (
        <button key={o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)} role="tab" aria-selected={value === o.value}>
          {value === o.value && <motion.span layoutId={`seg-${id}`} className="thumb" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}>
      <motion.span className="knob" animate={{ x: on ? 20 : 0 }} transition={SPRING} />
    </button>
  )
}

export function Radio({ on }: { on: boolean }) {
  return (
    <span className={`radio ${on ? 'on' : ''}`}>
      <AnimatePresence>{on && <motion.span className="dot" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING} />}</AnimatePresence>
    </span>
  )
}

export function CheckBox({ on }: { on: boolean }) {
  return (
    <span className={`check ${on ? 'on' : ''}`}>
      {on && <motion.svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
      </motion.svg>}
    </span>
  )
}

export function Stepper({ value, onChange, min = 0, max = 99 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  const [dir, setDir] = useState(1)
  return (
    <div className="stepper">
      <motion.button whileTap={{ scale: 0.85 }} disabled={value <= min} onClick={() => { setDir(-1); onChange(value - 1) }} aria-label="Decrease">−</motion.button>
      <span className="v" style={{ position: 'relative', overflow: 'hidden', height: 22 }}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.span key={value} style={{ display: 'block' }} initial={{ y: dir * 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -dir * 14, opacity: 0 }} transition={{ duration: 0.18 }}>{value}</motion.span>
        </AnimatePresence>
      </span>
      <motion.button whileTap={{ scale: 0.85 }} disabled={value >= max} onClick={() => { setDir(1); onChange(value + 1) }} aria-label="Increase">+</motion.button>
    </div>
  )
}

export function Steps({ total, current }: { total: number; current: number }) {
  return (
    <div className="steps">
      {Array.from({ length: total }, (_, i) => (
        <i key={i}><motion.b initial={false} animate={{ scaleX: i < current ? 1 : 0 }} transition={{ duration: 0.45, ease: EASE_IN_OUT, delay: i === current - 1 ? 0.15 : 0 }} /></i>
      ))}
    </div>
  )
}

export function Meter({ value, green }: { value: number; green?: boolean }) {
  return (
    <div className={`meter ${green ? 'green' : ''}`}>
      <motion.b initial={{ scaleX: 0 }} animate={{ scaleX: Math.max(0, Math.min(1, value)) }} transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 }} />
    </div>
  )
}

export function CountUp({ to, duration = 0.9, suffix = '' }: { to: number; duration?: number; suffix?: string }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, v => `${Number.isInteger(to) ? Math.round(v) : v.toFixed(1)}${suffix}`)
  useEffect(() => { const c = animate(mv, to, { duration, ease: EASE_OUT }); return () => c.stop() }, [to, duration, mv])
  return <motion.span>{text}</motion.span>
}

// ───────────────────────── Layout helpers ─────────────────────────
export function Header({ title, sub, left, right, steps }: { title?: ReactNode; sub?: ReactNode; left?: ReactNode; right?: ReactNode; steps?: { total: number; current: number } }) {
  return (
    <div className="header">
      {left ?? <BackButton />}
      <div className="grow">
        {steps ? (
          <>
            <div className="caption muted">Step {steps.current} of {steps.total}</div>
            <Steps total={steps.total} current={steps.current} />
          </>
        ) : (
          <>
            {title && <div className="title ellipsis">{title}</div>}
            {sub && <div className="sub ellipsis">{sub}</div>}
          </>
        )}
      </div>
      {right}
    </div>
  )
}

export function Footer({ children, elevated }: { children: ReactNode; elevated?: boolean }) {
  return <div className={`footer ${elevated ? 'elevated' : ''}`}>{children}</div>
}

// Content stagger used when a screen settles in.
export function Stagger({ children, delay = 0.06, gap = 0.045, className, style }: { children: ReactNode; delay?: number; gap?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.div className={className} style={style} initial="h" animate="v" variants={{ h: {}, v: { transition: { staggerChildren: gap, delayChildren: delay } } }}>
      {children}
    </motion.div>
  )
}
export function Item({ children, className, style, onClick, y = 12 }: { children: ReactNode; className?: string; style?: React.CSSProperties; onClick?: () => void; y?: number }) {
  return (
    <motion.div className={className} style={style} onClick={onClick}
      variants={{ h: { opacity: 0, y }, v: { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE_OUT } } }}>
      {children}
    </motion.div>
  )
}

export function Pressable({ children, className, style, onClick, scale = 0.98 }: { children: ReactNode; className?: string; style?: React.CSSProperties; onClick?: () => void; scale?: number }) {
  return (
    <motion.div className={`${className ?? ''} tap`} style={style} onClick={onClick} whileTap={{ scale }} transition={{ duration: 0.12 }} role="button" tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') onClick?.() }}>
      {children}
    </motion.div>
  )
}

// ───────────────────────── Sheet ─────────────────────────
// Sheets open with SMART_ANIMATE 380ms ease-out and close with 300ms ease-in-out (Figma wiring).
export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const [root, setRoot] = useState<HTMLElement | null>(() => document.getElementById('overlay-root'))
  useEffect(() => { if (!root) setRoot(document.getElementById('overlay-root')) }, [root])
  if (!root) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" className="scrim" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.38, ease: EASE_OUT } }} exit={{ opacity: 0, transition: { duration: 0.3, ease: EASE_IN_OUT } }} />
          <motion.div key="sheet" className="sheet" role="dialog" aria-modal
            initial={{ y: '100%' }} animate={{ y: 0, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] } }} exit={{ y: '100%', transition: { duration: 0.3, ease: EASE_IN_OUT } }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 600) onClose() }}>
            <div className="grabber" />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    root,
  )
}

export function SheetIcon({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'danger' | 'warn' | 'neutral' }) {
  const bg = { brand: 'var(--orange-50)', danger: 'var(--danger-bg)', warn: 'var(--warning-bg)', neutral: 'var(--bg-sunken)' }[tone]
  const fg = { brand: 'var(--orange-600)', danger: 'var(--danger)', warn: 'var(--warning)', neutral: 'var(--text-secondary)' }[tone]
  return (
    <motion.div className="sheet-icon" style={{ background: bg, color: fg }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.12, ...SPRING }}>
      {children}
    </motion.div>
  )
}

// ───────────────────────── Success hero ─────────────────────────
// Mirrors the "· enter" frames: empty screen → badge pops (600ms smart animate), content follows.
export function HeroCheck({ tone = 'brand', icon }: { tone?: 'brand' | 'neutral' | 'amber'; icon?: ReactNode }) {
  return (
    <div className={`hero-badge ${tone === 'brand' ? '' : tone}`}>
      <motion.span className="halo" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: EASE_OUT }} />
      {tone === 'brand' && (
        <motion.span className="halo" style={{ background: 'none', border: '2px solid rgba(255,154,60,.5)' }}
          initial={{ scale: 0.6, opacity: 0.9 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.35 }} />
      )}
      <motion.span className="core" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.1 }}>
        {icon ?? (
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.38, ease: EASE_OUT }} />
          </svg>
        )}
      </motion.span>
    </div>
  )
}

export function Confetti({ count = 26 }: { count?: number }) {
  const [pieces] = useState(() => Array.from({ length: count }, (_, i) => ({
    i, x: 10 + Math.random() * 80, d: 0.2 + Math.random() * 0.5, r: Math.random() * 360, c: ['#ff6b00', '#ff9a3c', '#ffe7d4', '#2e9e6b', '#5b5bd6', '#e29a1e'][i % 6], s: 0.7 + Math.random() * 0.6,
  })))
  return (
    <div className="confetti" aria-hidden>
      {pieces.map(p => (
        <motion.i key={p.i} style={{ left: `${p.x}%`, background: p.c, scale: p.s }}
          initial={{ y: -20, opacity: 0, rotate: 0 }}
          animate={{ y: [-20, 260 + Math.random() * 240], opacity: [0, 1, 1, 0], rotate: p.r + 240, x: [0, (Math.random() - 0.5) * 80] }}
          transition={{ duration: 1.8 + Math.random(), delay: p.d, ease: EASE_OUT }} />
      ))}
    </div>
  )
}

export function useTimeout(fn: () => void, ms: number, deps: unknown[] = []) {
  const ref = useRef(fn); ref.current = fn
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { const t = window.setTimeout(() => ref.current(), ms); return () => window.clearTimeout(t) }, deps)
}

export function Shake({ when, children }: { when: unknown; children: ReactNode }) {
  return (
    <motion.div key={String(when)} animate={when ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : undefined} transition={{ duration: 0.45 }}>
      {children}
    </motion.div>
  )
}
