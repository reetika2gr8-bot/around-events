import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle, ArrowLeft, ArrowRight, Bookmark, Building2, Calendar, Camera, Check, ChevronRight, Clock, Coffee, Globe, Heart, Home as HomeIcon, IndianRupee, Info, LayoutList, Lock, MapPin, MessageSquare, MoreHorizontal, Pencil, ScanFace, Share2, ShieldCheck, Trees, UserPlus, Users, X, Zap, Clock3, StickyNote, Ban,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, PEOPLE, PLATFORM_FEE, TODAY, fmtDateLong, fmtDateShort, fmtTime, fmtTimeShort, monthName, parseDate, priceLabel, type CategoryKey } from '../data'
import { EASE_IN_OUT, EASE_OUT, SPRING, useNav } from '../nav'
import { useStore, type CheckState } from '../store'
import { Avatar, AvatarStack, BackButton, Button, Chip, Confetti, Cover, CountUp, Footer, Header, HeroCheck, IconButton, Item, Meter, Pressable, Radio, Segmented, Sheet, SheetIcon, Stagger, Stepper, Toggle, photo, useTimeout } from '../ui'
import { Missing, MyAvatar } from './Discover'
import { HeroCards } from './Onboarding'
import { Bubble, SendIcon } from './Plans'

const TOTAL = 6
function SaveDraft() {
  const nav = useNav()
  return <button className="text-btn" onClick={() => nav.toast('Draft saved · pick up where you left off', { icon: 'check' })}>Save draft</button>
}
function StepHeader({ step }: { step: number }) {
  return <Header steps={{ total: TOTAL, current: step }} right={<SaveDraft />} />
}

// ───────────────────────── H01 Start hosting ─────────────────────────
const SLIDES = [
  { t: 'Bring people together.', b: 'Create a small gathering and meet people who share your interests.', badge: '8 neighbours joined' },
  { t: 'Stay in control.', b: 'Approve who joins, keep your address private until they’re confirmed.', badge: 'Host approval on' },
  { t: 'Set up in minutes.', b: 'Six short steps, smart defaults. Free is as easy as paid.', badge: 'Ready in 2 minutes' },
]
export function StartHosting() {
  const nav = useNav()
  const [i, setI] = useState(0)
  useEffect(() => { const t = window.setInterval(() => setI(x => (x + 1) % SLIDES.length), 3600); return () => window.clearInterval(t) }, [])
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="row" style={{ padding: '8px 20px' }}><BackButton close onClick={() => nav.reset('home', {}, 'pop')} /></div>
      <div style={{ position: 'relative', height: 300, marginTop: 4 }}><HeroCards badge={SLIDES[i].badge} badgeIcon={<Users size={14} color="var(--orange-600)" />} /></div>
      <div className="row" style={{ justifyContent: 'center', gap: 6, marginTop: 12 }}>
        {SLIDES.map((_, k) => <motion.button key={k} onClick={() => setI(k)} animate={{ width: i === k ? 18 : 6, background: i === k ? 'var(--orange-500)' : 'var(--border-strong)' }} style={{ height: 6, borderRadius: 6 }} aria-label={`Slide ${k + 1}`} />)}
      </div>
      <div className="pad center" style={{ minHeight: 120, marginTop: 20 }}>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
            <h1 className="display-xl" style={{ fontSize: 30 }}>{SLIDES[i].t}</h1>
            <p className="body-l mt8" style={{ fontSize: 15 }}>{SLIDES[i].b}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="grow" />
      <div className="pad"><div className="note success" style={{ justifyContent: 'center' }}><ShieldCheck size={15} /> You stay in control of who joins and what you share.</div></div>
      <Footer><Button onClick={() => nav.go('hostType')}>Create an event</Button></Footer>
    </div>
  )
}

// ───────────────────────── H02 Choose type ─────────────────────────
const TYPE_COVER: Record<string, string> = { food: 'food', arts: 'pottery', outdoors: 'outdoors', fitness: 'badminton', games: 'games', workshops: 'workshop', music: 'music', books: 'books', other: 'other' }
export function HostType() {
  const nav = useNav()
  const { s, updateDraft } = useStore()
  const [sel, setSel] = useState<CategoryKey | undefined>(s.draft.category)
  const [custom, setCustom] = useState(s.draft.categoryName ?? '')
  const ok = !!sel && (sel !== 'other' || custom.trim().length >= 3)
  return (
    <div className="screen">
      <div className="top-gap" />
      <StepHeader step={1} />
      <div className="scroll pad">
        <h1 className="display-l mt8">What would you like to host?</h1>
        <p className="body-m muted mt8">Pick one main category. You can add details next.</p>
        <Stagger className="mt16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} gap={0.04}>
          {CATEGORIES.filter(c => c.key !== 'other').map(c => {
            const on = sel === c.key
            return (
              <Item key={c.key}>
                <motion.button onClick={() => setSel(c.key)} whileTap={{ scale: 0.96 }} className="card" style={{ width: '100%', textAlign: 'left', overflow: 'hidden', border: `2px solid ${on ? 'var(--orange-500)' : 'transparent'}`, boxShadow: on ? '0 0 0 4px rgba(255,107,0,.12)' : undefined, transition: 'border-color .18s, box-shadow .18s' }}>
                  <Cover kind={TYPE_COVER[c.key]} style={{ height: 92 }}>
                    <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING} style={{ position: 'absolute', top: 8, right: 8, width: 26, height: 26, borderRadius: '50%', background: 'var(--orange-500)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,.2)' }}><Check size={15} strokeWidth={3} /></motion.span>}</AnimatePresence>
                  </Cover>
                  <div style={{ padding: '10px 12px 12px' }}><div className="strong" style={{ fontSize: 14 }}>{c.label}</div><div className="caption muted">{c.hint}</div></div>
                </motion.button>
              </Item>
            )
          })}
        </Stagger>
        <motion.button onClick={() => setSel('other')} whileTap={{ scale: 0.98 }} className="card row mt12" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          style={{ width: '100%', textAlign: 'left', gap: 12, padding: 10, border: `2px solid ${sel === 'other' ? 'var(--orange-500)' : 'transparent'}`, boxShadow: sel === 'other' ? '0 0 0 4px rgba(255,107,0,.12)' : undefined, transition: 'border-color .18s, box-shadow .18s' }}>
          <Cover kind="other" rounded={12} style={{ width: 56, height: 56, flexShrink: 0 }} />
          <div className="grow"><div className="strong" style={{ fontSize: 14 }}>Others</div><div className="caption muted">Something else? Name it yourself</div></div>
          <AnimatePresence>{sel === 'other' && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING} style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--orange-500)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Check size={15} strokeWidth={3} /></motion.span>}</AnimatePresence>
        </motion.button>
        <AnimatePresence initial={false}>
          {sel === 'other' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: EASE_OUT }} style={{ overflow: 'hidden' }}>
              <p className="field-label mt16">What kind of event is it?</p>
              <label className={`input ${custom ? 'focus' : ''}`}>
                <input autoFocus placeholder="e.g. Photography walk, Plant swap" value={custom} maxLength={30} onChange={e => setCustom(e.target.value)} aria-label="Event type" />
              </label>
              <p className="helper">Guests will see this as the event's category.</p>
            </motion.div>
          )}
        </AnimatePresence>
        <div style={{ height: 20 }} />
      </div>
      <Footer><Button className={ok ? '' : 'disabled'} onClick={() => { if (!ok || !sel) return; updateDraft({ category: sel, categoryName: sel === 'other' ? custom.trim() : undefined }); nav.go('hostDetails') }}>Continue</Button></Footer>
    </div>
  )
}

// ───────────────────────── H03 Details ─────────────────────────
export function HostDetails() {
  const nav = useNav()
  const { s, updateDraft } = useStore()
  const d = s.draft
  const [title, setTitle] = useState(d.title)
  const [desc, setDesc] = useState(d.description)
  const [todo, setTodo] = useState(d.whatToDo)
  const [cover, setCover] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const ok = title.trim().length >= 3
  return (
    <div className="screen">
      <div className="top-gap" />
      <StepHeader step={2} />
      <div className="scroll pad">
        <h1 className="display-l mt8">Tell people about it</h1>
        <div className="note brand mt12">Describe the event as if you’re inviting a neighbour.</div>
        <div className="mt16" style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', height: 170 }}>
          <AnimatePresence mode="wait">
            {cover ? <motion.img key={cover} src={cover} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <motion.div key="c" style={{ height: '100%' }}><Cover kind={TYPE_COVER[d.category ?? 'games']} style={{ height: '100%' }} /></motion.div>}
          </AnimatePresence>
          <input ref={file} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) setCover(URL.createObjectURL(f)) }} />
          <Button variant="secondary" size="tiny" icon={<Camera size={15} />} style={{ position: 'absolute', right: 10, bottom: 10, border: 0 }} onClick={() => file.current?.click()}>Change cover</Button>
        </div>
        <p className="field-label mt20">Event title</p>
        <label className="input"><input value={title} maxLength={50} onChange={e => setTitle(e.target.value)} placeholder="e.g. Board Games & Chai" /></label>
        <div className="counter">{title.length} / 50</div>
        <p className="field-label mt8">Short description</p>
        <label className="input area"><textarea rows={2} value={desc} maxLength={160} onChange={e => setDesc(e.target.value)} placeholder="What’s the vibe?" /></label>
        <div className="counter">{desc.length} / 160</div>
        <p className="field-label mt8">What will people do?</p>
        <label className="input area"><textarea rows={3} value={todo} maxLength={300} onChange={e => setTodo(e.target.value)} placeholder="A rough plan helps first-timers relax" /></label>
        <div style={{ height: 24 }} />
      </div>
      <Footer><Button className={ok ? '' : 'disabled'} onClick={() => { if (!ok) return; updateDraft({ title: title.trim(), description: desc, whatToDo: todo }); nav.go('hostDate') }}>Continue</Button></Footer>
    </div>
  )
}

