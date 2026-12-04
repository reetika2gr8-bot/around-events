import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import {
  Bell, Bookmark, Calendar, ChevronDown, ChevronRight, Coffee, Heart, LayoutList, Lock, Map as MapIcon, MapPin, Search, Share2, ShieldCheck, SlidersHorizontal, Sparkles, Users, WifiOff, X, Home as HomeIcon, 
} from 'lucide-react'
import { Check, BookOpen, Briefcase, Camera, Dices, Dumbbell, Gamepad2, Globe, HeartHandshake, Landmark, Mountain, Music, Palette, PawPrint, Plane, Sprout, Volleyball, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, PEOPLE, categoryLabel, durationHrs, fmtDateLong, fmtDateShort, fmtTime, fmtTimeShort, priceLabel, type CategoryKey, type EventItem } from '../data'
import { EASE_OUT, SPRING, useNav } from '../nav'
import { useStore } from '../store'
import { Avatar, AvatarStack, BackButton, Button, Chip, Cover, CountUp, Footer, IconButton, Item, Pressable, Segmented, Sheet, SheetIcon, Stagger } from '../ui'
import { Logo } from './Onboarding'
import { joinVariant } from './Plans'

export const spotsLeft = (e: EventItem) => Math.max(0, e.capacity - e.going.length)
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning!' : h < 17 ? 'Good afternoon!' : 'Good evening!' }

export function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const a = () => setOn(true); const b = () => setOn(false)
    window.addEventListener('online', a); window.addEventListener('offline', b)
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b) }
  }, [])
  const forced = (() => { try { return localStorage.getItem('around.offline') === '1' } catch { return false } })()
  return on && !forced
}

function OfflineBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div className="offline-banner" initial={{ height: 0, opacity: 0, marginBottom: 0 }} animate={{ height: 'auto', opacity: 1, marginBottom: 12 }} exit={{ height: 0, opacity: 0, marginBottom: 0 }}>
      <WifiOff size={15} /> <span className="grow">You’re offline · Showing saved events</span>
      <button className="text-btn" onClick={onRetry}>Retry</button>
    </motion.div>
  )
}

