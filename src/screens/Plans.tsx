import { AnimatePresence, motion } from 'framer-motion'
import {
  Bookmark,
  AlertTriangle, Bell, Calendar, CalendarPlus, Check, ChevronRight, Clock, Info, LayoutList, Lock, LogOut, MapPin, MessageSquare, Navigation, RefreshCw, RotateCcw, ScanFace, Share2, ShieldCheck, Star, User, UserRound, Users, WifiOff, X, XCircle, CircleSlash,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { INTERESTS, PEOPLE, PLATFORM_FEE, daysFromToday, fmtDateLong, fmtDateShort, fmtTime, fmtTimeShort, relDay, type EventItem } from '../data'
import { EASE_OUT, useNav } from '../nav'
import { useStore, type Join } from '../store'
import { Avatar, BackButton, Button, CheckBox, Chip, Confetti, Cover, Footer, Header, HeroCheck, IconButton, Item, Pressable, Segmented, Sheet, SheetIcon, Stagger, Stepper, Toggle, useTimeout } from '../ui'
import { EventRow, Missing, MyAvatar, spotsLeft } from './Discover'

export const joinVariant = (e: EventItem) => (e.audience === 'women' ? 'women' : e.joinMode === 'approval' ? 'request' : e.price > 0 ? 'paid' : 'free')

function MiniEvent({ e }: { e: EventItem }) {
  return (
    <div className="card row" style={{ padding: 12, gap: 14 }}>
      <Cover kind={e.cover} rounded={14} style={{ width: 64, height: 64, flexShrink: 0 }} />
      <div className="grow">
        <div className="title-card">{e.title}</div>
        <div className="caption muted mt4">{fmtDateShort(e.date).replace(',', ',')} · {fmtTime(e.start).replace(' PM', '')} – {fmtTime(e.end)}</div>
        <div className="caption muted">{e.area} · Hosted by {PEOPLE[e.hostId]?.name ?? 'you'}</div>
      </div>
    </div>
  )
}

// ───────────────────────── G05 / G05b / G05c / G05w Join ─────────────────────────
let paymentAttempts = 0
export function JoinScreen({ id, variant }: { id: string; variant: 'free' | 'paid' | 'request' | 'women' }) {
  const nav = useNav()
  const { s, event, join, requestJoin, resolveRequest, pushNotif } = useStore()
  const e = event(id)
  const [spots, setSpots] = useState(1)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(`Hi ${PEOPLE[e?.hostId ?? '']?.name ?? ''}! I’ve just moved to ${s.user.area} and I’m a big Codenames fan. Would love to join.`)
  const [eligible, setEligible] = useState(false)
  const [failed, setFailed] = useState(false)
  const [upi, setUpi] = useState('ananya@okhdfcbank')
  const [upiSheet, setUpiSheet] = useState(false)
  const [hold, setHold] = useState(582)
  useEffect(() => { if (!failed) return; const t = window.setInterval(() => setHold(h => Math.max(0, h - 1)), 1000); return () => window.clearInterval(t) }, [failed])
  if (!e) return <Missing />
  const left = spotsLeft(e)
  const host = PEOPLE[e.hostId]?.name ?? 'The host'
  const subtotal = e.price * spots
  const fee = Math.round(subtotal * PLATFORM_FEE)
  const total = subtotal + fee

  // "· loading 1 → loading 2" (900ms smart animate) → "· enter" success frames
  const confirm = () => {
    if (variant === 'women' && !eligible) { nav.toast('Please confirm you’re eligible for this event', { icon: 'info' }); return }
    setBusy(true)
    window.setTimeout(() => {
      if (variant === 'paid' && paymentAttempts++ === 0) { setBusy(false); setFailed(true); return }
      setBusy(false)
      if (variant === 'request') {
        requestJoin(e.id, note)
        nav.replace('requested', { id: e.id }, 'rise')
        // Host responds a little later → push notification (N01).
        window.setTimeout(() => {
          resolveRequest(e.id, true)
          nav.notify({ title: `${host} approved your request`, body: `You’re in for ${e.title} · ${fmtDateShort(e.date).split(',')[0]}, ${fmtTimeShort(e.start)}`, onTap: () => nav.go('joined', { id: e.id }, 'rise') })
        }, 9000)
      } else {
        join(e.id, spots, variant === 'paid' ? total : undefined)
        if (variant === 'paid') pushNotif({ audience: 'guest', title: 'Payment received', body: `₹${total} for ${e.title}`, time: 'now' })
        nav.replace('joined', { id: e.id }, 'rise')
      }
    }, 1500)
  }

  const isPaid = variant === 'paid'
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title={variant === 'request' ? 'Request to join' : 'Confirm your spot'} />
      <div className="scroll pad">
        <Stagger className="col gap16 mt8">
          <Item><MiniEvent e={e} /></Item>

          {variant === 'request' && (
            <>
              <Item className="note info" ><Info size={15} /> {host} reviews every request for gatherings at home. You’ll hear back within 24 hours. You won’t be charged unless approved.</Item>
              <Item>
                <p className="field-label">Say hi to {host} (optional)</p>
                <label className="input area focus"><textarea rows={4} maxLength={200} value={note} onChange={ev => setNote(ev.target.value)} /></label>
                <div className="counter">{note.length} / 200</div>
              </Item>
              <Item>
                <p className="field-label">{host} will see</p>
                <div className="chips">{[s.user.name || 'Ananya', ...s.user.interests].map(t => <span key={t} className="chip">{t}</span>)}</div>
              </Item>
            </>
          )}

          {variant === 'women' && (
            <Item>
              <div style={{ border: '1.5px solid var(--info)', background: 'var(--info-bg)', borderRadius: 18, padding: 16 }}>
                <div className="row strong purple" style={{ gap: 8, fontSize: 14 }}><ShieldCheck size={17} /> This is a women-only event</div>
                <motion.button className="row mt12" style={{ gap: 10, fontWeight: 600, fontSize: 14 }} onClick={() => setEligible(!eligible)} whileTap={{ scale: 0.97 }}>
                  <CheckBox on={eligible} /> I identify as a woman
                </motion.button>
                <p className="caption muted mt8" style={{ lineHeight: '17px' }}>Asked once, kept private and never shown on your profile. Eligibility is confirmed at check-in.</p>
              </div>
            </Item>
          )}

          {variant !== 'request' && (
            <Item className="card p">
              <div className="row between">
                <div><div className="strong" style={{ fontSize: 15 }}>Spots</div><div className="caption muted">{spots === 1 ? 'Just you' : `You + ${spots - 1}`} · <span className="orange">{left} spots left</span></div></div>
                <Stepper value={spots} onChange={setSpots} min={1} max={Math.min(4, left)} />
              </div>
              {isPaid ? (
                <>
                  <div className="row between mt16 body-m muted"><span>₹{e.price} × {spots} spot{spots > 1 ? 's' : ''}</span><Price v={subtotal} /></div>
                  <div className="row between mt8 body-m muted"><span>Platform fee</span><Price v={fee} /></div>
                  <div className="row between mt12 strong" style={{ fontSize: 16 }}><span>Total</span><Price v={total} big /></div>
                  <div className="note success mt12"><Check size={15} /> {e.included}</div>
                </>
              ) : (
                <>
                  <div className="row between mt16 body-m muted"><span>Price per spot</span><span className="strong" style={{ color: 'var(--text-primary)' }}>Free</span></div>
                  <div className="row between mt8 strong" style={{ fontSize: 16 }}><span>Total</span><span>₹0</span></div>
                </>
              )}
            </Item>
          )}

          {isPaid ? (
            <Item className="card p row">
              <span className="avatar" style={{ borderRadius: 10, background: 'var(--info-bg)', color: 'var(--info)', fontSize: 11 }}>UPI</span>
              <div className="grow"><div className="strong" style={{ fontSize: 14 }}>Pay with UPI</div><div className="caption muted">{upi}</div></div>
              <button className="text-btn" onClick={() => setUpiSheet(true)}>Change</button>
            </Item>
          ) : variant !== 'request' && (
            <Item className="card p col gap16">
              <div className="row" style={{ alignItems: 'flex-start' }}><ScanFace size={20} color="var(--orange-600)" /><div><div className="strong" style={{ fontSize: 14 }}>Quick check-in at the venue</div><div className="caption muted">A 5-second face + location scan when you arrive keeps everyone accountable</div></div></div>
              {variant === 'free' && <div className="row" style={{ alignItems: 'flex-start' }}><UserRound size={20} color="var(--orange-600)" /><div><div className="strong" style={{ fontSize: 14 }}>Shared from your profile</div><div className="caption muted">Your first name, photo and interests, nothing else</div></div></div>}
            </Item>
          )}
          <Item className="caption muted row" style={{ gap: 8, alignItems: 'flex-start' }}><RefreshCw size={14} style={{ flexShrink: 0, marginTop: 1 }} /> {isPaid ? 'Full refund if you withdraw 24 hours before, or if the host cancels.' : 'Can’t make it? Withdraw up to 3 hours before so someone on the waitlist gets your spot.'}</Item>
        </Stagger>
        <div style={{ height: 24 }} />
      </div>
      <Footer elevated={isPaid}>
        {isPaid ? (
          <div className="footer-row">
            <div className="price">₹{total}<small className="muted">Total incl. fees</small></div>
            <Button style={{ flex: 1 }} onClick={confirm} loading={busy} loadingText="Paying…">Continue to payment</Button>
          </div>
        ) : (
          <Button onClick={confirm} loading={busy} loadingText={variant === 'request' ? 'Sending…' : 'Joining…'} className={variant === 'women' && !eligible ? 'disabled' : ''}>
            {variant === 'request' ? 'Send join request' : 'Confirm my spot'}
          </Button>
        )}
      </Footer>

      {/* G05e — Payment failed */}
      <Sheet open={failed} onClose={() => setFailed(false)}>
        <SheetIcon tone="danger"><AlertTriangle size={24} /></SheetIcon>
        <h3>Payment didn’t go through</h3>
        <p className="sheet-body">No money was taken. If your bank shows a debit, it’s refunded automatically within 3–5 days.</p>
        <p className="center caption amber row" style={{ justifyContent: 'center', gap: 6, marginBottom: 16 }}><Clock size={14} /> Your spot is held for {Math.floor(hold / 60)}:{String(hold % 60).padStart(2, '0')}</p>
        <Button onClick={() => { setFailed(false); window.setTimeout(confirm, 320) }}>Try again</Button>
        <Button variant="secondary" className="mt12" onClick={() => { setFailed(false); window.setTimeout(() => setUpiSheet(true), 320) }}>Pay with another UPI app</Button>
      </Sheet>
      <Sheet open={upiSheet} onClose={() => setUpiSheet(false)}>
        <h3>Pay with</h3>
        <div className="col gap8 mt8 mb16">
          {['ananya@okhdfcbank', 'ananya@ybl', 'ananya@paytm'].map(u => (
            <motion.button key={u} className={`option ${upi === u ? 'on' : ''}`} onClick={() => { setUpi(u); window.setTimeout(() => setUpiSheet(false), 220) }} whileTap={{ scale: 0.98 }}>
              <span className="avatar" style={{ borderRadius: 10, background: 'var(--info-bg)', color: 'var(--info)', fontSize: 11 }}>UPI</span>
              <span className="grow t">{u}</span>
              <span className={`radio ${upi === u ? 'on' : ''}`}>{upi === u && <motion.span className="dot" layoutId="upi-dot" />}</span>
            </motion.button>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

function Price({ v, big }: { v: number; big?: boolean }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', fontWeight: big ? 700 : 600, color: 'var(--text-primary)' }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={v} style={{ display: 'inline-block' }} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.2 }}>₹{v}</motion.span>
      </AnimatePresence>
    </span>
  )
}

// ───────────────────────── Shared outcome layout ─────────────────────────
function Outcome({ hero, title, body, children, primary, secondary, confetti }: { hero: React.ReactNode; title: string; body: string; children?: React.ReactNode; primary: [string, () => void]; secondary?: [string, () => void]; confetti?: boolean }) {
  const nav = useNav()
  const [ready, setReady] = useState(false)
  useTimeout(() => setReady(true), 50)
  return (
    <div className="screen">
      {confetti && ready && <Confetti />}
      <div className="top-gap" />
      <div className="row" style={{ justifyContent: 'flex-end', padding: '8px 20px' }}><BackButton close onClick={() => nav.reset('home', {}, 'pop')} /></div>
      <div className="scroll pad">
        <div style={{ height: 120 }}>{ready && hero}</div>
        <Stagger className="center" delay={0.45}>
          <Item><h1 className="display-l mt16">{title}</h1></Item>
          <Item><p className="body-l mt8" style={{ fontSize: 15, lineHeight: '22px' }}>{body}</p></Item>
        </Stagger>
        <Stagger delay={0.65} gap={0.08}>{children}</Stagger>
        <div style={{ height: 16 }} />
      </div>
      <Footer elevated>
        <Button onClick={primary[1]}>{primary[0]}</Button>
        {secondary && <Button variant="secondary" onClick={secondary[1]}>{secondary[0]}</Button>}
      </Footer>
    </div>
  )
}

function EventSummary({ e, badge }: { e: EventItem; badge: React.ReactNode }) {
  return (
    <div className="card p mt24">
      <div className="row between" style={{ gap: 8, flexWrap: 'nowrap' }}><span className="title-card" style={{ fontSize: 15.5, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.title}</span><span style={{ flexShrink: 0, whiteSpace: 'nowrap', display: 'inline-flex', fontSize: 12 }}>{badge}</span></div>
      <div className="col gap8 mt12 body-m">
        <div className="row" style={{ gap: 10 }}><Calendar size={16} className="muted" /> {fmtDateShort(e.date)} · {fmtTime(e.start).replace(' PM', '')} – {fmtTime(e.end)}</div>
        <div className="row" style={{ gap: 10 }}><MapPin size={16} className="muted" /> {e.area}{e.venueType === 'home' ? ' · full address unlocks 24 hrs before' : `, ${e.city}`}</div>
        <div className="row" style={{ gap: 10 }}><User size={16} className="muted" /> Hosted by {PEOPLE[e.hostId]?.name}</div>
      </div>
    </div>
  )
}

export function Joined({ id }: { id: string }) {
  const nav = useNav()
  const { event } = useStore()
  const e = event(id)
  const [nudge, setNudge] = useState(true)
  if (!e) return <Missing />
  const n = daysFromToday(e.date)
  return (
    <Outcome confetti hero={<HeroCheck />} title="You’re in" body={`See you ${n <= 1 ? (n === 1 ? 'tomorrow' : 'today') : `on ${fmtDateLong(e.date).split(',')[0]}`}. We’ll remind you 3 hours before.`}
      primary={['View my plans', () => nav.reset('plans', {}, 'push')]} secondary={['View event', () => nav.replace('plan', { id: e.id })]}>
      <Item>
        <div className="card p mt24">
          <div className="row between"><span className="title-card">{e.title}</span><span className="badge plain green"><ShieldCheck size={13} /> Confirmed</span></div>
          <div className="col gap8 mt12 body-m">
            <div className="row" style={{ gap: 10 }}><Calendar size={16} className="muted" /> {fmtDateShort(e.date)} · {fmtTime(e.start).replace(' PM', '')} – {fmtTime(e.end)}</div>
            <div className="row" style={{ gap: 10 }}><MapPin size={16} className="muted" /> {e.area}{e.venueType === 'home' ? ' · full address unlocks 24 hrs before' : ''}</div>
            <div className="row" style={{ gap: 10 }}><User size={16} className="muted" /> Hosted by {PEOPLE[e.hostId]?.name}</div>
            <div className="row" style={{ gap: 10 }}><Users size={16} className="muted" /> {e.going.length} confirmed, including you</div>
          </div>
        </div>
      </Item>
      <AnimatePresence>
        {nudge && (
          <motion.div exit={{ opacity: 0, height: 0, marginTop: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden', marginTop: 12 }}>
            <Item>
              <div className="row" style={{ alignItems: 'flex-start', border: '1.5px dashed var(--border-strong)', borderRadius: 16, padding: 14 }}>
                <UserRound size={18} color="var(--orange-600)" />
                <div className="grow"><div className="body-m strong" style={{ fontSize: 13 }}>Add a short intro so others at {e.title} can say hi.</div>
                  <div className="row mt8" style={{ gap: 16 }}><button className="text-btn" onClick={() => { setNudge(false); nav.toast('Intro added to your profile', { icon: 'check' }) }}>Add intro</button><button className="caption muted strong" onClick={() => setNudge(false)}>Not now</button></div></div>
                <button onClick={() => setNudge(false)} aria-label="Dismiss"><X size={16} className="muted" /></button>
              </div>
            </Item>
          </motion.div>
        )}
      </AnimatePresence>
    </Outcome>
  )
}

export function Requested({ id }: { id: string }) {
  const nav = useNav()
  const { s, event } = useStore()
  const e = event(id)
  if (!e) return <Missing />
  const host = PEOPLE[e.hostId]?.name
  const approved = s.joins[id]?.status === 'confirmed'
  return (
    <Outcome hero={<HeroCheck tone="amber" icon={<motion.span animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-flex' }}><Clock size={32} /></motion.span>} />}
      title={approved ? 'You’re approved!' : 'Request sent'} body={approved ? `${host} said yes. Your spot is confirmed.` : `We’ll let you know when ${host} responds. Most hosts reply within a few hours.`}
      primary={['View my plans', () => nav.reset('plans', {}, 'push')]} secondary={['Keep exploring', () => nav.reset('home', {}, 'pop')]}>
      <Item>
        <div className="row mt20" style={{ background: 'var(--bg-sunken)', borderRadius: 14, padding: '10px 12px', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
          <span className="row green" style={{ gap: 4 }}><Check size={14} /> Requested</span>
          <motion.span className="grow" style={{ height: 2, margin: '0 8px', background: 'var(--border-strong)', borderRadius: 2, overflow: 'hidden' }}>
            <motion.span style={{ display: 'block', height: '100%', background: 'var(--success)' }} initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 0.6, delay: 0.9 }} />
          </motion.span>
          <span className={`row ${approved ? 'green' : 'amber'}`} style={{ gap: 4 }}>{approved ? <Check size={14} /> : <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.4, repeat: Infinity }} style={{ display: 'inline-flex' }}><Clock size={14} /></motion.span>} Host reviews</span>
          <span className="grow" style={{ height: 2, margin: '0 8px', background: approved ? 'var(--success)' : 'var(--border-strong)', borderRadius: 2 }} />
          <span className={`row ${approved ? 'green' : 'faint'}`} style={{ gap: 4 }}>{approved ? <Check size={14} /> : <span style={{ width: 12, height: 12, borderRadius: '50%', border: '1.5px solid currentColor' }} />} You’re in</span>
        </div>
      </Item>
      <Item><EventSummary e={e} badge={approved ? <span className="badge plain green"><ShieldCheck size={13} /> Confirmed</span> : <span className="badge plain amber"><Clock size={13} /> Awaiting approval</span>} /></Item>
    </Outcome>
  )
}

export function Waitlisted({ id }: { id: string }) {
  const nav = useNav()
  const { s, event, withdraw } = useStore()
  const e = event(id)
  if (!e) return <Missing />
  const pos = s.joins[id]?.position ?? 3
  return (
    <Outcome hero={<HeroCheck tone="neutral" icon={<LayoutList size={30} />} />} title="You’re on the waitlist" body="If someone withdraws, the spot is held for you for 2 hours. We’ll notify you right away."
      primary={['View my plans', () => nav.reset('plans', {}, 'push')]} secondary={['Leave waitlist', () => { withdraw(id); nav.toast('You left the waitlist', { icon: 'check' }); nav.reset('plans', {}, 'pop') }]}>
      <Item><EventSummary e={e} badge={<span className="badge plain muted"><LayoutList size={13} /> Waitlisted · #{pos}</span>} /></Item>
    </Outcome>
  )
}

export function Declined({ id }: { id: string }) {
  const nav = useNav()
  const { event } = useStore()
  const e = event(id)
  if (!e) return <Missing />
  return (
    <Outcome hero={<HeroCheck tone="neutral" icon={<XCircle size={30} />} />} title="Request not approved" body="Home hosts can only take a few people. This won’t affect your profile."
      primary={['See similar events nearby', () => nav.reset('explore', {}, 'push')]} secondary={['Back to home', () => nav.reset('home', {}, 'pop')]}>
      <Item><EventSummary e={e} badge={<span className="badge plain muted"><XCircle size={13} /> Not approved</span>} /></Item>
    </Outcome>
  )
}

// ───────────────────────── G07 My Plans ─────────────────────────
const STATUS: Record<string, { label: (j: Join) => string; cls: string; Icon: typeof Check }> = {
  confirmed: { label: () => 'Confirmed', cls: 'green', Icon: ShieldCheck },
  pending: { label: () => 'Awaiting approval', cls: 'amber', Icon: Clock },
  waitlisted: { label: j => `Waitlisted · #${j.position ?? 3}`, cls: '', Icon: LayoutList },
  cancelled: { label: j => `Cancelled by host${j.paid ? ' · Refunded' : ''}`, cls: 'muted', Icon: XCircle },
  withdrawn: { label: () => 'Withdrawn · spot released', cls: 'muted', Icon: XCircle },
  declined: { label: () => 'Not approved', cls: 'muted', Icon: CircleSlash },
}

export function MyPlans() {
  const nav = useNav()
  const { s, event } = useStore()
  const [tab, setTab] = useState<'up' | 'past'>('up')
  const plans = Object.entries(s.joins).map(([id, j]) => ({ e: event(id)!, j })).filter(p => p.e)
    .sort((a, b) => (a.e.date + a.e.start).localeCompare(b.e.date + b.e.start))
  const upcomingCount = plans.filter(p => ['confirmed', 'pending', 'waitlisted'].includes(p.j.status)).length
  const thisWeek = plans.filter(p => daysFromToday(p.e.date) < 6)
  const nextWeek = plans.filter(p => daysFromToday(p.e.date) >= 6)

  const open = (id: string, j: Join) => {
    if (j.status === 'pending') return nav.go('requested', { id })
    if (j.status === 'waitlisted') return nav.go('waitlisted', { id })
    if (j.status === 'declined') return nav.go('declined', { id })
    if (j.status === 'withdrawn') return nav.go('event', { id })
    nav.go('plan', { id })
  }
  const Card = ({ e, j }: { e: EventItem; j: Join }) => {
    const st = STATUS[j.status]
    const dim = j.status === 'withdrawn'
    return (
      <Pressable className="card row" style={{ padding: 12, gap: 14 }} onClick={() => open(e.id, j)}>
        <Cover kind={e.cover} rounded={14} style={{ width: 84, height: 84, flexShrink: 0, filter: dim ? 'grayscale(1)' : undefined, opacity: dim ? 0.7 : 1, transition: 'filter .4s, opacity .4s' }} />
        <div className="grow">
          <div className="title-card" style={{ color: dim ? 'var(--text-secondary)' : undefined }}>{e.title}</div>
          <div className="caption muted mt4">{relDay(e.date) === 'Tomorrow' ? `Tomorrow · ${fmtDateShort(e.date)}` : fmtDateShort(e.date)} · {fmtTimeShort(e.start)}</div>
          <div className="caption muted">{e.area} · Hosted by {PEOPLE[e.hostId]?.name}</div>
          <motion.div key={j.status} className={`caption strong row mt4 ${st.cls}`} style={{ gap: 4 }} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}><st.Icon size={13} /> {st.label(j)}</motion.div>
        </div>
        <ChevronRight size={18} className="faint" />
      </Pressable>
    )
  }
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="pad"><h1 className="display-l" style={{ height: 48, display: 'flex', alignItems: 'center' }}>My Plans</h1></div>
      <div className="pad mt8"><Segmented id="plans" value={tab} onChange={setTab} options={[{ value: 'up', label: `Upcoming · ${upcomingCount}` }, { value: 'past', label: 'Past · 6' }]} /></div>
      <AnimatePresence mode="wait" initial={false}>
        {tab === 'up' ? (
          <motion.div key="up" className="scroll pad" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {plans.length === 0 && <div className="center mt32"><p className="body-m muted">No plans yet.</p><Button className="mt16" onClick={() => nav.reset('explore')}>Find something to do</Button></div>}
            {thisWeek.length > 0 && <p className="caption muted strong mt16 mb8">This week</p>}
            <Stagger className="col gap12">{thisWeek.map(p => <Item key={p.e.id}><Card {...p} /></Item>)}</Stagger>
            {nextWeek.length > 0 && <p className="caption muted strong mt20 mb8">Next week</p>}
            <Stagger className="col gap12" delay={0.15}>{nextWeek.map(p => <Item key={p.e.id}><Card {...p} /></Item>)}</Stagger>
            <div className="tab-spacer" />
          </motion.div>
        ) : (
          <motion.div key="past" className="scroll pad" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
            <p className="caption muted strong mt16 mb8">Last weekend</p>
            <Stagger className="col gap12">
              {[event('board-games')!, event('brunch')!, event('riverside')!].map((e, i) => (
                <Item key={e.id}>
                  <Pressable className="card row" style={{ padding: 12, gap: 14 }} onClick={() => nav.go('postEvent', { id: e.id })}>
                    <Cover kind={e.cover} rounded={14} style={{ width: 72, height: 72, flexShrink: 0 }} />
                    <div className="grow">
                      <div className="title-card">{e.title}</div>
                      <div className="caption muted mt4">Sat, {14 - i} Nov · with {PEOPLE[e.hostId]?.name} &amp; {e.going.length - 1} others</div>
                      {s.feedback[e.id] ? <div className="caption strong green mt4 row" style={{ gap: 4 }}><Check size={13} /> Feedback sent</div> : <div className="caption strong orange mt4 row" style={{ gap: 4 }}><Star size={13} /> Rate &amp; connect</div>}
                    </div>
                    <ChevronRight size={18} className="faint" />
                  </Pressable>
                </Item>
              ))}
            </Stagger>
            <div className="tab-spacer" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ───────────────────────── G08 Event details (before) ─────────────────────────
export function PlanDetails({ id }: { id: string }) {
  const nav = useNav()
  const { s, event, withdraw, undoWithdraw } = useStore()
  const e = event(id)
  const [sheet, setSheet] = useState(false)
  const [reason, setReason] = useState('Plans changed')
  const [busy, setBusy] = useState(false)
  if (!e) return <Missing />
  const j = s.joins[id]
  const cancelled = j?.status === 'cancelled' || e.status === 'cancelled'
  const hoursTo = Math.max(1, daysFromToday(e.date) * 24 + Number(e.start.split(':')[0]) - 20)

  const addToCalendar = () => {
    const dt = (d: string, t: string) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00'
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Around//EN', 'BEGIN:VEVENT', `UID:${e.id}@around`, `DTSTART:${dt(e.date, e.start)}`, `DTEND:${dt(e.date, e.end)}`, `SUMMARY:${e.title}`, `LOCATION:${e.address}`, `DESCRIPTION:${e.description}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `${e.id}.ics`; a.click()
    nav.toast('Added to your calendar', { icon: 'check' })
  }
  const doWithdraw = () => {
    setBusy(true)
    window.setTimeout(() => {
      const prev = s.joins[id]
      withdraw(id); setSheet(false); setBusy(false)
      nav.backTo('plans', 'smart')
      window.setTimeout(() => nav.toast('You withdrew · your spot went to the waitlist', { action: { label: 'Undo', run: () => undoWithdraw(id, prev) }, aboveTabs: true }), 350)
    }, 700)
  }

  return (
    <div className="screen">
      <div className="row between" style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, padding: 'calc(var(--safe-top) + 48px) 20px 10px' }}>
        <BackButton variant="glass" />
        <IconButton label="Share" variant="glass" onClick={() => nav.toast('Invite link copied', { icon: 'check' })}><Share2 size={18} /></IconButton>
      </div>
      <div className="scroll">
        <Cover kind={e.cover} style={{ height: 230 }} />
        <motion.div style={{ position: 'relative', marginTop: -24, background: 'var(--bg-canvas)', borderRadius: '24px 24px 0 0', padding: 20 }} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
          <div className="row" style={{ gap: 8 }}>
            {cancelled ? <span className="badge danger"><XCircle size={12} /> Cancelled by host</span> : <span className="badge success"><motion.span animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)' }} /> Confirmed</span>}
            <span className="caption muted strong">{relDay(e.date)}</span>
          </div>
          <h1 className="display-l mt12">{e.title}</h1>
          {cancelled ? (
            <div className="note warn mt16"><Info size={15} /> {PEOPLE[e.hostId]?.name} had to cancel. {j?.paid ? `₹${j.paid} was refunded to your UPI.` : 'Nothing was charged.'}</div>
          ) : (
            <motion.div className="row mt16" style={{ background: 'linear-gradient(120deg, #ffe7d4, #fff4eb)', borderRadius: 18, padding: 16, border: '1px solid var(--orange-100)' }} initial={{ scale: 0.97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }}>
              <div className="grow"><div className="title-section orange">Starts in {hoursTo} hrs</div><div className="body-m mt4">{fmtDateShort(e.date)} · {fmtTime(e.start)} – {fmtTime(e.end)}</div></div>
              <IconButton label="Add to calendar" onClick={addToCalendar}><CalendarPlus size={18} /></IconButton>
            </motion.div>
          )}
          <h2 className="title-section mt24">Where</h2>
          <div className="card p mt12">
            <div className="row" style={{ alignItems: 'flex-start' }}><MapPin size={18} color="var(--orange-600)" /><div><div className="strong" style={{ fontSize: 14 }}>{e.address}</div><div className="caption muted">{e.addressNote}</div></div></div>
            <div style={{ position: 'relative', height: 130, borderRadius: 14, marginTop: 12, background: 'linear-gradient(135deg,#ffe7d4,#fff4eb)', overflow: 'hidden' }}>
              <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}><path d="M-10 90 L 400 40" stroke="#fff" strokeWidth="10" /><path d="M120 -10 L 160 200" stroke="#fff" strokeWidth="8" /></svg>
              <motion.span className="avatar" style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -18, marginTop: -18, width: 36, height: 36, background: 'var(--orange-500)', color: '#fff', boxShadow: 'var(--glow)' }}
                initial={{ y: -40, scale: 0.5 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 10, delay: 0.4 }}><MapPin size={18} /></motion.span>
            </div>
            <div className="caption green mt8 row" style={{ gap: 6 }}><Lock size={13} /> Exact address visible to confirmed guests only</div>
          </div>
          <h2 className="title-section mt24">Check-in</h2>
          <div className="card p row mt12" style={{ alignItems: 'flex-start' }}><ScanFace size={20} color="var(--orange-600)" /><div><div className="strong" style={{ fontSize: 14 }}>5-second face + location scan</div><div className="caption muted">The host checks you in when you arrive. Bring your phone.</div></div></div>
          {!cancelled && <button className="btn ghost mt16" style={{ color: 'var(--danger)' }} onClick={() => setSheet(true)}>Can’t make it? Withdraw</button>}
          <div style={{ height: 8 }} />
        </motion.div>
      </div>
      <Footer elevated>
        <div className="footer-row">
          <IconButton label="Group chat" onClick={() => nav.go('guestChat', { id: e.id })}><MessageSquare size={18} /></IconButton>
          {cancelled ? <Button style={{ flex: 1 }} onClick={() => nav.reset('explore', {}, 'push')}>Find something similar</Button>
            : <Button style={{ flex: 1 }} icon={<Navigation size={17} />} onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.address + ', ' + e.city)}`, '_blank')}>Get directions</Button>}
        </div>
      </Footer>

      {/* G08b — Withdraw confirmation */}
      <Sheet open={sheet} onClose={() => setSheet(false)}>
        <SheetIcon tone="danger"><AlertTriangle size={24} /></SheetIcon>
        <h3>Withdraw from {e.title}?</h3>
        <p className="sheet-body">Your spot goes to the next person on the waitlist. You can rejoin if a spot opens up again.</p>
        <div className="chips mb24">{['Plans changed', 'Not feeling well', 'Too far', 'Other'].map(r => <Chip key={r} on={reason === r} onClick={() => setReason(r)}>{r}</Chip>)}</div>
        <Button variant="danger" loading={busy} loadingText="Withdrawing…" onClick={doWithdraw}>Withdraw</Button>
        <Button variant="secondary" className="mt12" onClick={() => setSheet(false)}>Keep my spot</Button>
      </Sheet>
    </div>
  )
}

export function GuestChat({ id }: { id: string }) {
  const { event } = useStore()
  const e = event(id)
  const nav = useNav()
  const [text, setText] = useState('')
  const [msgs, setMsgs] = useState([
    { from: e?.hostId ?? 'priya', text: 'The meeting point has changed. We’re on the terrace, not the ground floor.', update: true, time: '1h ago' },
    { from: 'ankit', text: 'Can’t wait! Should I bring anything?', time: 'Thu 6:24 PM' },
    { from: e?.hostId ?? 'priya', text: 'Nothing at all, just bring yourself. Chai is on me.', time: 'Thu 6:30 PM' },
  ] as { from: string; text: string; time: string; update?: boolean }[])
  if (!e) return <Missing />
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title={e.title} sub={`${e.going.length} going · Group chat`} />
      <div className="scroll pad col gap12" style={{ paddingTop: 8, paddingBottom: 12 }}>
        {msgs.map((m, i) => <Bubble key={i} me={m.from === 'me'} who={PEOPLE[m.from]?.name} text={m.text} time={m.time} update={m.update} pid={m.from} />)}
      </div>
      <div className="footer elevated" style={{ flexDirection: 'row', alignItems: 'center' }}>
        <label className="input grow" style={{ borderRadius: 999, minHeight: 46 }}><input placeholder="Message the group…" value={text} onChange={ev => setText(ev.target.value)} onKeyDown={ev => { if (ev.key === 'Enter' && text.trim()) { setMsgs(m => [...m, { from: 'me', text, time: 'now' }]); setText('') } }} /></label>
        <motion.button className="fab" style={{ width: 46, height: 46 }} whileTap={{ scale: 0.85, rotate: -20 }} onClick={() => { if (!text.trim()) return nav.toast('Type a message first', { icon: 'info' }); setMsgs(m => [...m, { from: 'me', text, time: 'now' }]); setText('') }} aria-label="Send"><SendIcon /></motion.button>
      </div>
    </div>
  )
}
export function SendIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg> }

export function Bubble({ me, who, text, time, update, pid }: { me: boolean; who?: string; text: string; time: string; update?: boolean; pid?: string }) {
  if (update) return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--orange-50)', border: '1px solid var(--orange-400)', borderRadius: 16, padding: 14 }}>
      <div className="caption orange row" style={{ gap: 6 }}><Bell size={13} /> Event update · {me ? 'Sent to all guests' : `From ${who}`} · {time}</div>
      <div className="body-m strong mt4">{text}</div>
    </motion.div>
  )
  return (
    <motion.div className="row" style={{ justifyContent: me ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 8 }} initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25, ease: EASE_OUT }}>
      {!me && <Avatar id={pid} size={28} />}
      <div style={{ maxWidth: '76%', padding: '10px 14px', borderRadius: me ? '18px 18px 6px 18px' : '18px 18px 18px 6px', background: me ? 'linear-gradient(180deg, var(--grad-top), var(--grad-bottom))' : '#fff', color: me ? '#fff' : undefined, border: me ? 0 : '1px solid var(--border)' }}>
        {!me && who && <div className="caption muted">{who}</div>}
        <div style={{ fontSize: 15, lineHeight: '21px' }}>{text}</div>
        <div className="caption" style={{ opacity: 0.75, marginTop: 4 }}>{time}</div>
      </div>
    </motion.div>
  )
}

// ───────────────────────── G09 Post-event ─────────────────────────
export function PostEvent({ id }: { id: string }) {
  const nav = useNav()
  const { s, event, setFeedback, connect } = useStore()
  const e = event(id)
  const prev = s.feedback[id]
  const [stars, setStars] = useState(prev?.stars ?? 0)
  const [tags, setTags] = useState<string[]>(prev?.tags ?? ['Friendly crowd'])
  const [note, setNote] = useState(prev?.note ?? 'Loved the Codenames round! Made everyone feel welcome.')
  const [busy, setBusy] = useState(false)
  if (!e) return <Missing />
  const host = PEOPLE[e.hostId]?.name
  const words = ['', 'Not great', 'Okay', 'Good', 'Great', 'Loved it!']
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="header"><div className="grow"><h1 className="display-l">How was it?</h1></div><BackButton close /></div>
      <div className="scroll pad">
        <Stagger className="col gap16">
          <Item className="card row" style={{ padding: 12 }}><Cover kind={e.cover} rounded={12} style={{ width: 52, height: 52 }} /><div><div className="title-card">{e.title}</div><div className="caption muted">Sat, 14 Nov · with {host} &amp; {e.going.length - 1} others</div></div></Item>
          <Item className="card p center">
            <div className="strong" style={{ fontSize: 14 }}>Rate the event with {host}</div>
            <div className="row mt12" style={{ justifyContent: 'center', gap: 10 }}>
              {[1, 2, 3, 4, 5].map(n => (
                <motion.button key={n} onClick={() => setStars(n)} whileTap={{ scale: 0.8 }} animate={n <= stars ? { scale: [1, 1.3, 1], rotate: [0, -12, 0] } : { scale: 1 }} transition={{ duration: 0.35, delay: n <= stars ? (n - 1) * 0.05 : 0 }} aria-label={`${n} stars`}>
                  <Star size={34} strokeWidth={1.6} fill={n <= stars ? 'var(--orange-500)' : 'none'} color={n <= stars ? 'var(--orange-500)' : 'var(--border-strong)'} />
                </motion.button>
              ))}
            </div>
            <div style={{ height: 22, marginTop: 6 }}><AnimatePresence mode="wait"><motion.div key={stars} className="strong orange" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} style={{ fontSize: 14 }}>{words[stars] || 'Tap to rate'}</motion.div></AnimatePresence></div>
            <div className="chips mt12">{['Friendly crowd', 'Well organised', 'Would go again', 'Great venue'].map(t => <Chip key={t} on={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter(x => x !== t) : [...tags, t])}>{t}</Chip>)}</div>
            <label className="input area mt12" style={{ background: 'var(--bg-sunken)', borderColor: 'transparent' }}><textarea rows={2} value={note} onChange={ev => setNote(ev.target.value)} placeholder="Anything to share with the host?" /></label>
          </Item>
          <Item>
            <h2 className="title-section">Connect with people you met</h2>
            <p className="caption muted mt4">Connections are mutual. Contact details stay private until you both accept.</p>
          </Item>
          <Item className="card">
            {['ankit', 'meghna', 'sneha'].map(p => {
              const req = s.connections[p]
              return (
                <div key={p} className="list-row">
                  <Avatar id={p} /><div className="grow"><div className="strong" style={{ fontSize: 14 }}>{PEOPLE[p].name}</div><div className="caption muted">{PEOPLE[p].shared}</div></div>
                  <AnimatePresence mode="wait" initial={false}>
                    {req ? <motion.span key="r" className="caption strong muted row" style={{ gap: 4 }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}><Check size={14} color="var(--success)" /> Requested</motion.span>
                      : <motion.div key="c" exit={{ opacity: 0, scale: 0.8 }}><Button variant="secondary" size="tiny" onClick={() => connect(p)}>Connect</Button></motion.div>}
                  </AnimatePresence>
                </div>
              )
            })}
          </Item>
        </Stagger>
        <div style={{ height: 24 }} />
      </div>
      <Footer>
        <Button className={stars ? '' : 'disabled'} loading={busy} loadingText="Sending…" onClick={() => { if (!stars) return nav.toast('Tap the stars to rate first', { icon: 'info' }); setBusy(true); window.setTimeout(() => { setFeedback(id, { stars, tags, note }); nav.back(); window.setTimeout(() => nav.toast(`Thanks! ${host} will love this.`, { icon: 'check', aboveTabs: true }), 340) }, 700) }}>Submit feedback</Button>
      </Footer>
    </div>
  )
}

// ───────────────────────── N01 / N02 Notifications ─────────────────────────
export function Notifications({ audience }: { audience: 'guest' | 'host' }) {
  const nav = useNav()
  const { s, markRead } = useStore()
  const list = s.notifications.filter(n => n.audience === audience)
  useEffect(() => { const t = window.setTimeout(() => markRead(audience), 1200); return () => window.clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title="Notifications" sub={audience === 'host' ? 'Hosting' : 'Your plans'} />
      <div className="scroll pad">
        {list.length === 0 && <p className="body-m muted center mt32">You’re all caught up.</p>}
        <Stagger className="col gap12 mt8">
          {list.map(n => (
            <Item key={n.id}>
              <Pressable className="card row" style={{ padding: 14, alignItems: 'flex-start', background: n.read ? '#fff' : 'var(--orange-50)', borderColor: n.read ? 'var(--border)' : 'var(--orange-100)', transition: 'background-color .6s' }} onClick={() => n.route && nav.go(n.route.name, n.route.params ?? {}, n.route.name === 'joined' ? 'rise' : 'push')}>
                <span className="push" style={{ position: 'static', boxShadow: 'none', padding: 0, background: 'none', backdropFilter: 'none' }}><span className="app-ic">a.</span></span>
                <div className="grow"><div className="row between"><span className="strong" style={{ fontSize: 14 }}>{n.title}</span><span className="caption faint">{n.time}</span></div><div className="caption muted mt4" style={{ lineHeight: '17px' }}>{n.body}</div></div>
              </Pressable>
            </Item>
          ))}
        </Stagger>
      </div>
    </div>
  )
}

// ───────────────────────── Profile tab ─────────────────────────
export function Me() {
  const nav = useNav()
  const { s, reset, updateUser } = useStore()
  const [offline, setOffline] = useState(() => { try { return localStorage.getItem('around.offline') === '1' } catch { return false } })
  const hosting = s.hostedId && s.events.find(e => e.id === s.hostedId)
  const [showSaved, setShowSaved] = useState(false)
  const savedEvents = s.saved.map(id => s.events.find(e => e.id === id)).filter((e): e is NonNullable<typeof e> => !!e)
  const stats = useMemo(() => ({ going: Object.values(s.joins).filter(j => j.status === 'confirmed').length, hosted: s.events.filter(e => e.hostId === 'me').length, saved: s.saved.length }), [s])
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="scroll pad">
        <div className="row mt8" style={{ gap: 16 }}>
          <MyAvatar size={72} />
          <div><h1 className="display-l">{s.user.name || 'Ananya'}</h1><div className="caption muted row mt4" style={{ gap: 4 }}><MapPin size={13} /> {s.user.area}, {s.user.city}</div></div>
        </div>
        <div className="row mt20" style={{ gap: 12 }}>
          {[['Going', stats.going], ['Hosted', stats.hosted], ['Saved', stats.saved]].map(([l, v]) => {
            const isSaved = l === 'Saved'
            return (
              <motion.button key={l as string} className="card grow center" whileTap={isSaved ? { scale: 0.96 } : undefined} onClick={isSaved ? () => setShowSaved(x => !x) : undefined}
                style={{ padding: 14, cursor: isSaved ? 'pointer' : 'default', border: isSaved && showSaved ? '1.5px solid var(--orange-500)' : undefined }} aria-expanded={isSaved ? showSaved : undefined}>
                <div className="display-l" style={{ fontSize: 24 }}>{v}</div><div className="caption muted row" style={{ gap: 4, justifyContent: 'center' }}>{isSaved && <Bookmark size={12} />}{l}</div>
              </motion.button>
            )
          })}
        </div>
        <AnimatePresence initial={false}>
          {showSaved && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28 }} style={{ overflow: 'hidden' }}>
              <p className="field-label mt20">Saved events</p>
              {savedEvents.length ? (
                <div className="col gap12">{savedEvents.map(e => <EventRow key={e.id} e={e} onClick={() => nav.go('event', { id: e.id })} />)}</div>
              ) : (
                <div className="card p body-m muted">Nothing saved yet. Tap the <Bookmark size={14} style={{ verticalAlign: -2 }} /> on any event to keep it here.</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <p className="field-label mt24">Interests</p>
        <div className="chips wrap">{INTERESTS.map(t => <Chip key={t} interest on={s.user.interests.includes(t)} onClick={() => updateUser({ interests: s.user.interests.includes(t) ? s.user.interests.filter(x => x !== t) : [...s.user.interests, t] })}>{t}</Chip>)}</div>
        <div className="card mt24">
          {[
            { icon: Bell, t: 'Notifications', a: () => nav.go('notifications', { audience: 'guest' }) },
            { icon: Users, t: hosting ? 'Hosting dashboard' : 'Start hosting', a: () => nav.go(hosting ? 'dashboard' : 'startHosting', hosting ? { id: s.hostedId } : {}) },
            { icon: Bell, t: 'Host notifications', a: () => nav.go('notifications', { audience: 'host' }) },
            { icon: ShieldCheck, t: 'Safety & privacy', a: () => nav.toast('Your number and address are never shared', { icon: 'info', aboveTabs: true }) },
          ].map((r, i) => (
            <Pressable key={i} className="list-row" onClick={r.a}><r.icon size={18} className="muted" /><span className="grow strong" style={{ fontSize: 14 }}>{r.t}</span><ChevronRight size={18} className="faint" /></Pressable>
          ))}
          <div className="list-row"><WifiOff size={18} className="muted" /><span className="grow strong" style={{ fontSize: 14 }}>Preview offline mode</span><Toggle on={offline} onChange={v => { setOffline(v); try { localStorage.setItem('around.offline', v ? '1' : '0') } catch { /* ignore */ } nav.toast(v ? 'Offline preview on · check Home' : 'Back online', { icon: 'info', aboveTabs: true }) }} /></div>
        </div>
        <div className="card mt12">
          <Pressable className="list-row" onClick={() => { reset(); try { localStorage.removeItem('around.photo'); localStorage.removeItem('around.offline') } catch { /* ignore */ } nav.reset('welcome', {}, 'smart') }}><RotateCcw size={18} className="muted" /><span className="grow strong" style={{ fontSize: 14 }}>Restart demo from onboarding</span></Pressable>
          <Pressable className="list-row" onClick={() => { updateUser({ onboarded: false }); nav.reset('welcome', {}, 'smart') }}><LogOut size={18} color="var(--danger)" /><span className="grow strong red" style={{ fontSize: 14 }}>Log out</span></Pressable>
        </div>
        <div className="tab-spacer" />
      </div>
    </div>
  )
}