// ───────────────────────── H04 Date & time ─────────────────────────
const TIMES = Array.from({ length: 30 }, (_, i) => { const m = 7 * 60 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` })
export function HostDate() {
  const nav = useNav()
  const { s, updateDraft } = useStore()
  const d = s.draft
  const [date, setDate] = useState(d.date)
  const [start, setStart] = useState(d.start)
  const [end, setEnd] = useState(d.end)
  const [repeat, setRepeat] = useState(d.repeat)
  const [month, setMonth] = useState(() => { const x = parseDate(d.date); return { y: x.getFullYear(), m: x.getMonth() } })
  const [dir, setDir] = useState(1)
  const [picker, setPicker] = useState<null | 'start' | 'end'>(null)
  const first = new Date(month.y, month.m, 1)
  const days = new Date(month.y, month.m + 1, 0).getDate()
  const offset = first.getDay()
  const today = parseDate(TODAY)
  const iso = (n: number) => `${month.y}-${String(month.m + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`
  const shift = (k: number) => { setDir(k); setMonth(({ y, m }) => { const n = m + k; return { y: y + Math.floor(n / 12), m: ((n % 12) + 12) % 12 } }) }
  const validTime = end > start
  return (
    <div className="screen">
      <div className="top-gap" />
      <StepHeader step={3} />
      <div className="scroll pad">
        <h1 className="display-l mt8">When is it happening?</h1>
        <div className="card p mt16" style={{ overflow: 'hidden' }}>
          <div className="row between">
            <IconButton label="Previous month" onClick={() => shift(-1)}><ArrowLeft size={18} /></IconButton>
            <AnimatePresence mode="wait" initial={false}><motion.span key={month.m} className="title-card" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>{monthName(month.m)} {month.y}</motion.span></AnimatePresence>
            <IconButton label="Next month" onClick={() => shift(1)}><ArrowRight size={18} /></IconButton>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginTop: 14, textAlign: 'center' }} className="caption faint">{'SMTWTFS'.split('').map((c, i) => <span key={i}>{c}</span>)}</div>
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div key={`${month.y}-${month.m}`} custom={dir} initial={{ x: dir * 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -dir * 60, opacity: 0 }} transition={{ duration: 0.25, ease: EASE_OUT }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', rowGap: 6, marginTop: 8 }}>
              {Array.from({ length: offset }, (_, i) => <span key={`o${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const n = i + 1; const v = iso(n); const past = new Date(month.y, month.m, n) < today; const on = v === date; const isToday = v === TODAY
                return (
                  <motion.button key={n} disabled={past} onClick={() => setDate(v)} whileTap={{ scale: 0.85 }}
                    style={{ height: 40, width: 40, margin: '0 auto', borderRadius: '50%', position: 'relative', fontWeight: on ? 700 : 500, fontSize: 15, color: past ? 'var(--text-muted)' : on ? '#fff' : 'var(--text-primary)', border: isToday && !on ? '1.5px solid var(--border-strong)' : 0 }}>
                    {on && <motion.span layoutId="cal-sel" style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'linear-gradient(180deg, var(--grad-top), var(--grad-bottom))', boxShadow: 'var(--glow)' }} transition={SPRING} />}
                    <span style={{ position: 'relative' }}>{n}</span>
                  </motion.button>
                )
              })}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="row mt12" style={{ gap: 12 }}>
          {(['start', 'end'] as const).map(k => (
            <Pressable key={k} className="card grow" style={{ padding: 14, borderColor: picker === k ? 'var(--orange-500)' : undefined }} onClick={() => setPicker(k)}>
              <div className="caption muted">{k === 'start' ? 'Starts' : 'Ends'}</div>
              <div className="row mt4" style={{ gap: 8 }}><Clock size={18} color="var(--orange-600)" /><span className="title-section" style={{ fontSize: 18 }}>{fmtTime(k === 'start' ? start : end)}</span></div>
            </Pressable>
          ))}
        </div>
        {!validTime && <p className="helper error">End time should be after the start time</p>}
        <div className="card p row mt12">
          <div className="grow"><div className="strong" style={{ fontSize: 14 }}>Repeat weekly</div><div className="caption muted">Great for regular game nights</div></div>
          <Toggle on={repeat} onChange={setRepeat} label="Repeat weekly" />
        </div>
        <motion.div layout className="row mt12" style={{ background: 'linear-gradient(90deg,#ffe7d4,#fff4eb)', borderRadius: 14, padding: '12px 14px', gap: 10 }}>
          <Calendar size={17} color="var(--orange-600)" />
          <AnimatePresence mode="wait"><motion.span key={date + start + end + repeat} className="body-m strong" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{fmtDateLong(date)} · {fmtTimeShort(start)} – {fmtTimeShort(end)}{repeat ? ' · weekly' : ''}</motion.span></AnimatePresence>
        </motion.div>
        <div style={{ height: 24 }} />
      </div>
      <Footer><Button className={validTime ? '' : 'disabled'} onClick={() => { if (!validTime) return; updateDraft({ date, start, end, repeat }); nav.go('hostLocation') }}>Continue</Button></Footer>
      <Sheet open={!!picker} onClose={() => setPicker(null)}>
        <h3>{picker === 'start' ? 'Starts at' : 'Ends at'}</h3>
        <div className="sheet-scroll" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, maxHeight: 320, paddingBottom: 8 }}>
          {TIMES.map(t => {
            const on = (picker === 'start' ? start : end) === t
            return <Chip key={t} on={on} onClick={() => { if (picker === 'start') { setStart(t); if (end <= t) setEnd(TIMES[Math.min(TIMES.length - 1, TIMES.indexOf(t) + 4)]) } else setEnd(t); window.setTimeout(() => setPicker(null), 180) }}>{fmtTime(t)}</Chip>
          })}
        </div>
      </Sheet>
    </div>
  )
}

// ───────────────────────── H05 Location & privacy ─────────────────────────
export function HostLocation() {
  const nav = useNav()
  const { s, updateDraft } = useStore()
  const [v, setV] = useState(s.draft.venueType)
  const [where, setWhere] = useState(s.draft.society)
  const opts = [
    { k: 'public', icon: Trees, t: 'Public place', s: 'Park, riverside, community hall' },
    { k: 'cafe', icon: Coffee, t: 'Café or venue', s: 'A café, studio or partner venue' },
    { k: 'home', icon: HomeIcon, t: 'Residential / community space', s: 'Your home, terrace or society clubhouse' },
    { k: 'online', icon: Globe, t: 'Online', s: 'Share a video link with guests' },
  ] as const
  return (
    <div className="screen">
      <div className="top-gap" />
      <StepHeader step={4} />
      <div className="scroll pad">
        <h1 className="display-l mt8">Where will you meet?</h1>
        <div className="col gap12 mt16">
          {opts.map(o => (
            <motion.button key={o.k} className={`option ${v === o.k ? 'on' : ''}`} onClick={() => setV(o.k)} whileTap={{ scale: 0.98 }}>
              <o.icon size={20} color={v === o.k ? 'var(--orange-600)' : undefined} />
              <div className="grow"><div className="t">{o.t}</div><div className="s">{o.s}</div></div>
              <Radio on={v === o.k} />
            </motion.button>
          ))}
        </div>
        <AnimatePresence>
          {v === 'home' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE_IN_OUT }} style={{ overflow: 'hidden' }}>
              <div className="card p mt16">
                <div className="caption muted">Your society</div>
                <div className="row mt4" style={{ gap: 8 }}><Building2 size={18} /><span className="title-card">Lakshmi Heights, Tower B</span></div>
                <div className="caption green strong row mt4" style={{ gap: 4 }}><ShieldCheck size={13} /> NoBroker verified</div>
                <p className="body-m muted mt12" style={{ fontSize: 13 }}>Hosting at home needs a quick OK from your society. We’ll request it for you through NoBrokerHood.</p>
                <div className="note warn mt12"><Clock size={15} /> Approval requested · committees usually reply within a day</div>
                <p className="field-label mt16">Where in the society?</p>
                <div className="row" style={{ gap: 10 }}>
                  {([['home', HomeIcon, 'My home'], ['clubhouse', Building2, 'Clubhouse']] as const).map(([k, I, t]) => (
                    <motion.button key={k} className={`option ${where === k ? 'on' : ''}`} style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8 }} onClick={() => setWhere(k)} whileTap={{ scale: 0.97 }}>
                      <div className="row between" style={{ width: '100%' }}><I size={20} /><Radio on={where === k} /></div><span className="t">{t}</span>
                    </motion.button>
                  ))}
                </div>
                <div className="caption muted mt12 row" style={{ gap: 6 }}><Lock size={13} /> Guests see “{s.user.area}” until they’re confirmed</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div style={{ height: 24 }} />
      </div>
      <Footer><Button onClick={() => { updateDraft({ venueType: v, society: where, joinMode: v === 'home' ? 'approval' : s.draft.joinMode }); nav.go('hostCapacity') }}>Continue</Button></Footer>
    </div>
  )
}