// ───────────────────────── Save (bookmark) ─────────────────────────
export function SaveHeart({ id, size = 36 }: { id: string; size?: number }) {
  const { s, toggleSaved } = useStore()
  const nav = useNav()
  const on = s.saved.includes(id)
  return (
    <motion.button aria-label={on ? 'Unsave' : 'Save'} className="icon-btn glass" style={{ width: size, height: size }}
      onClick={e => { e.stopPropagation(); toggleSaved(id); if (!on) nav.toast('Saved to your profile', { icon: 'check' }) }} whileTap={{ scale: 0.8 }}>
      <motion.span key={String(on)} initial={{ scale: on ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 12 }} style={{ display: 'inline-flex' }}>
        <Bookmark size={18} fill={on ? 'var(--orange-500)' : 'none'} color={on ? 'var(--orange-500)' : 'currentColor'} />
      </motion.span>
      {on && <motion.span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid var(--orange-400)' }} initial={{ scale: 0.6, opacity: 1 }} animate={{ scale: 1.6, opacity: 0 }} transition={{ duration: 0.5 }} />}
    </motion.button>
  )
}

// ───────────────────────── Large card (Card/Experience) ─────────────────────────
export function EventCard({ e, width = 300, onClick }: { e: EventItem; width?: number | string; onClick: () => void }) {
  const host = PEOPLE[e.hostId]
  const left = spotsLeft(e)
  return (
    <Pressable className="card" style={{ width, flexShrink: 0, overflow: 'hidden', borderRadius: 24 }} onClick={onClick}>
      <Cover kind={e.cover} style={{ height: 150 }}>
        <div style={{ position: 'absolute', top: 10, right: 10 }}><SaveHeart id={e.id} /></div>
        {e.audience === 'women' && <span className="badge glass" style={{ position: 'absolute', left: 10, bottom: 10, color: 'var(--orange-600)' }}><ShieldCheck size={13} /> Women only</span>}
        {left <= 2 && left > 0 && <span className="badge glass" style={{ position: 'absolute', right: 10, bottom: 10, color: 'var(--danger)' }}>{left} spots left</span>}
        {left === 0 && <span className="badge glass" style={{ position: 'absolute', right: 10, bottom: 10 }}>Full · waitlist open</span>}
      </Cover>
      <div style={{ padding: '14px 14px 14px' }}>
        <h3 className="title-card ellipsis">{e.title}</h3>
        <div className="row caption muted mt8" style={{ gap: 6 }}><Calendar size={14} /> {fmtDateShort(e.date)} · {fmtTime(e.start)}</div>
        <div className="row caption muted mt4" style={{ gap: 6 }}><MapPin size={14} /> <span className="ellipsis">{e.venueType === 'home' ? e.area : e.venueName} · {e.distanceKm} km</span></div>
        <div className="row caption mt8" style={{ gap: 8 }}><AvatarStack ids={e.going} size={20} /><span className="muted">{e.going.length} going · {Math.min(3, e.going.length)} share your interest</span></div>
        <div className="row between mt12">
          <span className="row caption muted" style={{ gap: 6 }}><Avatar id={host?.id} size={22} /> Hosted by {host?.name ?? 'you'}</span>
          <span className="title-card orange">{priceLabel(e.price)}</span>
        </div>
      </div>
    </Pressable>
  )
}

// ───────────────────────── Compact list card (Explore) ─────────────────────────
export function EventRow({ e, onClick }: { e: EventItem; onClick: () => void }) {
  const left = spotsLeft(e)
  const catColor = e.audience === 'women' ? 'var(--info)' : 'var(--orange-600)'
  return (
    <Pressable className="card row" style={{ padding: 12, gap: 14, borderRadius: 20 }} onClick={onClick}>
      <Cover kind={e.cover} rounded={14} style={{ width: 76, height: 76, flexShrink: 0 }} />
      <div className="grow">
        <div className="overline" style={{ color: catColor }}>{e.audience === 'women' ? 'Women only · ' : ''}{e.categoryName ?? categoryLabel(e.category)} · {e.distanceKm} km</div>
        <div className="row between mt4" style={{ alignItems: 'flex-start' }}>
          <h3 className="title-card" style={{ lineHeight: '20px' }}>{e.title}</h3>
          <span className="title-card" style={{ fontSize: 15, flexShrink: 0 }}>{priceLabel(e.price)}</span>
        </div>
        <div className="caption muted mt4">{fmtDateShort(e.date).split(',')[0]} · {fmtTimeShort(e.start)} · {left <= 2 ? <span className="red strong">{left === 0 ? 'Full · waitlist' : `${left} spots left`}</span> : `${e.going.length} going`}</div>
      </div>
    </Pressable>
  )
}

// ───────────────────────── Tab bar ─────────────────────────
export function TabBar({ active }: { active: string }) {
  const nav = useNav()
  const { s } = useStore()
  const tabs = [
    { k: 'home', label: 'Home', icon: HomeIcon },
    { k: 'explore', label: 'Explore', icon: CompassIcon },
    { k: 'host', label: '', icon: null },
    { k: 'plans', label: 'My Plans', icon: TicketIcon },
    { k: 'me', label: 'Profile', icon: UserIcon },
  ]
  const hosting = s.hostedId && s.events.some(e => e.id === s.hostedId && e.status === 'live')
  return (
    <div className="tabbar">
      {tabs.map(t => t.k === 'host' ? (
        <motion.button key="fab" className="fab" aria-label="Host an event" style={{ marginTop: -2 }} whileTap={{ scale: 0.9, rotate: 90 }} whileHover={{ rotate: 90 }} transition={SPRING}
          onClick={() => nav.go(hosting ? 'dashboard' : 'startHosting', hosting ? { id: s.hostedId } : {}, 'fade')}>
          <PlusIcon />
        </motion.button>
      ) : (
        <motion.button key={t.k} className={`tab ${active === t.k ? 'on' : ''}`} onClick={() => active !== t.k && nav.reset(t.k, {}, 'fade')} whileTap={{ scale: 0.9 }}>
          {active === t.k && <motion.span layoutId="tab-pip" className="pip" transition={SPRING} />}
          <motion.span animate={active === t.k ? { y: [0, -3, 0] } : { y: 0 }} transition={{ duration: 0.3 }} style={{ display: 'inline-flex', position: 'relative' }}>
            {t.icon && <t.icon size={22} strokeWidth={active === t.k ? 2.3 : 1.8} />}
            {t.k === 'plans' && Object.values(s.joins).some(j => j.status === 'pending') && <span style={{ position: 'absolute', top: -1, right: -3, width: 8, height: 8, borderRadius: '50%', background: 'var(--orange-500)', border: '1.5px solid #fff' }} />}
          </motion.span>
          {t.label}
        </motion.button>
      ))}
    </div>
  )
}
function PlusIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg> }
function CompassIcon(p: { size: number; strokeWidth: number }) { return <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" /></svg> }
function TicketIcon(p: { size: number; strokeWidth: number }) { return <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /><path d="M13 5v2M13 17v2M13 11v2" /></svg> }
function UserIcon(p: { size: number; strokeWidth: number }) { return <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg> }

// ───────────────────────── G01 Home ─────────────────────────
export function Home() {
  const nav = useNav()
  const { s } = useStore()
  const online = useOnline()
  const [cat, setCat] = useState('all')
  const [filters, setFilters] = useState(false)
  const { updateUser } = useStore()
  const [into, setInto] = useState(false)
  const unread = s.notifications.filter(n => n.audience === 'guest' && !n.read).length
  const list = s.events.filter(e => e.hostId !== 'me' && e.status !== 'cancelled' && (cat === 'all' || e.category === cat))
  // Sunday Sketch & Coffee is the featured card and always leads the carousel.
  const FEATURED = 'sunday-sketch'
  const nearest = [...list].sort((a, b) => Number(b.id === FEATURED) - Number(a.id === FEATURED) || a.distanceKm - b.distanceKm)
  const picks = s.user.feedInterests ?? []
  const forYou = pickedFor(s.events.filter(e => e.hostId !== 'me' && e.status !== 'cancelled'), picks)
  const popular = [...s.events].filter(e => e.hostId !== 'me' && e.status !== 'cancelled').sort((a, b) => b.going.length - a.going.length).slice(0, 4)
  const applyFeed = (sel: string[]) => {
    updateUser({ feedInterests: sel, feedDismissed: false })
    setInto(false)
    window.setTimeout(() => nav.toast('Feed updated for you', { icon: 'check', aboveTabs: true }), 380)
  }
  const [refresh, setRefresh] = useState(0)

  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="scroll">
        <div className="pad row between" style={{ height: 44 }}>
          <Logo size={24} />
          <div className="row" style={{ gap: 8 }}>
            <Pressable className="badge glass" style={{ padding: '8px 12px', fontSize: 13, border: '1px solid var(--border)', boxShadow: 'none', whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => nav.go('manualLocation')} aria-label={`Location: ${s.user.city.split(',')[0]}, Assam`}>
              <MapPin size={14} color="var(--orange-600)" /> {s.user.city.split(',')[0]}, AS <ChevronDown size={14} />
            </Pressable>
            <motion.button className="icon-btn" style={{ width: 36, height: 36, position: 'relative' }} onClick={() => nav.go('notifications', { audience: 'guest' })} whileTap={{ scale: 0.88 }} aria-label="Notifications">
              <motion.span animate={unread ? { rotate: [0, -14, 12, -8, 6, 0] } : {}} transition={{ duration: 0.8, delay: 0.6, repeat: unread ? 2 : 0, repeatDelay: 3 }} style={{ display: 'inline-flex' }}><Bell size={17} /></motion.span>
              {unread > 0 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ position: 'absolute', top: 6, right: 7, width: 8, height: 8, borderRadius: '50%', background: 'var(--orange-500)', border: '1.5px solid #fff' }} />}
            </motion.button>
          </div>
        </div>
        <div className="mt16" />
        <AnimatePresence>{!online && <OfflineBanner onRetry={() => { setRefresh(r => r + 1); nav.toast('Still offline. We’ll refresh when you’re back.', { icon: 'info', aboveTabs: true }) }} />}</AnimatePresence>
        <Stagger className="pad" key={refresh}>
          <Item><p className="body-m muted">{greeting()}</p></Item>
          <Item><h1 className="display-l" style={{ fontSize: 'min(23px, calc((100cqi - 40px) / 14.4))', letterSpacing: -0.6, whiteSpace: 'nowrap' }}>What’s happening around you?</h1></Item>
          <Item className="mt16">
            <div className="card row" style={{ padding: '0 8px 0 16px', height: 52, borderRadius: 16, gap: 10 }}>
              <Search size={18} className="muted" />
              <button className="grow body-m faint" style={{ textAlign: 'left', height: '100%' }} onClick={() => nav.reset('explore', { focus: true }, 'fade')}>Search events</button>
              <IconButton label="Filters" onClick={() => setFilters(true)} className="orange"><SlidersHorizontal size={18} color="var(--orange-600)" /></IconButton>
            </div>
          </Item>
        </Stagger>
        <div className="pad mt16">
          <div className="chips">
            <Chip on={cat === 'all'} onClick={() => setCat('all')}>All</Chip>
            {CATEGORIES.slice(0, 6).map(c => <Chip key={c.key} on={cat === c.key} onClick={() => setCat(c.key)}>{c.label}</Chip>)}
          </div>
        </div>
        <div className="pad row between mt24">
          <h2 className="title-section">Closest to you</h2>
          <button className="text-btn" onClick={() => nav.reset('explore', {}, 'fade')}>See all</button>
        </div>
        <div className="mt12" style={{ display: 'flex', gap: 14, overflowX: 'auto', padding: '4px 20px 16px', scrollSnapType: 'x mandatory', scrollPaddingInline: 20, scrollbarWidth: 'none' }}>
          <AnimatePresence mode="popLayout">
            {nearest.map((e, i) => (
              <motion.div key={e.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05, duration: 0.35, ease: EASE_OUT }} style={{ scrollSnapAlign: 'start' }}>
                <EventCard e={e} onClick={() => nav.go('event', { id: e.id })} />
              </motion.div>
            ))}
          </AnimatePresence>
          {nearest.length === 0 && <div className="card p body-m muted" style={{ width: '100%' }}>Nothing in this category yet. <button className="link" onClick={() => nav.go('startHosting')}>Host one?</button></div>}
        </div>

        <div className="pad mt8">
          <AnimatePresence mode="wait" initial={false}>
            {picks.length > 0 ? (
              <motion.div key="picked" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
                <div className="row between">
                  <h2 className="title-section">Picked for you</h2>
                  <button className="text-btn" onClick={() => setInto(true)}>Edit</button>
                </div>
                <p className="caption muted mt4">Because you like {becauseText(picks)}</p>
                <div className="col gap12 mt12">
                  {forYou.map((e, i) => (
                    <motion.div key={e.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.06, duration: 0.3, ease: EASE_OUT }}>
                      <EventRow e={e} onClick={() => nav.go('event', { id: e.id })} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : !s.user.feedDismissed ? (
              <motion.div key="cta" exit={{ opacity: 0, height: 0, marginBottom: 0 }} transition={{ duration: 0.25 }}>
                <div className="card row" style={{ padding: '0 8px 0 16px', height: 56, borderRadius: 16, gap: 12 }}>
                  <button className="row grow" style={{ gap: 12, height: '100%', textAlign: 'left' }} onClick={() => setInto(true)}>
                    <SlidersHorizontal size={18} color="var(--orange-600)" />
                    <span className="grow strong" style={{ fontSize: 15 }}>Personalise your feed</span>
                    <ChevronRight size={18} className="muted" />
                  </button>
                  <IconButton label="Dismiss" onClick={() => updateUser({ feedDismissed: true })}><X size={16} className="muted" /></IconButton>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        <div className="pad mt24">
          <Pressable className="row" style={{ background: 'linear-gradient(120deg, #fff1e4, #ffe0c7)', borderRadius: 20, padding: 16, gap: 14, alignItems: 'center' }} onClick={() => nav.go('startHosting', {}, 'push')}>
            <div className="grow">
              <div className="overline" style={{ color: 'var(--orange-600)', textTransform: 'none', letterSpacing: 0 }}>Host in your neighbourhood</div>
              <div className="title-card mt4" style={{ fontSize: 17, lineHeight: '22px' }}>Got a hobby? Bring people together.</div>
              <div className="row mt8 strong" style={{ gap: 4, color: 'var(--orange-600)', fontSize: 14 }}>Host an event <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }} style={{ display: 'inline-flex' }}><ChevronRight size={16} /></motion.span></div>
            </div>
            <Cover kind="pottery" rounded={14} style={{ width: 76, height: 76, flexShrink: 0 }} />
          </Pressable>
        </div>

        <div className="pad mt24">
          <div className="row between">
            <h2 className="title-section">Popular in your neighbourhood</h2>
            <button className="text-btn" onClick={() => nav.reset('explore', {}, 'fade')}>See all</button>
          </div>
          <div className="col gap12 mt12">
            {popular.map(e => <EventRow key={e.id} e={e} onClick={() => nav.go('event', { id: e.id })} />)}
          </div>
        </div>
        <div className="tab-spacer" />
      </div>
      <InterestsSheet open={into} initial={picks} onClose={() => setInto(false)} onApply={applyFeed} />
      <FiltersSheet open={filters} onClose={() => setFilters(false)} onApply={() => { setFilters(false); nav.reset('explore', { filtered: true }, 'fade') }} />
    </div>
  )
}

export function MyAvatar({ size = 40 }: { size?: number }) {
  const { s } = useStore()
  const url = (() => { try { return localStorage.getItem('around.photo') } catch { return null } })()
  const ini = (s.user.name || 'Ananya').slice(0, 2).toUpperCase()
  return (
    <span className="avatar" style={{ width: size, height: size, background: 'var(--orange-50)', color: 'var(--orange-600)', fontSize: size * 0.32, border: '1px solid var(--orange-100)' }}>
      {url ? <img src={url} alt="" /> : ini}
    </span>
  )
}

// ───────────────────────── Personalised feed ─────────────────────────
const FEED_INTERESTS: { label: string; short: string; Icon: LucideIcon; cats: CategoryKey[] }[] = [
  { label: 'Board games', short: 'board games', Icon: Dices, cats: ['games'] },
  { label: 'Art & creativity', short: 'art', Icon: Palette, cats: ['arts'] },
  { label: 'Food & coffee', short: 'food', Icon: Coffee, cats: ['food'] },
  { label: 'Outdoors', short: 'the outdoors', Icon: Mountain, cats: ['outdoors'] },
  { label: 'Music', short: 'music', Icon: Music, cats: ['music'] },
  { label: 'Fitness', short: 'fitness', Icon: Dumbbell, cats: ['fitness'] },
  { label: 'Books & reading', short: 'books', Icon: BookOpen, cats: ['books'] },
  { label: 'Photography', short: 'photography', Icon: Camera, cats: ['arts', 'outdoors'] },
  { label: 'Travel', short: 'travel', Icon: Plane, cats: ['outdoors'] },
  { label: 'Gaming', short: 'gaming', Icon: Gamepad2, cats: ['games'] },
  { label: 'Sports', short: 'sports', Icon: Volleyball, cats: ['fitness'] },
  { label: 'Pets', short: 'pets', Icon: PawPrint, cats: ['outdoors'] },
  { label: 'Gardening', short: 'gardening', Icon: Sprout, cats: ['outdoors'] },
  { label: 'Languages', short: 'languages', Icon: Globe, cats: ['workshops'] },
  { label: 'Heritage walks', short: 'heritage walks', Icon: Landmark, cats: ['outdoors'] },
  { label: 'Volunteering', short: 'volunteering', Icon: HeartHandshake, cats: ['workshops'] },
  { label: 'Networking', short: 'networking', Icon: Briefcase, cats: ['workshops'] },
  { label: 'DIY & making', short: 'DIY', Icon: Wrench, cats: ['arts', 'workshops'] },
]

function becauseText(picks: string[]) {
  const names = picks.map(p => FEED_INTERESTS.find(f => f.label === p)?.short ?? p.toLowerCase())
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names[0]}, ${names[1]} and more`
}

// Rank events by how many picked interests they match, then by distance.
function pickedFor(events: EventItem[], picks: string[]) {
  const cats = (p: string) => FEED_INTERESTS.find(f => f.label === p)?.cats ?? []
  const score = (e: EventItem) => picks.filter(p => cats(p).includes(e.category)).length
  const ranked = events.map(e => ({ e, n: score(e) })).sort((a, b) => b.n - a.n || a.e.distanceKm - b.e.distanceKm)
  const hits = ranked.filter(r => r.n > 0).map(r => r.e)
  return (hits.length ? hits : ranked.map(r => r.e)).slice(0, 3)
}

function InterestsSheet({ open, initial, onClose, onApply }: { open: boolean; initial: string[]; onClose: () => void; onApply: (sel: string[]) => void }) {
  const [sel, setSel] = useState<string[]>(initial)
  useEffect(() => { if (open) setSel(initial) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (l: string) => setSel(v => (v.includes(l) ? v.filter(x => x !== l) : [...v, l]))
  return (
    <Sheet open={open} onClose={onClose}>
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: 0, textAlign: 'left' }}>What are you into?</h3>
          <p className="body-m muted mt4" style={{ fontSize: 14, lineHeight: '20px' }}>Pick as many as you like. We'll tailor Home and Explore.</p>
        </div>
        <IconButton label="Close" onClick={onClose}><X size={18} /></IconButton>
      </div>
      <div className="sheet-scroll mt16" style={{ maxHeight: '46vh' }}>
        <div className="chips wrap" style={{ gap: 8 }}>
          {FEED_INTERESTS.map(({ label, Icon }) => {
            const on = sel.includes(label)
            return (
              <motion.button key={label} className={`chip interest ${on ? 'selected' : ''}`} onClick={() => toggle(label)} whileTap={{ scale: 0.94 }} aria-pressed={on} layout transition={{ duration: 0.18, ease: EASE_OUT }} style={{ gap: 6 }}>
                <Icon size={15} />
                {label}
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span initial={{ scale: 0, width: 0 }} animate={{ scale: 1, width: 18 }} exit={{ scale: 0, width: 0 }} transition={{ duration: 0.18 }}
                      style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--orange-500)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Check size={12} strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            )
          })}
        </div>
      </div>
      <div style={{ borderTop: '1px solid var(--border)', margin: '16px -20px 0', padding: '10px 20px 0' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={sel.length ? 'n' + sel.length : 'none'} className="caption muted" style={{ textAlign: 'center', marginBottom: 10 }} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
            {sel.length ? `${sel.length} selected` : 'Pick at least one'}
          </motion.p>
        </AnimatePresence>
        <Button className={sel.length ? '' : 'disabled'} onClick={() => { if (sel.length) onApply(sel) }}>Show my feed</Button>
      </div>
    </Sheet>
  )
}


// ───────────────────────── G02b Filters ─────────────────────────
export type Filters = { safety: string[]; when: string; dist: number; price: string }
export const DEFAULT_FILTERS: Filters = { safety: ['Women-only events'], when: 'This weekend', dist: 5, price: 'Free' }

export function applyFilters(list: EventItem[], f: Filters, q: string) {
  return list.filter(e => {
    if (q && !(e.title + ' ' + categoryLabel(e.category) + ' ' + e.tags.join(' ')).toLowerCase().includes(q.toLowerCase())) return false
    if (e.distanceKm > f.dist) return false
    if (f.price === 'Free' && e.price > 0) return false
    if (f.price === 'Under ₹200' && e.price >= 200) return false
    if (f.when === 'Today' && e.date !== '2026-11-20') return false
    if (f.when === 'Tomorrow' && e.date !== '2026-11-21') return false
    if (f.when === 'This weekend' && !['2026-11-21', '2026-11-22'].includes(e.date)) return false
    return true
  })
}

function FiltersSheet({ open, onClose, onApply, value, onChange }: { open: boolean; onClose: () => void; onApply: () => void; value?: Filters; onChange?: (f: Filters) => void }) {
  const { s } = useStore()
  const [local, setLocal] = useState<Filters>(value ?? DEFAULT_FILTERS)
  useEffect(() => { if (open && value) setLocal(value) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const f = local
  const set = (p: Partial<Filters>) => { const n = { ...f, ...p }; setLocal(n); onChange?.(n) }
  const count = applyFilters(s.events.filter(e => e.hostId !== 'me'), f, '').length + 8
  return (
    <Sheet open={open} onClose={onClose}>
      <div className="row between mb16">
        <h3 style={{ margin: 0, textAlign: 'left' }}>Sort &amp; filter</h3>
        <button className="text-btn" onClick={() => set({ safety: [], when: 'Any time', dist: 10, price: 'Any price' })}>Reset</button>
      </div>
      <div className="sheet-scroll col gap20">
        <div>
          <p className="field-label row" style={{ gap: 6 }}><ShieldCheck size={16} color="var(--info)" /> Safety &amp; comfort</p>
          <div className="chips">{['Women hosts', 'Women-only events', 'Verified venues'].map(o => <Chip key={o} on={f.safety.includes(o)} onClick={() => set({ safety: f.safety.includes(o) ? f.safety.filter(x => x !== o) : [...f.safety, o] })}>{o}</Chip>)}</div>
        </div>
        <div>
          <p className="field-label">When</p>
          <div className="chips">{['Today', 'Tomorrow', 'This weekend', 'Any time'].map(o => <Chip key={o} on={f.when === o} onClick={() => set({ when: o })}>{o}</Chip>)}</div>
        </div>
        <div>
          <p className="field-label">Distance</p>
          <div className="chips">{[2, 5, 10].map(o => <Chip key={o} on={f.dist === o} onClick={() => set({ dist: o })}>Within {o} km</Chip>)}</div>
        </div>
        <div>
          <p className="field-label">Price</p>
          <div className="chips">{['Free', 'Under ₹200', 'Any price'].map(o => <Chip key={o} on={f.price === o} onClick={() => set({ price: o })}>{o}</Chip>)}</div>
        </div>
      </div>
      <div className="mt24"><Button onClick={onApply}>Show <CountUp to={count} duration={0.3} /> events</Button></div>
    </Sheet>
  )
}

// ───────────────────────── G02 Explore ─────────────────────────
export function Explore({ focus }: { focus?: boolean }) {
  const nav = useNav()
  const { s } = useStore()
  const [q, setQ] = useState(focus ? '' : 'Board games')
  const [view, setView] = useState<'list' | 'map'>('list')
  const [f, setF] = useState<Filters>({ ...DEFAULT_FILTERS, safety: [], price: 'Any price' })
  const [sheet, setSheet] = useState(false)
  const [sort, setSort] = useState<'Nearest' | 'Soonest'>('Nearest')
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => { if (focus) window.setTimeout(() => inputRef.current?.focus(), 350) }, [focus])

  const all = s.events.filter(e => e.hostId !== 'me' && e.status !== 'cancelled')
  const looseQ = q.trim().toLowerCase().replace(/s$/, '')
  const results = useMemo(() => {
    const r = applyFilters(all, f, looseQ === 'board game' ? '' : looseQ)
    return [...r].sort((a, b) => sort === 'Nearest' ? a.distanceKm - b.distanceKm : (a.date + a.start).localeCompare(b.date + b.start))
  }, [all, f, looseQ, sort])
  const activeFilters = f.safety.length + (f.price !== 'Any price' ? 1 : 0)

  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="pad row between" style={{ height: 48 }}>
        <h1 className="display-l">Explore</h1>
        <div style={{ width: 160 }}>
          <Segmented id="exview" value={view} onChange={setView} options={[{ value: 'list', label: <><LayoutList size={15} /> List</> }, { value: 'map', label: <><MapIcon size={15} /> Map</> }]} />
        </div>
      </div>
      <div className="pad mt12">
        <label className="input focus" style={{ minHeight: 48 }}>
          <Search size={18} />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search events, hosts, places" enterKeyHint="search" />
          <AnimatePresence>{q && <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => setQ('')} aria-label="Clear"><X size={18} className="muted" /></motion.button>}</AnimatePresence>
        </label>
      </div>
      <div className="pad mt12">
        <div className="chips">
          <Chip on={false} onClick={() => setSheet(true)} icon={<SlidersHorizontal size={14} />}>Filters{activeFilters ? ` · ${activeFilters}` : ''}</Chip>
          <Chip on={f.when === 'This weekend'} onClick={() => setF({ ...f, when: f.when === 'This weekend' ? 'Any time' : 'This weekend' })}>This weekend</Chip>
          <Chip on={f.dist === 5} onClick={() => setF({ ...f, dist: f.dist === 5 ? 10 : 5 })}>Within 5 km</Chip>
          <Chip on={f.price === 'Free'} onClick={() => setF({ ...f, price: f.price === 'Free' ? 'Any price' : 'Free' })}>Free</Chip>
          <Chip on={f.safety.includes('Women-only events')} onClick={() => setF({ ...f, safety: f.safety.includes('Women-only events') ? [] : ['Women-only events'] })}>Women only</Chip>
        </div>
      </div>
      <AnimatePresence mode="wait">
        {view === 'list' ? (
          <motion.div key="list" className="scroll" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {results.length ? (
              <>
                <div className="pad row between mt16 mb12">
                  <span className="caption muted"><CountUp to={results.length + (q ? 9 : 7)} duration={0.4} /> events near {s.user.area}</span>
                  <button className="row caption strong" style={{ gap: 4 }} onClick={() => setSort(sort === 'Nearest' ? 'Soonest' : 'Nearest')}>{sort} <ChevronDown size={14} /></button>
                </div>
                <motion.div layout className="pad col gap12">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {results.map((e, i) => (
                      <motion.div key={e.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.3 } }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}>
                        <EventRow e={e} onClick={() => nav.go('event', { id: e.id })} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </>
            ) : <EmptyResults q={q} onWiden={() => setF({ ...f, dist: 10, when: 'Any time', price: 'Any price', safety: [] })} onClear={() => { setQ(''); setF({ ...DEFAULT_FILTERS, safety: [], price: 'Any price', when: 'Any time', dist: 10 }) }} />}
            <div className="tab-spacer" />
          </motion.div>
        ) : (
          <motion.div key="map" className="grow" style={{ position: 'relative', marginTop: 12 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <MapView events={results.length ? results : all} />
          </motion.div>
        )}
      </AnimatePresence>
      <FiltersSheet open={sheet} value={f} onChange={setF} onClose={() => setSheet(false)} onApply={() => setSheet(false)} />
    </div>
  )
}

function EmptyResults({ q, onWiden, onClear }: { q: string; onWiden: () => void; onClear: () => void }) {
  const nav = useNav()
  return (
    <Stagger className="pad center" style={{ paddingTop: 48 }}>
      <Item><motion.div className="avatar" style={{ width: 64, height: 64, margin: '0 auto', background: 'var(--bg-sunken)', color: 'var(--text-secondary)' }} animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.5 }}><Search size={26} /></motion.div></Item>
      <Item><h2 className="title-section mt16">No {q.trim().toLowerCase() || 'matching'} events within 3 km</h2></Item>
      <Item><p className="body-m muted mt8">Try a wider distance or clear some filters. New events in Six Mile are added most weekends.</p></Item>
      <Item className="col gap12 mt24">
        <Button onClick={onWiden}>Show events within 10 km</Button>
        <Button variant="secondary" onClick={onClear}>Clear filters</Button>
        <button className="link mt8" onClick={() => nav.go('startHosting')}>Can’t find it? Host it yourself</button>
      </Item>
    </Stagger>
  )
}

function MapView({ events }: { events: EventItem[] }) {
  const nav = useNav()
  const [sel, setSel] = useState<string | null>(events[0]?.id ?? null)
  const pos = (i: number) => ({ x: 18 + ((i * 37) % 64), y: 14 + ((i * 23) % 52) })
  const e = events.find(x => x.id === sel)
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#efe9e1', overflow: 'hidden' }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#e3dbd0" strokeWidth="1" /></pattern></defs>
        <rect width="100%" height="100%" fill="url(#g)" />
        <path d="M-20 420 C 90 360, 160 470, 260 380 S 420 300, 460 340" stroke="#bcd7e6" strokeWidth="38" fill="none" />
        <path d="M-10 120 L 420 240" stroke="#fff" strokeWidth="12" /><path d="M120 -10 L 220 700" stroke="#fff" strokeWidth="10" /><path d="M300 -10 L 260 700" stroke="#fff" strokeWidth="7" />
        <rect x="40" y="250" width="70" height="50" rx="8" fill="#d7e8cf" /><rect x="280" y="80" width="80" height="60" rx="8" fill="#d7e8cf" />
      </svg>
      <motion.div style={{ position: 'absolute', left: '50%', top: '42%', width: 18, height: 18, marginLeft: -9, borderRadius: '50%', background: '#2f80ed', border: '3px solid #fff', boxShadow: '0 0 0 8px rgba(47,128,237,.18)' }}
        animate={{ boxShadow: ['0 0 0 4px rgba(47,128,237,.25)', '0 0 0 16px rgba(47,128,237,0)'] }} transition={{ duration: 1.6, repeat: Infinity }} />
      {events.map((ev, i) => {
        const p = pos(i); const on = ev.id === sel
        return (
          <motion.button key={ev.id} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, zIndex: on ? 3 : 2 }} initial={{ scale: 0, y: -20 }} animate={{ scale: on ? 1.12 : 1, y: 0 }} transition={{ delay: i * 0.06, ...SPRING }} onClick={() => setSel(ev.id)}>
            <span className="badge" style={{ background: on ? 'var(--text-primary)' : '#fff', color: on ? '#fff' : 'var(--text-primary)', boxShadow: '0 4px 12px rgba(0,0,0,.15)', padding: '6px 10px', fontSize: 12 }}>{priceLabel(ev.price)}</span>
          </motion.button>
        )
      })}
      <AnimatePresence mode="wait">
        {e && (
          <motion.div key={e.id} style={{ position: 'absolute', left: 16, right: 16, bottom: 100 }} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.25 }}>
            <EventRow e={e} onClick={() => nav.go('event', { id: e.id })} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ───────────────────────── G03 Event details ─────────────────────────
export function EventDetails({ id }: { id: string }) {
  const nav = useNav()
  const { s, event, joinWaitlist } = useStore()
  const e = event(id)
  const scrollRef = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll({ container: scrollRef })
  const heroY = useTransform(scrollY, [0, 300], [0, 90])
  const heroScale = useTransform(scrollY, [-120, 0], [1.25, 1])
  const [solid, setSolid] = useState(false)
  useMotionValueEvent(scrollY, 'change', v => setSolid(v > 240))
  const [fullSheet, setFullSheet] = useState(false)
  const [page, setPage] = useState(0)
  if (!e) return <Missing />

  const join = s.joins[e.id]
  const left = spotsLeft(e)
  const host = PEOPLE[e.hostId]
  const women = e.audience === 'women'
  const status = join?.status

  const primary = () => {
    if (status === 'confirmed') return nav.go('plan', { id: e.id })
    if (status === 'pending') return nav.go('requested', { id: e.id })
    if (status === 'waitlisted') return nav.go('waitlisted', { id: e.id })
    if (left === 0) return setFullSheet(true)
    if (women) return nav.go('join', { id: e.id, variant: 'women' })
    if (e.joinMode === 'approval') return nav.go('join', { id: e.id, variant: 'request' })
    if (e.price > 0) return nav.go('join', { id: e.id, variant: 'paid' })
    nav.go('join', { id: e.id, variant: 'free' })
  }
  const cta = status === 'confirmed' ? 'View my plan' : status === 'pending' ? 'Request sent' : status === 'waitlisted' ? `On the waitlist · #${join?.position ?? 3}` : left === 0 ? 'Join waitlist' : e.joinMode === 'approval' && !women ? 'Request to join' : 'Join event'

  const share = async () => {
    const data = { title: e.title, text: `${e.title} · ${fmtDateShort(e.date)} on Around`, url: location.href }
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(`${data.text} ${data.url}`); nav.toast('Link copied', { icon: 'check' }) } } catch { /* cancelled */ }
  }

  return (
    <div className="screen">
      <motion.div className="row between" style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, padding: 'calc(var(--safe-top) + 48px) 20px 10px', background: solid ? 'rgba(247,245,242,.96)' : 'transparent', backdropFilter: solid ? 'blur(10px)' : undefined, transition: 'background-color .2s' }}>
        <BackButton variant="glass" />
        <AnimatePresence>{solid && <motion.span className="title-card ellipsis grow" style={{ margin: '0 12px' }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{e.title}</motion.span>}</AnimatePresence>
        <div className="row" style={{ gap: 8 }}>
          <IconButton label="Share" variant="glass" onClick={share}><Share2 size={18} /></IconButton>
          <SaveBookmark id={e.id} />
        </div>
      </motion.div>
      <div className="scroll" ref={scrollRef}>
        <motion.div style={{ height: 320, y: heroY, scale: heroScale, transformOrigin: 'top' }}>
          <div style={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', height: '100%', scrollbarWidth: 'none' }} onScroll={ev => setPage(Math.round(ev.currentTarget.scrollLeft / ev.currentTarget.clientWidth))}>
            {[e.cover, e.cover === 'games' ? 'food' : 'games', 'outdoors'].map((k, i) => <Cover key={i} kind={k} style={{ minWidth: '100%', height: '100%', scrollSnapAlign: 'start' }} />)}
          </div>
          <div className="row" style={{ position: 'absolute', bottom: 34, left: 0, right: 0, justifyContent: 'center', gap: 6 }}>
            {[0, 1, 2].map(i => <motion.span key={i} animate={{ width: page === i ? 18 : 6, opacity: page === i ? 1 : 0.6 }} style={{ height: 6, borderRadius: 6, background: '#fff' }} />)}
          </div>
        </motion.div>
        <motion.div style={{ position: 'relative', marginTop: -24, background: 'var(--bg-canvas)', borderRadius: '24px 24px 0 0', padding: '20px 20px 24px', minHeight: 500 }}
          initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.1 }}>
          <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
            <span className="badge plain orange"><Sparkles size={13} /> {e.tags[0]}</span>
            {women ? <span className="badge plain purple"><ShieldCheck size={13} /> Women only</span> : <span className="badge plain muted">{e.tags[1]}</span>}
          </div>
          <h1 className="display-l mt8">{e.title}</h1>
          <Stagger className="card mt16" style={{ padding: '6px 16px' }} delay={0.25}>
            <Item className="info-row"><Calendar size={18} className="ic" /><div><div className="t">{fmtDateLong(e.date)}</div><div className="s">{fmtTime(e.start)} – {fmtTime(e.end)} · {durationHrs(e.start, e.end)}</div></div></Item>
            <Item className="info-row"><MapPin size={18} className="ic" /><div><div className="t">{e.venueType === 'home' ? `${e.area}, ${e.city}` : e.venueName} · {e.distanceKm} km away</div><div className="s">{e.venueType === 'home' ? 'Exact address shared once you’re confirmed' : e.addressNote}</div></div></Item>
            {e.verifiedHome && <Item className="info-row"><ShieldCheck size={18} className="ic" style={{ color: 'var(--success)' }} /><div><div className="t">Verified home · NoBroker</div><div className="s">Ownership and address checked by NoBroker</div></div></Item>}
            <Item className="info-row"><Users size={18} className="ic" /><div><div className="t" style={{ color: left <= 4 ? 'var(--orange-600)' : undefined }}>{left === 0 ? 'Event is full' : `${left} spots left`}</div><div className="s">{e.capacity} guests max · {women ? 'Women only' : e.joinMode === 'approval' ? 'Host approves requests' : 'Open joining'}</div></div></Item>
            <Item className="info-row"><Coffee size={18} className="ic" /><div><div className="t">{priceLabel(e.price)}{e.price ? ' per person' : ''}</div><div className="s">{e.included}</div></div></Item>
          </Stagger>

          <h2 className="title-section mt24">About this event</h2>
          <p className="body-m muted mt8">{e.description}</p>
          <h3 className="title-card mt16">What you’ll do</h3>
          <p className="body-m muted mt4">{e.whatToDo}</p>

          <Pressable className="card p row mt20" onClick={() => nav.go('attendees', { id: e.id })}>
            <div className="avatar-stack">{e.going.filter(p => p !== 'me').slice(0, 4).map(p => <Avatar key={p} id={p} size={34} />)}</div>
            <div className="grow"><div className="title-card" style={{ fontSize: 14 }}>Who’s going</div><div className="caption muted">{e.going.length} going · {Math.min(3, e.going.length)} share your interests</div></div>
            <ChevronRight size={18} className="muted" />
          </Pressable>

          {host && (
            <div className="card p row mt12">
              <Avatar id={host.id} size={48} />
              <div className="grow"><div className="title-card">Hosted by {host.name}</div><div className="caption muted">{host.bio}</div></div>
              <span className="badge success"><ShieldCheck size={12} /> Verified</span>
            </div>
          )}
          <div className="note neutral mt16"><Lock size={14} /> Phone numbers and exact addresses are never shown publicly. Check-in at the venue keeps everyone accountable.</div>
          <div style={{ height: 12 }} />
        </motion.div>
      </div>
      <Footer elevated>
        <div className="footer-row">
          <div className="price">{priceLabel(e.price)}<small className={left === 0 ? 'muted' : ''}>{left === 0 ? `${e.waitlist.length + 2} on waitlist` : `${left} spots left`}</small></div>
          <Button className="grow" style={{ flex: 1 }} onClick={primary} variant={status === 'pending' || status === 'waitlisted' ? 'secondary' : 'primary'}>{cta}</Button>
        </div>
      </Footer>

      {/* G05d — Event full → waitlist */}
      <Sheet open={fullSheet} onClose={() => setFullSheet(false)}>
        <SheetIcon tone="neutral"><LayoutList size={22} /></SheetIcon>
        <h3>{e.title} is full</h3>
        <p className="sheet-body">Join the waitlist and we’ll hold the next open spot for you for 2 hours. You’re #{e.waitlist.length + 3} right now.</p>
        <WaitlistButton onDone={() => { joinWaitlist(e.id); setFullSheet(false); nav.go('waitlisted', { id: e.id }, 'rise') }} />
        <Button variant="secondary" className="mt12" onClick={() => setFullSheet(false)}>Not now</Button>
      </Sheet>
    </div>
  )
}