// ───────────────────────── H06 Capacity & joining ─────────────────────────
export function HostCapacity() {
  const nav = useNav()
  const { s, updateDraft } = useStore()
  const d = s.draft
  const [cap, setCap] = useState(d.capacity)
  const [min, setMin] = useState(d.minGuests)
  const [mode, setMode] = useState(d.joinMode)
  const [vis, setVis] = useState(d.visibility)
  const [aud, setAud] = useState(d.audience)
  return (
    <div className="screen">
      <div className="top-gap" />
      <StepHeader step={5} />
      <div className="scroll pad">
        <h1 className="display-l mt8">Who can join?</h1>
        <div className="card p mt16 col gap16">
          <div className="row between"><span className="strong" style={{ fontSize: 15 }}>Maximum guests</span><Stepper value={cap} onChange={v => { setCap(v); if (min > v) setMin(v) }} min={2} max={50} /></div>
          <div className="divider" />
          <div className="row between"><div><div className="strong" style={{ fontSize: 15 }}>Minimum to go ahead</div><div className="caption muted">Optional · cancel free if fewer join</div></div><Stepper value={min} onChange={setMin} min={1} max={cap} /></div>
        </div>
        <p className="field-label mt20">How do people join?</p>
        <div className="col gap12">
          {([['open', Zap, 'Open joining', 'Anyone can grab a spot instantly'], ['approval', UserPlus, 'Host approval', 'You review each request before they’re in']] as const).map(([k, I, t, sub]) => (
            <motion.button key={k} className={`option ${mode === k ? 'on' : ''}`} onClick={() => setMode(k)} whileTap={{ scale: 0.98 }}>
              <I size={20} color={mode === k ? 'var(--orange-600)' : undefined} />
              <div className="grow"><div className="t">{t} {k === 'approval' && <span className="caption green strong" style={{ marginLeft: 6 }}>Recommended</span>}</div><div className="s">{sub}</div></div>
              <Radio on={mode === k} />
            </motion.button>
          ))}
        </div>
        <p className="field-label mt20">Who can see and join?</p>
        <div className="chips"><Chip on={vis === 'everyone'} onClick={() => setVis('everyone')}>Everyone nearby</Chip><Chip on={vis === 'interests'} onClick={() => setVis('interests')}>People with matching interests</Chip></div>
        <p className="field-label mt20">Audience</p>
        <Segmented id="aud" value={aud} onChange={setAud} options={[{ value: 'everyone', label: <><Users size={15} /> Everyone</> }, { value: 'women', label: <><ShieldCheck size={15} /> Women only</> }, { value: 'men', label: <><Users size={15} /> Men only</> }]} />
        <AnimatePresence mode="wait">
          {aud !== 'everyone' && (
            <motion.div key={aud} className="note info mt12" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><ShieldCheck size={15} /> {aud === 'women' ? 'Women only' : 'Men only'}: open to anyone who identifies as a {aud === 'women' ? 'woman' : 'man'}. Confirmed privately at check-in.</motion.div>
          )}
        </AnimatePresence>
        <div style={{ height: 24 }} />
      </div>
      <Footer><Button onClick={() => { updateDraft({ capacity: cap, minGuests: min, joinMode: mode, visibility: vis, audience: aud }); nav.go('hostPrice') }}>Continue</Button></Footer>
    </div>
  )
}

// ───────────────────────── H07 / H07b Price ─────────────────────────
export function HostPrice() {
  const nav = useNav()
  const { s, updateDraft } = useStore()
  const d = s.draft
  const [paid, setPaid] = useState(d.paid)
  const [price, setPrice] = useState(String(d.price))
  const [inc, setInc] = useState(d.included)
  const [extra, setExtra] = useState(d.extra)
  const [cancel, setCancel] = useState(d.cancellation)
  const p = Number(price) || 0
  const fee = Math.round(p * PLATFORM_FEE)
  return (
    <div className="screen">
      <div className="top-gap" />
      <StepHeader step={6} />
      <div className="scroll pad">
        <h1 className="display-l mt8">Set a price</h1>
        <p className="body-m muted mt8">Free gatherings are just as easy to publish.</p>
        <div className="mt16"><Segmented id="price" value={paid ? 'paid' : 'free'} onChange={v => setPaid(v === 'paid')} options={[{ value: 'free', label: 'Free' }, { value: 'paid', label: 'Paid' }]} /></div>
        <AnimatePresence mode="wait" initial={false}>
          {!paid ? (
            <motion.div key="free" className="note success mt16" style={{ fontSize: 14, fontWeight: 600, padding: 14 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}><Check size={16} /> No charge to join</motion.div>
          ) : (
            <motion.div key="paid" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <p className="field-label mt16">Price per guest</p>
              <label className="input focus"><IndianRupee size={18} /><input inputMode="numeric" value={price} onChange={e => setPrice(e.target.value.replace(/\D/g, '').slice(0, 5))} style={{ fontWeight: 700, fontSize: 18 }} /><span className="caption muted">per guest</span></label>
              <div className="card p mt12">
                <div className="row between body-m muted"><span>Guest pays</span><span className="strong" style={{ color: 'var(--text-primary)' }}>₹{p}</span></div>
                <div className="row between body-m muted mt8"><span>Platform fee (5%)</span><span>– ₹{fee}</span></div>
                <div className="divider mt12" />
                <div className="row between mt12"><span className="strong">You earn per guest</span><span className="title-section orange"><CountUp to={p - fee} duration={0.35} /></span></div>
                <p className="caption muted mt8">Paid to your UPI 24 hours after the event · Full refunds if you cancel</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="field-label mt20">What’s included</p>
        <label className="input"><input value={inc} onChange={e => setInc(e.target.value)} placeholder="Chai, snacks…" /></label>
        <p className="field-label mt16">Anything guests pay for separately?</p>
        <label className="input"><input value={extra} onChange={e => setExtra(e.target.value)} placeholder="Nothing" /></label>
        <p className="field-label mt20">Free cancellation for guests</p>
        <div className="col gap12">
          {([['3h', 'Until 3 h', 'Best for casual, free meetups'], ['1d', 'Until 1 day', 'Best when you buy supplies or charge a fee']] as const).map(([k, t, sub]) => (
            <motion.button key={k} className={`option ${cancel === k ? 'on' : ''}`} onClick={() => setCancel(k)} whileTap={{ scale: 0.98 }}>
              <div className="grow"><div className="t">{t}</div><div className="s">{sub}</div></div><Radio on={cancel === k} />
            </motion.button>
          ))}
        </div>
        <div style={{ height: 24 }} />
      </div>
      <Footer><Button className={paid && p < 10 ? 'disabled' : ''} onClick={() => { if (paid && p < 10) return; updateDraft({ paid, price: p, included: inc, extra, cancellation: cancel }); nav.go('hostPreview') }}>Preview listing</Button></Footer>
    </div>
  )
}

// ───────────────────────── H08 Preview / H08b Edit ─────────────────────────
function Section({ label, children, onEdit, edited }: { label: string; children: React.ReactNode; onEdit: () => void; edited?: boolean }) {
  return (
    <div style={{ padding: '14px 0', borderTop: '1px solid var(--border)' }}>
      <div className="row between"><span className="caption faint strong">{label}</span><button className="text-btn" style={{ fontSize: 13 }} onClick={onEdit}><Pencil size={13} /> Edit</button></div>
      <div className={`mt4 ${edited ? 'orange' : ''}`}>{children}</div>
    </div>
  )
}

export function HostPreview() {
  const nav = useNav()
  const { s, publish } = useStore()
  const d = s.draft
  const [busy, setBusy] = useState(false)
  const go = () => {
    setBusy(true)
    window.setTimeout(() => { const id = publish(); nav.replace('published', { id }, 'rise') }, 1500)
  }
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title="Preview" sub="This is how guests will see it" />
      <div className="scroll pad">
        <motion.div className="card" style={{ overflow: 'hidden' }} initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
          <Cover kind={TYPE_COVER[d.category ?? 'games']} style={{ height: 170 }} />
          <div style={{ padding: '0 16px 4px' }}>
            <div style={{ padding: '14px 0' }}>
              <div className="row between"><span className="caption faint strong">Basics</span><button className="text-btn" style={{ fontSize: 13 }} onClick={() => nav.backTo('hostDetails')}><Pencil size={13} /> Edit</button></div>
              <h2 className="title-section mt4" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{d.title}</h2>
              <div className="caption strong mt4">{d.category === 'other' ? (d.categoryName || 'Others') : CATEGORIES.find(c => c.key === d.category)?.label} · Beginner friendly</div>
              <p className="body-m mt4">{d.description}</p>
            </div>
            <Section label="When" onEdit={() => nav.backTo('hostDate')}><span className="body-m">{fmtDateLong(d.date)} · {fmtTime(d.start)} – {fmtTime(d.end)}{d.repeat ? ' · weekly' : ''}</span></Section>
            <Section label="Where" onEdit={() => nav.backTo('hostLocation')}><span className="body-m">{s.user.area}, {s.user.city} (shown publicly)</span><div className="caption muted">{d.venueType === 'home' ? 'Exact address shared with confirmed guests' : 'Venue shown to everyone'}</div></Section>
            <Section label="Guests" onEdit={() => nav.backTo('hostCapacity')}><span className="body-m">Up to {d.capacity} guests · min {d.minGuests}</span><div className="caption muted">{d.joinMode === 'approval' ? 'Host approval' : 'Open joining'} · Audience: {d.audience === 'everyone' ? 'Everyone' : d.audience === 'women' ? 'Women only' : 'Men only'}</div></Section>
            <Section label="Price" onEdit={() => nav.backTo('hostPrice')}><span className="body-m">{d.paid ? `₹${d.price} per guest` : 'Free'} · {d.included}</span><div className="caption muted">Free cancellation until {d.cancellation === '3h' ? '3 hours' : '1 day'} before</div></Section>
          </div>
        </motion.div>
        <div style={{ height: 20 }} />
      </div>
      <Footer elevated>
        <Button variant="secondary" onClick={() => { nav.toast('Saved as draft', { icon: 'check' }); nav.reset('home', {}, 'pop') }}>Save as draft</Button>
        <Button loading={busy} loadingText="Publishing…" onClick={go}>Publish event</Button>
      </Footer>
    </div>
  )
}

export function EditEvent({ id }: { id: string }) {
  const nav = useNav()
  const { event, editEvent } = useStore()
  const e = event(id)
  const [start, setStart] = useState(e?.start ?? '17:00')
  const [title, setTitle] = useState(e?.title ?? '')
  const [cap, setCap] = useState(e?.capacity ?? 12)
  const [sheet, setSheet] = useState<null | 'time' | 'title' | 'cap'>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  useTimeout(() => { if (saved) nav.back('smart') }, saved ? 2500 : 999999, [saved])
  if (!e) return <Missing />
  const dur = (Number(e.end.slice(0, 2)) * 60 + Number(e.end.slice(3))) - (Number(e.start.slice(0, 2)) * 60 + Number(e.start.slice(3)))
  const endOf = (t: string) => { const m = Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) + dur; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
  const changed = start !== e.start || title !== e.title || cap !== e.capacity
  const save = () => {
    setBusy(true)
    window.setTimeout(() => { editEvent(id, { start, end: endOf(start), title, capacity: cap }); setBusy(false); setSaved(true) }, 900)
  }
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title="Edit event" sub={`Live · ${e.going.length} guests confirmed`} />
      <div className="scroll pad">
        <div className="card" style={{ overflow: 'hidden' }}>
          <Cover kind={e.cover} style={{ height: 150 }} />
          <div style={{ padding: '0 16px 4px' }}>
            <div style={{ padding: '14px 0' }}>
              <div className="row between"><span className="caption faint strong">Basics</span><button className="text-btn" style={{ fontSize: 13 }} onClick={() => setSheet('title')}><Pencil size={13} /> Edit</button></div>
              <h2 className={`title-section mt4 ${title !== e.title ? 'orange' : ''}`} style={{ fontWeight: 700 }}>{title}</h2>
              <p className="body-m mt4">{e.description}</p>
            </div>
            <Section label="When" onEdit={() => setSheet('time')} edited={start !== e.start}>
              <span className="body-m strong">{fmtDateLong(e.date)} · {fmtTime(start)} – {fmtTime(endOf(start))}</span>
              {start !== e.start && <motion.div className="caption muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Edited · was {fmtTimeShort(e.start)} – {fmtTimeShort(e.end)}</motion.div>}
            </Section>
            <Section label="Where" onEdit={() => nav.toast('Changing the venue needs re-verification', { icon: 'info' })}><span className="body-m">{e.area}, {e.city} (shown publicly)</span><div className="caption muted">Exact address shared with confirmed guests</div></Section>
            <Section label="Guests" onEdit={() => setSheet('cap')} edited={cap !== e.capacity}><span className="body-m">Up to {cap} guests · min {e.minGuests}</span></Section>
          </div>
        </div>
        <div style={{ height: 20 }} />
      </div>
      <Footer elevated>
        <Button className={changed ? '' : 'disabled'} loading={busy} loadingText="Saving…" onClick={() => changed && save()}>Save &amp; notify guests</Button>
        <Button variant="secondary" onClick={() => nav.back()}>Discard changes</Button>
      </Footer>
      <AnimatePresence>
        {saved && (
          <motion.div className="toast" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }} style={{ bottom: 'calc(150px + var(--safe-bottom))' }}>
            <Check size={18} color="var(--success)" /> <span className="grow">Changes saved · {e.going.length} guests notified</span>
          </motion.div>
        )}
      </AnimatePresence>
      <Sheet open={sheet === 'time'} onClose={() => setSheet(null)}>
        <h3>New start time</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {TIMES.slice(14, 26).map(t => <Chip key={t} on={start === t} onClick={() => { setStart(t); window.setTimeout(() => setSheet(null), 180) }}>{fmtTime(t)}</Chip>)}
        </div>
      </Sheet>
      <Sheet open={sheet === 'title'} onClose={() => setSheet(null)}>
        <h3>Event title</h3>
        <label className="input focus"><input value={title} maxLength={50} onChange={ev => setTitle(ev.target.value)} autoFocus /></label>
        <Button className="mt16" onClick={() => setSheet(null)}>Done</Button>
      </Sheet>
      <Sheet open={sheet === 'cap'} onClose={() => setSheet(null)}>
        <h3>Maximum guests</h3>
        <div className="row" style={{ justifyContent: 'center', padding: '8px 0 20px' }}><Stepper value={cap} onChange={setCap} min={Math.max(2, e.going.length)} max={50} /></div>
        <Button onClick={() => setSheet(null)}>Done</Button>
      </Sheet>
    </div>
  )
}

// ───────────────────────── H09 Published ─────────────────────────
export function Published({ id }: { id: string }) {
  const nav = useNav()
  const { event, seedHostActivity } = useStore()
  const e = event(id)
  const [ready, setReady] = useState(false)
  useTimeout(() => setReady(true), 50)
  if (!e) return <Missing />
  const share = async () => { try { if (navigator.share) await navigator.share({ title: e.title, text: `Join me for ${e.title} on Around`, url: location.href }); else { await navigator.clipboard?.writeText(location.href); nav.toast('Invite link copied', { icon: 'check' }) } } catch { /* ignore */ } }
  return (
    <div className="screen">
      {ready && <Confetti count={34} />}
      <div className="top-gap" />
      <div className="scroll pad center" style={{ paddingTop: 12 }}>
        <div style={{ height: 120 }}>{ready && <HeroCheck />}</div>
        <Stagger delay={0.4}>
          <Item><h1 className="display-l mt8">Your event is live</h1></Item>
          <Item><p className="body-m muted mt8">Neighbours near {e.area} can now find and join it.</p></Item>
          <Item className="mt20">
            <motion.div className="card" style={{ overflow: 'hidden', textAlign: 'left' }} initial={{ rotate: -2, y: 20 }} animate={{ rotate: 0, y: 0 }} transition={{ delay: 0.6, ...SPRING }}>
              <Cover kind={e.cover} style={{ height: 130 }}><span className="icon-btn glass" style={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34 }}><Bookmark size={16} /></span></Cover>
              <div style={{ padding: 14 }}>
                <div className="title-card">{e.title}</div>
                <div className="caption muted row mt8" style={{ gap: 6 }}><Calendar size={13} /> {fmtDateShort(e.date)} · {fmtTime(e.start)}</div>
                <div className="caption muted row mt4" style={{ gap: 6 }}><MapPin size={13} /> {e.area} · 2.5 km away</div>
                <div className="caption muted row mt8" style={{ gap: 6 }}><AvatarStack ids={['a', 'b', 'c']} size={18} /> Just published · 0 going</div>
                <div className="row between mt8"><span className="caption muted row" style={{ gap: 6 }}><MyAvatar size={22} /> Hosted by you</span><span className="title-card orange">{priceLabel(e.price)}</span></div>
              </div>
            </motion.div>
          </Item>
          <Item className="mt16"><button className="text-btn" onClick={share}><Share2 size={15} /> Share</button></Item>
        </Stagger>
      </div>
      <Footer elevated>
        <div className="caption muted row" style={{ justifyContent: 'center', gap: 6 }}><Info size={13} /> Manage guests and edit details any time</div>
        <Button onClick={() => { seedHostActivity(id); nav.reset('dashboard', { id, fresh: true }, 'push') }}>Go to host dashboard</Button>
      </Footer>
    </div>
  )
}