function WaitlistButton({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false)
  return <Button loading={busy} loadingText="Joining…" onClick={() => { setBusy(true); window.setTimeout(onDone, 900) }}>Join waitlist</Button>
}

function SaveBookmark({ id }: { id: string }) {
  const { s, toggleSaved } = useStore()
  const nav = useNav()
  const on = s.saved.includes(id)
  return (
    <IconButton label="Save" variant="glass" onClick={() => { toggleSaved(id); nav.toast(on ? 'Removed from saved' : 'Saved for later', { icon: 'check' }) }}>
      <motion.span key={String(on)} initial={{ scale: 0.5, y: on ? -4 : 0 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 14 }} style={{ display: 'inline-flex' }}>
        <Bookmark size={18} fill={on ? 'var(--orange-500)' : 'none'} color={on ? 'var(--orange-500)' : 'currentColor'} />
      </motion.span>
    </IconButton>
  )
}

export function Missing() {
  const nav = useNav()
  return <div className="screen center" style={{ justifyContent: 'center', padding: 24 }}><p className="body-m muted">This event isn’t available anymore.</p><Button className="mt16" onClick={() => nav.reset('home')}>Back to home</Button></div>
}

// ───────────────────────── G04 Attendees ─────────────────────────
export function Attendees({ id }: { id: string }) {
  const nav = useNav()
  const { s, event } = useStore()
  const e = event(id)
  if (!e) return <Missing />
  const host = PEOPLE[e.hostId]
  const people = e.going.filter(p => p !== 'me')
  const priv = people.filter(p => PEOPLE[p]?.isPrivate).length + 2
  const joined = s.joins[e.id]?.status === 'confirmed'
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="header"><BackButton /><div className="grow"><div className="title">Who’s going?</div><div className="sub">{e.title} · {fmtDateShort(e.date).replace(',', '')}</div></div></div>
      <div className="scroll pad">
        {host && (
          <motion.div className="row mt8" style={{ background: 'var(--orange-50)', border: '1px solid var(--orange-100)', borderRadius: 20, padding: 14 }} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
            <Avatar id={host.id} size={48} />
            <div className="grow"><div className="title-card">{host.name}</div><div className="caption"><span className="orange strong">Host</span> <span className="muted">· {host.bio}</span></div></div>
          </motion.div>
        )}
        <p className="caption muted mt16 mb8">{e.going.length} going · {priv} keep profiles private</p>
        <Stagger className="card" delay={0.1}>
          {joined && <Item className="list-row"><MyAvatar /><div className="grow"><div className="title-card" style={{ fontSize: 14 }}>{s.user.name || 'You'} <span className="badge brand" style={{ marginLeft: 4 }}>You</span></div><div className="caption muted">Only your first name and interests are shown</div></div></Item>}
          {people.map(p => {
            const x = PEOPLE[p]
            return (
              <Item key={p} className="list-row">
                <Avatar id={p} />
                <div className="grow"><div className="title-card" style={{ fontSize: 14 }}>{x.name}</div><div className="caption muted">{x.bio}</div>{x.shared && <div className="caption orange row mt4" style={{ gap: 4 }}><Heart size={12} /> {x.shared}</div>}</div>
              </Item>
            )
          })}
        </Stagger>
        <div className="note neutral mt16 mb24"><Lock size={14} /> Only information people choose to share is visible. Phone numbers and addresses are never shown.</div>
      </div>
      {!joined && <Footer><Button onClick={() => nav.go('join', { id: e.id, variant: joinVariant(e) })}>Join event</Button></Footer>}
    </div>
  )
}