// ───────────────────────── H10 Dashboard (+ H10b, H10c, H10d) ─────────────────────────
export function Dashboard({ id, fresh }: { id: string; fresh?: boolean }) {
  const nav = useNav()
  const { s, event, cancelEvent, incomingRequest, seedHostActivity, fillEvent } = useStore()
  const e = event(id)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [reason, setReason] = useState('Feeling unwell')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (e && !e.going.length) seedHostActivity(id) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // H10c — a new join request lands while you're on the dashboard.
  useEffect(() => {
    if (!fresh) return
    const t = window.setTimeout(() => {
      incomingRequest(id)
      nav.notify({ title: 'New join request', body: `Rahul wants to join ${e?.title}. Tap to review.`, onTap: () => nav.go('requests', { id }) })
    }, 3200)
    return () => window.clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!e) return <Missing />
  if (e.status === 'cancelled') return <Cancelled id={id} />
  const pending = s.requests.filter(r => r.eventId === id && r.status === 'pending')
  const filled = e.going.length
  const full = filled >= e.capacity
  const guests = e.going.slice(0, 3)
  const doCancel = () => { setBusy(true); window.setTimeout(() => { cancelEvent(id); setCancelOpen(false); setBusy(false); nav.replace('cancelled', { id }, 'rise') }, 1500) }

  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title="Manage event" left={<BackButton onClick={() => nav.reset('home', {}, 'pop')} />} right={<IconButton label="More" onClick={() => setMenu(true)}><MoreHorizontal size={20} /></IconButton>} />
      <div className="scroll pad">
        <Stagger className="col gap16" delay={0.05}>
          <Item className="card row" style={{ padding: 12, gap: 14 }}>
            <Cover kind={e.cover} rounded={14} style={{ width: 76, height: 76, flexShrink: 0 }} />
            <div className="grow">
              <div className="caption orange strong row" style={{ gap: 6 }}><motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--orange-500)' }} /> Live</div>
              <div className="title-card" style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>{e.title}</div>
              <div className="caption muted">{fmtDateShort(e.date)} · {fmtTimeShort(e.start)} – {fmtTimeShort(e.end)}</div>
              <div className="caption green row mt4" style={{ gap: 4 }}><ShieldCheck size={13} /> Society approved · Gate passes sent</div>
            </div>
          </Item>
          <Item>
            <div className="row between mb8"><span className="strong" style={{ fontSize: 14 }}>{filled} of {e.capacity} spots filled</span><span className={`caption strong ${full ? 'muted' : 'green'}`}>{full ? 'Event full' : filled >= e.minGuests ? `Minimum of ${e.minGuests} reached` : `${e.minGuests - filled} more to go ahead`}</span></div>
            <Meter value={filled / e.capacity} />
          </Item>
          <Item>
            <AnimatePresence mode="wait">
              {full ? (
                <motion.div key="wl" className="row" style={{ background: 'var(--text-primary)', color: '#fff', borderRadius: 20, padding: 16 }} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
                  <div className="grow"><div className="title-section" style={{ color: '#fff', fontSize: 17 }}>{e.waitlist.length} people on the waitlist</div><div className="caption" style={{ opacity: 0.7 }}>#1 gets the next open spot</div></div>
                  <Button size="small" onClick={() => nav.go('waitlist', { id })}>View</Button>
                </motion.div>
              ) : pending.length ? (
                <motion.div key="rq" className="row" style={{ background: 'var(--text-primary)', color: '#fff', borderRadius: 20, padding: 16 }} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
                  <div className="grow">
                    <div className="title-section" style={{ color: '#fff', fontSize: 17 }}><motion.span key={pending.length} initial={{ scale: 1.5, color: '#ff9a3c' }} animate={{ scale: 1, color: '#fff' }} style={{ display: 'inline-block' }}>{pending.length}</motion.span> {pending.length === 1 ? 'person wants' : 'people want'} to join</div>
                    <div className="caption" style={{ opacity: 0.7 }}>Oldest request: {pending[pending.length - 1].ago}</div>
                  </div>
                  <Button size="small" onClick={() => nav.go('requests', { id })}>Review</Button>
                </motion.div>
              ) : (
                <motion.div key="none" className="note success" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: 14, fontSize: 13 }}><Check size={15} /> You’re all caught up on requests</motion.div>
              )}
            </AnimatePresence>
          </Item>
          <Item>
            <Pressable className="card row" style={{ padding: 14 }} onClick={() => nav.go('hostChat', { id })}>
              <MessageSquare size={18} color="var(--orange-600)" /><span className="grow strong" style={{ fontSize: 14 }}>Say hi to your {filled} guests</span><ChevronRight size={18} className="muted" />
            </Pressable>
          </Item>
          <Item>
            <Pressable className="row" style={{ background: 'linear-gradient(120deg,#17171a,#2a2a30)', color: '#fff', borderRadius: 20, padding: 16 }} onClick={() => nav.go('eventDay', { id })}>
              <span className="avatar" style={{ background: 'linear-gradient(180deg,var(--grad-top),var(--grad-bottom))', color: '#fff' }}><ScanFace size={20} /></span>
              <div className="grow"><div className="strong">Event day check-in</div><div className="caption" style={{ opacity: 0.7 }}>Verify yourself, then check guests in at the door</div></div>
              <ChevronRight size={18} />
            </Pressable>
          </Item>
          <Item className="row between mt8"><h2 className="title-section">Confirmed guests</h2><button className="text-btn" onClick={() => nav.go('requests', { id, tab: 'approved' })}>See all {filled}</button></Item>
          <Item className="card">
            {guests.map((p, i) => (
              <div key={p} className="list-row">
                <Avatar id={p} /><div className="grow"><div className="strong" style={{ fontSize: 14 }}>{PEOPLE[p]?.name}</div><div className="caption muted">Joined {['2 days ago', 'yesterday', '3 hours ago'][i]}</div></div>
                <span className="caption green strong row" style={{ gap: 4 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)' }} /> Confirmed</span>
              </div>
            ))}
          </Item>
        </Stagger>
        <div style={{ height: 16 }} />
      </div>
      <div className="row" style={{ gap: 10, padding: '12px 20px calc(16px + var(--safe-bottom))' }}>
        {[
          { t: 'Edit', I: Pencil, a: () => nav.go('editEvent', { id }) },
          { t: 'Share', I: Share2, a: async () => { try { if (navigator.share) await navigator.share({ title: e.title, url: location.href }); else { await navigator.clipboard?.writeText(location.href); nav.toast('Invite link copied', { icon: 'check' }) } } catch { /* ignore */ } } },
          { t: 'Message', I: MessageSquare, a: () => nav.go('hostChat', { id }) },
          { t: 'Cancel', I: X, a: () => setCancelOpen(true), danger: true },
        ].map(b => (
          <motion.button key={b.t} className="card col" style={{ flex: 1, alignItems: 'center', gap: 6, padding: '12px 0', boxShadow: 'none', background: b.danger ? 'var(--danger-bg)' : '#fff', borderColor: b.danger ? 'transparent' : undefined, color: b.danger ? 'var(--danger)' : undefined }} whileTap={{ scale: 0.93 }} onClick={b.a}>
            <b.I size={18} /><span className="caption strong">{b.t}</span>
          </motion.button>
        ))}
      </div>

      {/* H10b — Cancel event */}
      <Sheet open={cancelOpen} onClose={() => setCancelOpen(false)}>
        <SheetIcon tone="danger"><AlertTriangle size={24} /></SheetIcon>
        <h3>Cancel {e.title}?</h3>
        <p className="sheet-body">All {filled} confirmed guests and {pending.length} pending requests will be notified right away.</p>
        <p className="field-label">Reason (shared with guests)</p>
        <div className="chips mb24">{['Feeling unwell', 'Venue not available', 'Not enough people', 'Other'].map(r => <Chip key={r} on={reason === r} onClick={() => setReason(r)}>{r}</Chip>)}</div>
        <Button variant="danger" loading={busy} loadingText="Cancelling…" onClick={doCancel}>Cancel event</Button>
        <Button variant="secondary" className="mt12" onClick={() => setCancelOpen(false)}>Keep it live</Button>
      </Sheet>
      <Sheet open={menu} onClose={() => setMenu(false)}>
        <div className="col">
          {[
            { I: ScanFace, t: 'Event day check-in', a: () => nav.go('eventDay', { id }) },
            { I: LayoutList, t: 'Waitlist', a: () => nav.go('waitlist', { id }) },
            { I: Users, t: 'Simulate a full event', a: () => { fillEvent(id); nav.toast('Your event is full · new people join the waitlist', { icon: 'info' }) } },
            { I: StickyNote, t: 'Host notifications', a: () => nav.go('notifications', { audience: 'host' }) },
            { I: Ban, t: 'Cancel event', a: () => window.setTimeout(() => setCancelOpen(true), 320), red: true },
          ].map(r => (
            <Pressable key={r.t} className="list-row" style={{ padding: '14px 4px' }} onClick={() => { setMenu(false); r.a() }}>
              <r.I size={19} color={r.red ? 'var(--danger)' : undefined} /><span className={`grow strong ${r.red ? 'red' : ''}`} style={{ fontSize: 15 }}>{r.t}</span><ChevronRight size={18} className="faint" />
            </Pressable>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

// ───────────────────────── H10e Waitlist ─────────────────────────
export function Waitlist({ id }: { id: string }) {
  const nav = useNav()
  const { event, offerSpot, increaseCapacity } = useStore()
  const e = event(id)
  const [offered, setOffered] = useState<string[]>([])
  if (!e) return <Missing />
  const list = e.waitlist.length ? e.waitlist : ['rahul', 'nikita', 'arnab', 'tanvi']
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title="Waitlist" sub={`${e.title} · ${fmtDateShort(e.date).replace(',', '')}`} />
      <div className="scroll pad">
        <p className="body-m muted mt8">When a guest withdraws, the spot is offered to #1 and held for 2 hours, then moves down the list.</p>
        <motion.div layout className="card mt16">
          <AnimatePresence initial={false}>
            {list.map((p, i) => (
              <motion.div key={p} layout className="list-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 40 }}>
                <Avatar id={p} /><div className="grow"><div className="strong" style={{ fontSize: 14 }}>{PEOPLE[p]?.name}</div><div className="caption muted">#{i + 1} · {PEOPLE[p]?.bio}</div></div>
                {offered.includes(p) ? <span className="caption strong green row" style={{ gap: 4 }}><Clock size={13} /> Held 2h</span>
                  : <button className="text-btn" onClick={() => { setOffered(o => [...o, p]); offerSpot(id, p); nav.toast(`Spot offered to ${PEOPLE[p]?.name} · held for 2 hours`, { icon: 'check' }) }}>Offer spot</button>}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <Footer>
        <div className="caption muted center">Limit is {e.capacity}. Extra spots go to the waitlist in order.</div>
        <Button variant="secondary" onClick={() => { increaseCapacity(id, 2); nav.toast(`Limit raised to ${e.capacity + 2} · 2 people moved in`, { icon: 'check' }); nav.back() }}>Increase guest limit</Button>
      </Footer>
    </div>
  )
}

// ───────────────────────── H10f Cancelled ─────────────────────────
export function Cancelled({ id }: { id: string }) {
  const nav = useNav()
  const { event } = useStore()
  const e = event(id)
  const [ready, setReady] = useState(false)
  useTimeout(() => setReady(true), 50)
  if (!e) return <Missing />
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="scroll pad center" style={{ paddingTop: 24 }}>
        <div style={{ height: 120 }}>{ready && <HeroCheck tone="neutral" icon={<X size={30} />} />}</div>
        <Stagger delay={0.4}>
          <Item><h1 className="display-l mt8">Event cancelled</h1></Item>
          <Item><p className="body-m muted mt8">We’ve told all {e.going.length} guests and released the gate passes.</p></Item>
          <Item className="card p col gap12 mt20" style={{ textAlign: 'left' }}>
            <div className="row body-m" style={{ gap: 10 }}><Users size={16} className="muted" /> {e.going.length} guests notified by push and SMS</div>
            <div className="row body-m" style={{ gap: 10 }}><IndianRupee size={16} className="muted" /> {e.price ? `₹${e.price * e.going.length} refunded to guests` : 'Free event, so no refunds to process'}</div>
            <div className="row body-m" style={{ gap: 10 }}><ShieldCheck size={16} className="muted" /> Gate passes cancelled with NoBrokerHood</div>
          </Item>
        </Stagger>
      </div>
      <Footer elevated>
        <div className="caption muted row" style={{ justifyContent: 'center', gap: 6 }}><Info size={13} /> Cancelling often lowers your host reliability score</div>
        <Button onClick={() => nav.reset('startHosting', {}, 'push')}>Back to hosting</Button>
      </Footer>
    </div>
  )
}

// ───────────────────────── H11 Join requests (+ H11b, H11c) ─────────────────────────
export function Requests({ id, tab: initialTab }: { id: string; tab?: 'pending' | 'approved' | 'declined' }) {
  const nav = useNav()
  const { s, event, decideRequest, undoDecision } = useStore()
  const e = event(id)
  const [tab, setTab] = useState<'pending' | 'approved' | 'declined'>(initialTab ?? 'pending')
  const [declining, setDeclining] = useState<string | null>(null)
  const [reason, setReason] = useState('Event is nearly full')
  const [busy, setBusy] = useState<string | null>(null)
  if (!e) return <Missing />
  const reqs = s.requests.filter(r => r.eventId === id)
  const pending = reqs.filter(r => r.status === 'pending')
  const approvedCount = e.going.length
  const declined = reqs.filter(r => r.status === 'declined')
  const left = e.capacity - e.going.length
  const decl = reqs.find(r => r.id === declining)

  const approve = (rid: string) => {
    setBusy(rid)
    window.setTimeout(() => {
      decideRequest(rid, true); setBusy(null)
      const r = reqs.find(x => x.id === rid)!
      nav.toast(`${PEOPLE[r.personId]?.name} approved · ${left - 1} spots left`, { icon: 'check', action: { label: 'Undo', run: () => undoDecision(rid) } })
    }, 500)
  }

  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title="Join requests" sub={`${e.title} · ${fmtDateShort(e.date).replace(',', '')}`} />
      <div className="pad">
        <div className="row between mb8"><span className="strong" style={{ fontSize: 14 }}>{e.going.length} of {e.capacity} spots filled</span><span className="caption orange strong">{left} left</span></div>
        <Meter value={e.going.length / e.capacity} />
        <div className="mt16"><Segmented id="req" value={tab} onChange={setTab} options={[{ value: 'pending', label: `Pending · ${pending.length}` }, { value: 'approved', label: `Approved · ${approvedCount}` }, { value: 'declined', label: `Declined · ${declined.length}` }]} /></div>
      </div>
      <div className="scroll pad" style={{ paddingTop: 16 }}>
        {tab === 'pending' && (
          <motion.div layout className="col gap16">
            <AnimatePresence mode="popLayout">
              {pending.map(r => {
                const p = PEOPLE[r.personId]
                return (
                  <motion.div key={r.id} layout className="card p" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: busy === r.id ? 80 : -80, scale: 0.95, transition: { duration: 0.28 } }}>
                    <div className="row" style={{ alignItems: 'flex-start' }}>
                      <Avatar id={r.personId} /><div className="grow"><div className="strong" style={{ fontSize: 15 }}>{p?.name}</div><div className="caption muted">{p?.bio}</div></div>
                      <span className="caption faint">{r.ago}</span>
                    </div>
                    <div className="chips wrap mt12">{r.interests.map(t => <span key={t} className="badge brand" style={{ border: '1px solid var(--orange-100)' }}><Heart size={11} /> {t}</span>)}</div>
                    {r.note && <div className="body-m mt12" style={{ background: 'var(--bg-sunken)', borderRadius: 12, padding: 12, fontSize: 14 }}>“{r.note}”</div>}
                    <div className="row mt16" style={{ gap: 10 }}>
                      <Button variant="secondary" size="small" style={{ flex: 1, width: 'auto' }} onClick={() => setDeclining(r.id)}>Decline</Button>
                      <Button size="small" style={{ flex: 1, width: 'auto' }} loading={busy === r.id} loadingText="Approving" onClick={() => approve(r.id)}>Approve</Button>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
            {pending.length === 0 && (
              <motion.div className="center mt32" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <HeroCheck tone="neutral" icon={<Check size={30} color="var(--success)" />} />
                <h2 className="title-section mt16">All caught up</h2>
                <p className="body-m muted mt8">New requests show up here and as a notification.</p>
              </motion.div>
            )}
          </motion.div>
        )}
        {tab === 'approved' && (
          <Stagger className="card">
            {e.going.map(p => <Item key={p} className="list-row"><Avatar id={p} /><div className="grow"><div className="strong" style={{ fontSize: 14 }}>{PEOPLE[p]?.name ?? 'Guest'}</div><div className="caption muted">{PEOPLE[p]?.bio}</div></div><span className="caption green strong">Confirmed</span></Item>)}
          </Stagger>
        )}
        {tab === 'declined' && (
          declined.length ? <Stagger className="card">{declined.map(r => <Item key={r.id} className="list-row"><Avatar id={r.personId} /><div className="grow"><div className="strong" style={{ fontSize: 14 }}>{PEOPLE[r.personId]?.name}</div><div className="caption muted">Declined · reason kept private</div></div><button className="text-btn" onClick={() => undoDecision(r.id)}>Restore</button></Item>)}</Stagger>
            : <p className="body-m muted center mt32">No declined requests.</p>
        )}
        <p className="helper mt16 mb24"><Lock size={13} /> You only see what guests choose to share. Contact details stay hidden.</p>
      </div>

      {/* H11b — Decline confirmation */}
      <Sheet open={!!declining} onClose={() => setDeclining(null)}>
        {decl && (
          <>
            <motion.div style={{ margin: '4px auto 14px', width: 56 }} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={SPRING}><Avatar id={decl.personId} size={56} /></motion.div>
            <h3>Decline {PEOPLE[decl.personId]?.name}’s request?</h3>
            <p className="sheet-body">We’ll let {PEOPLE[decl.personId]?.name} know kindly. Your reason stays private.</p>
            <div className="chips mb24">{['Event is nearly full', 'Not the right fit', 'Other'].map(r => <Chip key={r} on={reason === r} onClick={() => setReason(r)}>{r}</Chip>)}</div>
            <Button variant="danger" onClick={() => { const rid = decl.id; setDeclining(null); window.setTimeout(() => { decideRequest(rid, false); nav.toast(`Request declined`, { icon: 'check', action: { label: 'Undo', run: () => undoDecision(rid) } }) }, 300) }}>Decline request</Button>
            <Button variant="secondary" className="mt12" onClick={() => setDeclining(null)}>Go back</Button>
          </>
        )}
      </Sheet>
    </div>
  )
}

// ───────────────────────── H12 Host communication ─────────────────────────
export function HostChat({ id }: { id: string }) {
  const { s, event, sendMessage, replyFrom } = useStore()
  const e = event(id)
  const nav = useNav()
  const [tab, setTab] = useState<'updates' | 'chat'>('updates')
  const [text, setText] = useState('')
  const [asUpdate, setAsUpdate] = useState(true)
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const msgs = s.messages[id] ?? []
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs.length, typing, tab])
  if (!e) return <Missing />
  const shown = tab === 'updates' ? msgs : msgs.filter(m => !m.update)
  const send = (t: string) => {
    if (!t.trim()) return
    sendMessage(id, t.trim(), asUpdate)
    setText('')
    if (asUpdate) nav.toast(`Update sent to ${e.going.length} guests`, { icon: 'check' })
    window.setTimeout(() => setTyping(true), 900)
    window.setTimeout(() => { setTyping(false); replyFrom(id, 'meghna', asUpdate ? 'Got it, thanks for the heads up! 🙌' : 'Sounds good!') }, 2600)
  }
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header title={e.title} sub={`${e.going.length} confirmed guests`} right={<IconButton label="More" onClick={() => nav.toast('Muted for 1 hour', { icon: 'info' })}><MoreHorizontal size={20} /></IconButton>} />
      <div className="pad"><Segmented id="chat" value={tab} onChange={setTab} options={[{ value: 'updates', label: 'Updates' }, { value: 'chat', label: 'Group chat' }]} /></div>
      <div className="scroll pad col gap12" style={{ paddingTop: 16, paddingBottom: 12 }}>
        {tab === 'updates' && <Bubble me={false} update who="you" text="The meeting point has changed. We’re on the terrace, not the ground floor." time="1h ago" />}
        {shown.map(m => <Bubble key={m.id} me={m.from === 'me'} who={PEOPLE[m.from]?.name} pid={m.from} text={m.text} time={m.time} update={m.update} />)}
        <AnimatePresence>
          {typing && (
            <motion.div className="row" style={{ gap: 8 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Avatar id="meghna" size={28} />
              <div className="row" style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 18, padding: '12px 14px', gap: 4 }}>
                {[0, 1, 2].map(i => <motion.span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)' }} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }} />)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>
      <div className="pad" style={{ paddingBottom: 8 }}>
        <div className="chips">{['Running 10 min late', 'Address reminder', 'Please bring a snack', 'See you soon!'].map(q => <Chip key={q} onClick={() => send(q === 'Address reminder' ? `Reminder: ${e.address}. Ring bell 2 at the gate.` : q)}>{q}</Chip>)}</div>
      </div>
      <div className="footer elevated" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 10 }}>
          <label className="input grow" style={{ borderRadius: 999, minHeight: 46 }}><input placeholder="Write an update…" value={text} onChange={ev => setText(ev.target.value)} onKeyDown={ev => ev.key === 'Enter' && send(text)} /></label>
          <motion.button className="fab" style={{ width: 46, height: 46 }} whileTap={{ scale: 0.85, rotate: -20 }} onClick={() => send(text)} aria-label="Send"><SendIcon /></motion.button>
        </div>
        <div className="row between caption muted"><span>Send as event update to all {e.going.length} guests</span><Toggle on={asUpdate} onChange={setAsUpdate} label="Send as update" /></div>
      </div>
    </div>
  )
}

// ───────────────────────── H13 Event day ─────────────────────────
const CHECK_LABEL: Record<CheckState, [string, string]> = {
  expected: ['Expected', 'muted'], late: ['Running 10 min late', 'amber'], way: ['On the way · 5 min', 'amber'], checked: ['Checked in', 'green'], failed: ['Couldn’t verify', 'red'],
}
export function EventDay({ id }: { id: string }) {
  const nav = useNav()
  const { s, event } = useStore()
  const e = event(id)
  if (!e) return <Missing />
  const checks = s.checkins[id] ?? {}
  const guests = e.going
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="header"><BackButton /><div className="grow" /><span className="caption orange strong">Today</span></div>
      <div className="scroll pad">
        <h1 className="display-l mt8">{e.title}</h1>
        <div className="row caption muted mt8" style={{ gap: 14 }}><span className="row" style={{ gap: 4 }}><Clock3 size={14} /> {fmtTimeShort(e.start)} – {fmtTimeShort(e.end)}</span><span className="row" style={{ gap: 4 }}><MapPin size={14} /> {e.venueName}, {e.area}</span></div>
        <motion.div style={{ background: '#17171a', color: '#fff', borderRadius: 24, padding: 18, marginTop: 18 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span className="avatar" style={{ width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(180deg,var(--grad-top),var(--grad-bottom))', color: '#fff' }}><ScanFace size={22} /></span>
            <div><div className="title-section" style={{ color: '#fff' }}>Start your event</div><div className="caption" style={{ opacity: 0.65 }}>Check-in opens once you’re verified</div></div>
          </div>
          <div className="col gap12 mt16">
            <motion.div className="row body-m" style={{ gap: 10 }} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, ...SPRING }} style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--success)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Check size={14} strokeWidth={3} /></motion.span>
              Location matches {e.address.split(',').slice(0, 2).join(',')}
            </motion.div>
            <div className="row body-m" style={{ gap: 10 }}><span style={{ width: 22, height: 22, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,.4)' }} /> Face match with your verified profile</div>
          </div>
          <Button className="mt16" onClick={() => nav.go('verify', { id }, 'fade')}>Verify &amp; start event</Button>
          <p className="caption mt12" style={{ opacity: 0.55, lineHeight: '17px' }}>Venue is locked for this event. Guests verify the same way when they arrive.</p>
        </motion.div>
        <h2 className="title-section mt24">Guests · {Object.values(checks).filter(c => c === 'checked').length} of {guests.length} checked in</h2>
        <Stagger className="card mt12" delay={0.2}>
          {guests.map(p => {
            const [l, c] = CHECK_LABEL[checks[p] ?? 'expected']
            return <Item key={p} className="list-row"><Avatar id={p} /><div className="grow"><div className="strong" style={{ fontSize: 14 }}>{PEOPLE[p]?.name}</div><div className={`caption ${c}`}>{l}</div></div></Item>
          })}
        </Stagger>
        <div style={{ height: 24 }} />
      </div>
    </div>
  )
}

// Full-screen face + location scan (H13 · scanning 1 → scanning 2 → verified → H13b)
export function Verify({ id }: { id: string }) {
  const nav = useNav()
  const { s, startLive } = useStore()
  const [phase, setPhase] = useState<'scan1' | 'scan2' | 'ok'>('scan1')
  const videoRef = useRef<HTMLVideoElement>(null)
  const [cam, setCam] = useState(false)
  useEffect(() => {
    let stream: MediaStream | undefined
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user', width: 480, height: 600 }, audio: false })
      .then(st => { stream = st; if (videoRef.current) { videoRef.current.srcObject = st; setCam(true) } })
      .catch(() => setCam(false))
    const t1 = window.setTimeout(() => setPhase('scan2'), 1300)
    const t2 = window.setTimeout(() => { setPhase('ok'); try { navigator.vibrate?.([20, 40, 20]) } catch { /* ignore */ } }, 2700)
    const t3 = window.setTimeout(() => { startLive(); nav.replace('live', { id }, 'smart') }, 4200)
    return () => { [t1, t2, t3].forEach(window.clearTimeout); stream?.getTracks().forEach(t => t.stop()) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const ok = phase === 'ok'
  const face = photo('face') ?? photo('ananya')
  return (
    <div className="screen dark">
      <div className="top-gap" />
      <div className="row" style={{ justifyContent: 'flex-end', padding: '8px 20px' }}><BackButton close variant="dark" onClick={() => nav.back('fade')} /></div>
      <div className="pad center">
        <AnimatePresence mode="wait">
          <motion.div key={String(ok)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <h1 className="display-l" style={{ color: '#fff' }}>{ok ? 'Verified' : 'Verify it’s you'}</h1>
            <p className="body-m mt8" style={{ opacity: 0.65 }}>{ok ? `${s.user.name || 'Host'} · at ${s.user.area} · ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Hold still. Matching your face and location.'}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div style={{ position: 'relative', width: 256, height: 316, margin: '36px auto 0' }}>
        <motion.div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid', borderColor: ok ? 'var(--success)' : 'var(--orange-500)' }} animate={{ scale: ok ? [1, 1.04, 1] : [1, 1.015, 1] }} transition={{ duration: ok ? 0.5 : 1.4, repeat: ok ? 0 : Infinity }} />
        <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle at 50% 35%, #3a3a42, #1b1b20)' }}>
          <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', opacity: cam ? 1 : 0, transition: 'opacity .4s' }} />
          {!cam && (face ? <img src={face} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            : <svg viewBox="0 0 100 120" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}><circle cx="50" cy="46" r="20" fill="#55555f" /><path d="M14 120 C 18 84, 82 84, 86 120Z" fill="#55555f" /></svg>)}
          {!ok && <motion.div style={{ position: 'absolute', left: 10, right: 10, height: 3, borderRadius: 3, background: 'var(--orange-500)', boxShadow: '0 0 18px 6px rgba(255,107,0,.55)' }} initial={{ top: '8%' }} animate={{ top: ['8%', '90%', '8%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />}
          {phase === 'scan2' && [0, 1, 2, 3, 4, 5].map(i => <motion.span key={i} style={{ position: 'absolute', width: 5, height: 5, borderRadius: '50%', background: 'var(--orange-400)', left: `${30 + (i % 3) * 20}%`, top: `${35 + Math.floor(i / 3) * 22}%` }} initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: i * 0.1 }} />)}
        </div>
        <AnimatePresence>{ok && <motion.span initial={{ scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }} style={{ position: 'absolute', left: '50%', bottom: -26, marginLeft: -28, width: 56, height: 56, borderRadius: '50%', background: 'var(--success)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(46,158,107,.5)' }}><Check size={28} strokeWidth={3} /></motion.span>}</AnimatePresence>
      </div>
      <motion.p className="caption center" style={{ marginTop: 52, opacity: 0.75 }} animate={{ opacity: phase === 'scan1' ? 0.4 : 0.85 }}>{phase === 'scan1' ? 'Checking location…' : 'Location matched · Venue locked'}</motion.p>
    </div>
  )
}

// ───────────────────────── H13b Live (+ H13c) ─────────────────────────
export function Live({ id }: { id: string }) {
  const nav = useNav()
  const { s, event, setCheck, completeEvent } = useStore()
  const e = event(id)
  const [scanning, setScanning] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const attempts = useRef<Record<string, number>>({})
  const checks = s.checkins[id] ?? {}
  // Seed the first two arrivals so the live state isn't empty.
  useEffect(() => {
    if (!e) return
    const first = e.going.slice(0, 2).filter(p => checks[p] !== 'checked')
    first.forEach((p, i) => window.setTimeout(() => setCheck(id, p, 'checked'), 700 + i * 900))
    if (e.going[3]) setCheck(id, e.going[3], 'way')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!e) return <Missing />
  const done = e.going.filter(p => checks[p] === 'checked').length
  const scan = (p: string) => {
    setScanning(p)
    window.setTimeout(() => {
      setScanning(null)
      const n = (attempts.current[p] = (attempts.current[p] ?? 0) + 1)
      if (p === 'rahul' && n === 1) { setCheck(id, p, 'failed'); setFailed(p); return }
      setCheck(id, p, 'checked'); try { navigator.vibrate?.(15) } catch { /* ignore */ }
    }, 1600)
  }
  // ensure Rahul is in the list so the failed-verification path is reachable
  const guests = e.going.includes('rahul') ? e.going : [...e.going.slice(0, 3), 'rahul', ...e.going.slice(3)]
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="header"><BackButton onClick={() => nav.backTo('dashboard')} /><div className="grow" /><span className="caption orange strong row" style={{ gap: 6 }}><motion.span animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--orange-500)' }} /> Live</span></div>
      <div className="scroll pad">
        <h1 className="display-l mt8">{e.title}</h1>
        <div className="row caption muted mt8" style={{ gap: 14 }}><span className="row" style={{ gap: 4 }}><Clock3 size={14} /> {fmtTimeShort(e.start)} – {fmtTimeShort(e.end)}</span><span className="row" style={{ gap: 4 }}><MapPin size={14} /> {e.venueName}</span></div>
        <div className="card p mt16">
          <div className="row between"><span className="title-section"><motion.span key={done} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ display: 'inline-block' }}>{done}</motion.span> of {guests.length} checked in</span><span className="caption muted">Started {s.liveStartedAt ?? '5:02 PM'}</span></div>
          <div className="mt12"><Meter green value={done / guests.length} /></div>
        </div>
        <h2 className="title-section mt24">Guests</h2>
        <p className="caption muted mt4">Tap a guest when they arrive to scan them in.</p>
        <div className="card mt12">
          {guests.map(p => {
            const st = checks[p] ?? 'expected'
            const [l, c] = CHECK_LABEL[st]
            return (
              <Pressable key={p} className="list-row" onClick={() => st !== 'checked' && scan(p)}>
                <Avatar id={p} />
                <div className="grow"><div className="strong" style={{ fontSize: 14 }}>{PEOPLE[p]?.name}</div>
                  <AnimatePresence mode="wait"><motion.div key={st + (scanning === p ? 's' : '')} className={`caption ${scanning === p ? 'orange' : c}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{scanning === p ? 'Scanning…' : st === 'checked' ? `Checked in · ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : l === 'Expected' ? 'Not arrived yet' : l}</motion.div></AnimatePresence>
                </div>
                {scanning === p ? <span className="spinner" style={{ borderColor: 'var(--orange-100)', borderTopColor: 'var(--orange-500)' }} />
                  : st === 'checked' ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={SPRING}><Check size={20} color="var(--success)" /></motion.span>
                    : <ScanFace size={20} className="faint" />}
              </Pressable>
            )
          })}
        </div>
        <div className="note warn mt16"><StickyNote size={15} /> Your note: set up Catan on the big table, chai at 5:15.</div>
        <div style={{ height: 16 }} />
      </div>
      <Footer><Button loading={busy} loadingText="Wrapping up…" onClick={() => { setBusy(true); window.setTimeout(() => { completeEvent(id); nav.replace('summary', { id }, 'push') }, 900) }}>Mark event as completed</Button></Footer>

      {/* H13c — Guest not verified */}
      <Sheet open={!!failed} onClose={() => setFailed(null)}>
        <SheetIcon tone="warn"><AlertTriangle size={24} /></SheetIcon>
        <h3>We couldn’t verify {PEOPLE[failed ?? '']?.name}</h3>
        <p className="sheet-body">The face scan didn’t match their profile photo. Good light and no cap usually fixes it.</p>
        <Button onClick={() => { const p = failed!; setFailed(null); window.setTimeout(() => scan(p), 300) }}>Scan again</Button>
        <Button variant="secondary" className="mt12" onClick={() => { const p = failed!; setFailed(null); setCheck(id, p, 'checked'); nav.toast(`Booking code matched · ${PEOPLE[p]?.name} checked in`, { icon: 'check' }) }}>Check booking code instead</Button>
        <p className="caption muted center mt16">Not on your guest list? They can’t check in. <span className="link">Report if needed</span></p>
      </Sheet>
    </div>
  )
}

// ───────────────────────── H14 Summary ─────────────────────────
export function Summary({ id }: { id: string }) {
  const nav = useNav()
  const { s, event, updateDraft } = useStore()
  const e = event(id)
  if (!e) return <Missing />
  const attended = Object.values(s.checkins[id] ?? {}).filter(c => c === 'checked').length || 8
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="row" style={{ justifyContent: 'flex-end', padding: '8px 20px' }}><BackButton close onClick={() => nav.reset('home', {}, 'pop')} /></div>
      <div className="scroll pad">
        <motion.span className="avatar" style={{ width: 56, height: 56, borderRadius: 18, background: 'linear-gradient(180deg,var(--grad-top),var(--grad-bottom))', color: '#fff', boxShadow: 'var(--glow)' }} initial={{ scale: 0, rotate: -20 }} animate={{ scale: [0, 1.15, 1], rotate: 0 }} transition={{ duration: 0.6 }}>
          <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 1.2 }} style={{ display: 'inline-flex' }}><Heart size={26} fill="#fff" /></motion.span>
        </motion.span>
        <Stagger delay={0.25}>
          <Item><h1 className="display-l mt16">Your event is complete.</h1></Item>
          <Item><p className="body-m muted mt16">{e.title} · {fmtDateShort(e.date).replace(',', '')}</p></Item>
          <Item className="row mt12" style={{ gap: 10 }}>
            {[[attended, 'Attended', ''], [4.9, 'Avg rating', '★'], [3, 'New followers', '']].map(([v, l, suf]) => (
              <div key={l as string} className="card grow" style={{ padding: 14 }}><div className="display-l" style={{ fontSize: 26 }}><CountUp to={v as number} suffix={suf as string} duration={1.1} /></div><div className="caption muted mt4">{l}</div></div>
            ))}
          </Item>
          <Item className="row between mt24"><h2 className="title-section">What guests said</h2><button className="text-btn">See all 5</button></Item>
          {[['ankit', 'Made everyone feel welcome. Best first evening in Guwahati!'], ['meghna', 'Great mix of people and games. Would come again.'], ['sneha', 'Loved the chai and the Codenames chaos.']].map(([p, t]) => (
            <Item key={p} className="card p mt12">
              <div className="row between"><span className="row strong" style={{ gap: 10, fontSize: 14 }}><Avatar id={p} size={30} /> {PEOPLE[p].name}</span><span className="orange" style={{ letterSpacing: 2, fontSize: 13 }}>★★★★★</span></div>
              <p className="body-m mt8">{t}</p>
            </Item>
          ))}
        </Stagger>
        <div style={{ height: 20 }} />
      </div>
      <Footer elevated>
        <Button onClick={() => { updateDraft({ title: e.title, category: e.category }); nav.reset('hostType', {}, 'push') }}>Host another event</Button>
        <Button variant="secondary" onClick={() => nav.toast('All 5 reviews are 4★ and up', { icon: 'info' })}>View all feedback</Button>
      </Footer>
    </div>
  )
}

