import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, AlertTriangle, Camera, Check, ChevronDown, Compass, Eye, Landmark, Lock, MapPin, Navigation, Pencil, RefreshCw, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LOCALITIES } from '../data'
import { SPRING, useNav } from '../nav'
import { useStore } from '../store'
import { Button, Chip, Cover, Footer, Header, HeroCheck, Item, Sheet, SheetIcon, Shake, Stagger, useTimeout } from '../ui'

const DEMO_CODE = '482916'

// ───────────────────────── O01 Welcome ─────────────────────────
export function Welcome() {
  const nav = useNav()
  return (
    <div className="screen">
      <div className="top-gap" />
      <motion.div className="center" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Logo />
      </motion.div>
      <div style={{ position: 'relative', height: 340, marginTop: 20 }}>
        <HeroCards badge="12 things nearby this weekend" />
      </div>
      <Stagger className="pad center" delay={0.45} style={{ marginTop: 20 }}>
        <Item><h1 className="display-l" style={{ fontSize: 30, lineHeight: '34px' }}>Your neighbourhood<br />has more to offer.</h1></Item>
        <Item><p className="body-m muted mt12" style={{ fontSize: 15, lineHeight: '22px' }}>Discover local events, meet like-minded people and find something interesting to do around you.</p></Item>
      </Stagger>
      <div className="grow" />
      <Footer>
        <Button onClick={() => nav.go('signup')}>Get started</Button>
        <div className="legal" style={{ fontSize: 13 }}>I already have an account · <button className="link" onClick={() => nav.go('login')}>Log in</button></div>
      </Footer>
    </div>
  )
}

export function Logo({ size = 26 }: { size?: number }) {
  return <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: size, letterSpacing: -0.8 }}>around<span style={{ color: 'var(--orange-500)' }}>.</span></span>
}

export function HeroCards({ badge, badgeIcon }: { badge: string; badgeIcon?: React.ReactNode }) {
  const cards = [
    { k: 'sketch', x: -92, r: -9, z: 1, d: 0.1 },
    { k: 'outdoors', x: 92, r: 9, z: 1, d: 0.16 },
    { k: 'games', x: 0, r: 0, z: 2, d: 0 },
  ]
  // Keep the fanned cards inside the screen on narrow phones: the fan is
  // ~350px wide, so scale it down when the screen is narrower than 390px.
  const ref = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  useEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    const ro = new ResizeObserver(() => setK(Math.min(1, el.clientWidth / 390)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: '50% 0' }}>
      {cards.map(c => (
        <motion.div key={c.k}
          style={{ position: 'absolute', left: '50%', top: c.z === 2 ? 0 : 24, width: c.z === 2 ? 200 : 140, height: c.z === 2 ? 265 : 196, marginLeft: c.z === 2 ? -100 : -70, zIndex: c.z, borderRadius: 24, overflow: 'hidden', boxShadow: '0 18px 40px -12px rgba(23,23,26,.35)', border: `${c.z === 2 ? 6 : 0}px solid #fff` }}
          initial={{ opacity: 0, y: 40, rotate: 0, x: 0, scale: 0.9 }}
          animate={{ opacity: c.z === 2 ? 1 : 0.6, y: [0, -6, 0], rotate: c.r, x: c.x, scale: 1 }}
          transition={{ opacity: { duration: 0.4, delay: c.d }, x: { ...SPRING, delay: 0.2 + c.d }, rotate: { ...SPRING, delay: 0.2 + c.d }, scale: { duration: 0.5, delay: c.d }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 + c.d * 6 } }}>
          <Cover kind={c.k} style={{ width: '100%', height: '100%' }} />
        </motion.div>
      ))}
      <motion.div className="badge glass" style={{ position: 'absolute', left: '50%', top: 236, zIndex: 3, padding: '8px 12px', fontSize: 13, whiteSpace: 'nowrap' }}
        initial={{ opacity: 0, y: 10, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} transition={{ delay: 0.75, ...SPRING }}>
        {badgeIcon ?? <MapPin size={14} color="var(--orange-600)" />} {badge}
      </motion.div>
    </div>
  )
}

// ───────────────────────── O02 / O01b Phone ─────────────────────────
export function PhoneEntry({ mode }: { mode: 'signup' | 'login' }) {
  const nav = useNav()
  const { s, updateUser } = useStore()
  const [phone, setPhone] = useState(s.user.phone || '')
  const [error, setError] = useState(0)
  const [sending, setSending] = useState(false)
  // Ready to type as soon as the screen opens — no tap on the field needed.
  const phoneRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const t = window.setTimeout(() => phoneRef.current?.focus({ preventScroll: true }), 350)
    const onKey = (e: KeyboardEvent) => {
      const el = phoneRef.current
      if (!el || document.activeElement === el || e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (/^[0-9]$/.test(e.key) || e.key === 'Backspace') el.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey, true)
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey, true) }
  }, [])
  const digits = phone.replace(/\D/g, '')
  const valid = digits.length === 10 && /^[6-9]/.test(digits)
  const fmt = (d: string) => (d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5, 10)}` : d)

  const submit = () => {
    if (!valid) { setError(e => e + 1); return }
    setSending(true)
    updateUser({ phone: digits })
    window.setTimeout(() => { setSending(false); nav.go('otp', { mode }) }, 1100)
  }

  return (
    <div className="screen">
      <div className="top-gap" />
      {mode === 'signup' ? <Header steps={{ total: 4, current: 1 }} /> : <Header />}
      <div className="scroll pad">
        <Stagger>
          <Item><h1 className="display-l mt8">{mode === 'signup' ? 'Let’s get you started.' : 'Welcome back'}</h1></Item>
          <Item><p className="body-l mt8">{mode === 'signup' ? 'A few details and you’re in.' : 'Log in with the number you signed up with.'}</p></Item>
          <Item className="mt24">
            <p className="field-label">Mobile number</p>
            <Shake when={error || undefined}>
              <label className={`input ${error ? 'error' : ''}`}>
                <span className="prefix">+91 <ChevronDown size={14} /></span>
                <input ref={phoneRef} inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" value={fmt(digits)} maxLength={11}
                  onChange={e => { setPhone(e.target.value.replace(/\D/g, '').slice(0, 10)); setError(0) }}
                  onKeyDown={e => e.key === 'Enter' && submit()} aria-invalid={!!error} />
                <AnimatePresence>{valid && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING}><Check size={18} color="var(--success)" /></motion.span>}</AnimatePresence>
              </label>
            </Shake>
            <AnimatePresence mode="wait" initial={false}>
              {error ? (
                <motion.p key="e" className="helper error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>Enter a valid 10-digit mobile number</motion.p>
              ) : (
                <motion.p key="h" className="helper" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>We’ll send a 6-digit code to verify it’s you</motion.p>
              )}
            </AnimatePresence>
          </Item>
          <Item className="row mt16" style={{ gap: 10 }}><span className="divider grow" /><span className="caption faint">OR</span><span className="divider grow" /></Item>
          <Item className="mt16">
            <Button variant="secondary" icon={<GoogleG />} onClick={() => { updateUser({ phone: digits || '9876543210' }); nav.go(mode === 'login' ? 'home' : 'profile') }}>Continue with Google</Button>
          </Item>
          {mode === 'signup' && <Item><p className="helper mt16"><Lock size={13} /> Your number is never shown to other people</p></Item>}
        </Stagger>
      </div>
      <Footer>
        <Button onClick={submit} loading={sending} loadingText="Sending code…" className={!valid && !sending ? 'disabled' : ''}>
          {mode === 'signup' ? 'Continue' : 'Send code'}
        </Button>
        {mode === 'signup'
          ? <div className="legal">By continuing you agree to our <b>Terms of Service</b> and <b>Privacy Policy</b>.</div>
          : <div className="legal" style={{ fontSize: 13 }}>New to Around? <button className="link" onClick={() => nav.replace('signup', {}, 'push')}>Create an account</button></div>}
      </Footer>
    </div>
  )
}

function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
  )
}

// ───────────────────────── O03 OTP ─────────────────────────
export function Otp({ mode }: { mode: 'signup' | 'login' }) {
  const nav = useNav()
  const { s, updateUser } = useStore()
  const [code, setCode] = useState('')
  const [state, setState] = useState<'idle' | 'verifying' | 'wrong' | 'verified'>('idle')
  const [tries, setTries] = useState(3)
  const [secs, setSecs] = useState(24)
  const inputRef = useRef<HTMLInputElement>(null)
  const phone = s.user.phone || '9876543210'

  useEffect(() => { const t = window.setInterval(() => setSecs(x => (x > 0 ? x - 1 : 0)), 1000); return () => window.clearInterval(t) }, [])
  // The "SMS" arrives as an in-app banner: tap it to autofill (like iOS one-time-code).
  useEffect(() => { nav.notify({ title: 'Messages · AROUND', body: `${DEMO_CODE} is your Around verification code. Don’t share it with anyone.`, onTap: () => fill(DEMO_CODE) }, 1300) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const verify = (c: string) => {
    setState('verifying')
    // O03l "Verifying code" → AFTER_TIMEOUT 1200ms → O03s
    window.setTimeout(() => {
      if (c === DEMO_CODE) { setState('verified'); try { navigator.vibrate?.(20) } catch { /* noop */ } }
      else { setState('wrong'); setTries(t => Math.max(0, t - 1)) }
    }, 1200)
  }
  const fill = (c: string) => { setCode(c); if (c.length === 6) verify(c) }
  const press = (d: string) => {
    if (state === 'verifying' || state === 'verified') return
    if (state === 'wrong') { setState('idle'); setCode(d === '⌫' ? '' : d); return }
    const next = d === '⌫' ? code.slice(0, -1) : (code + d).slice(0, 6)
    setCode(next)
    if (next.length === 6) verify(next)
  }
  // Typing works straight away: focus the hidden field on devices with a real
  // keyboard (touch devices use the on-screen keypad, so no native keyboard pops
  // up), and listen for digits/backspace anywhere on the screen as a fallback.
  const pressRef = useRef(press)
  pressRef.current = press
  useEffect(() => {
    const t = window.setTimeout(() => { if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true }) }, 350)
    const onKey = (e: KeyboardEvent) => {
      if (e.target === inputRef.current || e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pressRef.current(e.key) }
      else if (e.key === 'Backspace') { e.preventDefault(); pressRef.current('⌫') }
    }
    window.addEventListener('keydown', onKey)
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey) }
  }, [])
  const next = () => {
    if (mode === 'login') { updateUser({ onboarded: true, name: s.user.name || 'Ananya' }); nav.reset('home', {}, 'push') }
    else nav.go('profile')
  }

  const boxTone = state === 'wrong' ? 'error' : state === 'verified' ? 'ok' : ''
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header steps={mode === 'signup' ? { total: 4, current: 2 } : undefined} />
      <div className="pad" onClick={() => inputRef.current?.focus()}>
        <h1 className="display-l mt8">Enter the 6-digit code</h1>
        <p className="body-m muted mt8 row" style={{ gap: 6 }}>Sent to +91 {phone.slice(0, 5)} {phone.slice(5)} <button className="text-btn" onClick={() => nav.back()}><Pencil size={13} /> Edit</button></p>
        <input ref={inputRef} className="sr" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); if (state === 'wrong') setState('idle'); fill(v) }} />
        <Shake when={state === 'wrong' ? tries : undefined}>
          <div className="row mt24" style={{ gap: 8, justifyContent: 'space-between' }}>
            {Array.from({ length: 6 }, (_, i) => {
              const ch = code[i]
              const active = state === 'idle' && i === code.length
              return (
                <motion.div key={i}
                  animate={{ scale: ch && state === 'idle' ? [1, 1.08, 1] : 1, y: state === 'verified' ? [0, -6, 0] : 0 }}
                  transition={{ duration: state === 'verified' ? 0.4 : 0.18, delay: state === 'verified' ? i * 0.05 : 0 }}
                  style={{
                    width: 50, height: 58, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 24,
                    background: boxTone === 'error' ? 'var(--danger-bg)' : boxTone === 'ok' ? 'var(--success-bg)' : '#fff',
                    border: `1.5px solid ${boxTone === 'error' ? 'var(--danger)' : boxTone === 'ok' ? 'var(--success)' : active ? 'var(--orange-500)' : 'var(--border)'}`,
                    color: boxTone === 'error' ? 'var(--danger)' : 'var(--text-primary)',
                    transition: 'background-color .25s, border-color .25s, color .25s',
                  }}>
                  {ch ?? (active ? <motion.span style={{ width: 2, height: 24, background: 'var(--orange-500)' }} animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} /> : '')}
                </motion.div>
              )
            })}
          </div>
        </Shake>
        <div style={{ minHeight: 64 }}>
          <AnimatePresence mode="wait">
            {state === 'wrong' && <motion.p key="w" className="helper error mt16" style={{ fontSize: 13 }} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><AlertTriangle size={15} /> That code didn’t match. {tries} {tries === 1 ? 'try' : 'tries'} left.</motion.p>}
            {state === 'verified' && <motion.p key="v" className="helper mt16" style={{ fontSize: 13, color: 'var(--success-text)', fontWeight: 600 }} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Check size={15} /> Number verified</motion.p>}
          </AnimatePresence>
          <p className="body-m muted mt12" style={{ fontSize: 13 }}>
            Didn’t get it? {secs > 0 && state !== 'wrong' && state !== 'verified'
              ? <span>Resend in 0:{String(secs).padStart(2, '0')}</span>
              : <button className="link" onClick={() => { setSecs(24); setCode(''); setState('idle'); nav.notify({ title: 'Messages · AROUND', body: `${DEMO_CODE} is your Around verification code.`, onTap: () => fill(DEMO_CODE) }, 900) }}>Resend code</button>}
          </p>
        </div>
      </div>
      <div className="grow" />
      <Keypad onPress={press} disabled={state === 'verifying' || state === 'verified'} />
      <Footer>
        <Button onClick={() => (state === 'verified' ? next() : code.length === 6 ? verify(code) : inputRef.current?.focus())} loading={state === 'verifying'} loadingText="Verifying…" className={state === 'idle' && code.length < 6 ? 'disabled' : ''}>
          {state === 'verified' ? 'Continue' : 'Verify'}
        </Button>
      </Footer>
    </div>
  )
}

function Keypad({ onPress, disabled }: { onPress: (d: string) => void; disabled?: boolean }) {
  const keys = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['', ''], ['0', ''], ['⌫', '']]
  return (
    <div style={{ background: '#d1d3d9', padding: '6px 6px 4px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, opacity: disabled ? 0.85 : 1 }}>
      {keys.map(([k, sub], i) => k ? (
        <motion.button key={i} onClick={() => onPress(k)} whileTap={{ backgroundColor: '#aeb1b8', scale: 0.97 }} transition={{ duration: 0.06 }}
          style={{ height: 46, borderRadius: 6, background: k === '⌫' ? 'transparent' : '#fff', boxShadow: k === '⌫' ? 'none' : '0 1px 0 #898a8d', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
          <span style={{ fontSize: k === '⌫' ? 20 : 24 }}>{k}</span>
          {sub && <span style={{ fontSize: 9, letterSpacing: 2, fontWeight: 600 }}>{sub}</span>}
        </motion.button>
      ) : <span key={i} />)}
    </div>
  )
}

// ───────────────────────── O04 Basic profile ─────────────────────────
export function Profile() {
  const nav = useNav()
  const { s, updateUser } = useStore()
  const [name, setName] = useState(s.user.name)
  const [gender, setGender] = useState(s.user.gender)
  const [photoUrl, setPhotoUrl] = useState<string | null>(() => { try { return localStorage.getItem('around.photo') } catch { return null } })
  const file = useRef<HTMLInputElement>(null)
  const [dob, setDob] = useState(s.user.dob ?? '')
  const maxDob = (() => { const d = new Date(); d.setFullYear(d.getFullYear() - 18); return d.toISOString().slice(0, 10) })()
  const dobOk = !dob || (dob <= maxDob && dob >= '1920-01-01')
  const nameOk = name.trim().length >= 2
  const valid = nameOk && dobOk

  const onFile = (f?: File) => {
    if (!f) return
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas'); const S = 240; c.width = S; c.height = S
      const k = Math.max(S / img.width, S / img.height); const w = img.width * k; const h = img.height * k
      c.getContext('2d')!.drawImage(img, (S - w) / 2, (S - h) / 2, w, h)
      const url = c.toDataURL('image/jpeg', 0.85)
      setPhotoUrl(url)
      try { localStorage.setItem('around.photo', url) } catch { /* ignore */ }
    }
    img.src = URL.createObjectURL(f)
  }

  return (
    <div className="screen">
      <div className="top-gap" />
      <Header steps={{ total: 4, current: 3 }} />
      <div className="scroll pad">
        <h1 className="display-l mt8">What should we call you?</h1>
        <p className="body-l mt8">Let people know who they’re meeting.</p>
        <div className="col" style={{ alignItems: 'center', marginTop: 22 }}>
          <motion.div layout style={{ width: 116, height: 116, borderRadius: '50%', border: photoUrl ? '4px solid #fff' : '1.5px dashed var(--orange-400)', background: photoUrl ? undefined : 'var(--orange-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: photoUrl ? '0 10px 24px -8px rgba(0,0,0,.25)' : 'none' }}>
            <AnimatePresence mode="wait">
              {photoUrl ? <motion.img key="p" src={photoUrl} initial={{ scale: 1.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.35 }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <motion.span key={name[0] ?? 'A'} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 40, color: 'var(--orange-600)' }}>{(name.trim()[0] ?? 'A').toUpperCase()}</motion.span>}
            </AnimatePresence>
          </motion.div>
          <input ref={file} type="file" accept="image/*" hidden onChange={e => onFile(e.target.files?.[0])} />
          <div className="row mt16" style={{ gap: 4 }}>
            <Button variant="secondary" size="small" icon={<Camera size={16} />} onClick={() => file.current?.click()}>{photoUrl ? 'Change photo' : 'Add photo'}</Button>
            {photoUrl && <Button variant="ghost" size="small" onClick={() => { setPhotoUrl(null); try { localStorage.removeItem('around.photo') } catch { /* ignore */ } }}><span className="muted">Remove</span></Button>}
          </div>
          <p className="caption faint mt8">Optional · you can add one later</p>
        </div>
        <p className="field-label mt20">First name</p>
        <label className={`input ${name ? 'focus' : ''}`}>
          <input placeholder="Your first name" value={name} onChange={e => setName(e.target.value.replace(/[^\p{L} '-]/gu, '').slice(0, 24))} autoComplete="given-name" />
          <AnimatePresence>{nameOk && <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={SPRING}><Check size={18} color="var(--success)" /></motion.span>}</AnimatePresence>
        </label>
        <p className="helper"><Eye size={14} /> Only your first name is shown to others</p>
        <p className="field-label mt20">Gender</p>
        <div className="chips wrap">
          {(['Female', 'Male', 'Prefer not to say'] as const).map(g => <Chip key={g} on={gender === g} onClick={() => setGender(g)}>{g}</Chip>)}
        </div>
        <p className="helper" style={{ lineHeight: '17px' }}>Only used for women-only and men-only events. Never shown on your profile.</p>
        <p className="field-label mt20">Birth date</p>
        <label className={`input ${dob ? 'focus' : ''}`} style={dobOk ? undefined : { borderColor: 'var(--danger)' }}>
          <input type="date" aria-label="Birth date" value={dob} max={maxDob} min="1920-01-01" onChange={e => setDob(e.target.value)} style={{ color: dob ? undefined : 'var(--text-muted)' }} />
        </label>
        <p className="helper" style={{ lineHeight: '17px', color: dobOk ? undefined : 'var(--danger)' }}>{dobOk ? 'You need to be 18 or older to join events. Your birth date is never shown.' : 'You need to be 18 or older to use around.'}</p>
        <div style={{ height: 24 }} />
      </div>
      <Footer>
        <Button className={valid ? '' : 'disabled'} onClick={() => { if (!valid) return; updateUser({ name: name.trim(), gender, dob: dob || undefined, photo: !!photoUrl }); nav.go('location') }}>Continue</Button>
      </Footer>
    </div>
  )
}

// ───────────────────────── O05 Location ─────────────────────────
function Radar({ found }: { found?: boolean }) {
  return (
    <div style={{ position: 'relative', height: found ? 200 : 210, borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(135deg, #fff4eb, #ffe2c8)' }}>
      {[220, 150, 84].map((d, i) => (
        <motion.span key={d} style={{ position: 'absolute', left: '50%', top: '50%', width: d, height: d, marginLeft: -d / 2, marginTop: -d / 2, borderRadius: '50%', border: '1.5px dashed rgba(255,107,0,.35)', background: i === 2 ? 'rgba(255,154,60,.25)' : i === 1 ? 'rgba(255,154,60,.12)' : 'transparent' }}
          initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 * (2 - i), ...SPRING }} />
      ))}
      <motion.span style={{ position: 'absolute', left: '50%', top: '50%', width: 84, height: 84, marginLeft: -42, marginTop: -42, borderRadius: '50%', border: '2px solid rgba(255,107,0,.5)' }}
        animate={{ scale: [1, 2.6], opacity: [0.7, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }} />
      <motion.span style={{ position: 'absolute', left: '50%', top: '50%', width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: '50%', background: 'var(--orange-500)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--glow)' }}
        initial={{ scale: 0, y: found ? -40 : 0 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: found ? 12 : 20, delay: 0.25 }}>
        {found ? <MapPin size={20} /> : <Compass size={20} />}
      </motion.span>
      {[{ x: '20%', y: '72%', d: 0.6 }, { x: '86%', y: '30%', d: 0.8 }, { x: '78%', y: '80%', d: 1 }, { x: '14%', y: '30%', d: 1.2 }].map((p, i) => (
        <motion.span key={i} style={{ position: 'absolute', left: p.x, top: p.y, width: 10, height: 10, borderRadius: '50%', background: 'var(--orange-500)' }}
          initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: p.d, duration: 0.4 }} />
      ))}
      {!found && (
        <>
          <motion.span className="badge glass" style={{ position: 'absolute', left: 16, top: 22, fontSize: 12, padding: '6px 10px' }} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }}>Board games · 1.2 km</motion.span>
          <motion.span className="badge glass" style={{ position: 'absolute', right: 10, bottom: 22, fontSize: 12, padding: '6px 10px' }} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }}>Sketch &amp; coffee · 1.8 km</motion.span>
        </>
      )}
    </div>
  )
}

export function Location() {
  const nav = useNav()
  const [why, setWhy] = useState(false)
  const [prompt, setPrompt] = useState(false)
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header steps={{ total: 4, current: 4 }} />
      <div className="scroll pad">
        <h1 className="display-l mt8">Where should we look?</h1>
        <p className="body-l mt8">We’ll use your location to find events and people nearby.</p>
        <div className="mt20"><Radar /></div>
        <div className="note neutral mt16"><Lock size={14} /> We only use your neighbourhood to personalise discovery. Your exact location is never shown to anyone.</div>
      </div>
      <Footer>
        <Button onClick={() => setWhy(true)} icon={<Navigation size={17} />}>Use my current location</Button>
        <Button variant="secondary" onClick={() => nav.go('manualLocation')}>Enter location manually</Button>
      </Footer>

      {/* O05a — Why we need location */}
      <Sheet open={why} onClose={() => setWhy(false)}>
        <SheetIcon><Navigation size={24} /></SheetIcon>
        <h3>Allow location access?</h3>
        <Stagger className="col gap12 mt8 mb24" delay={0.15}>
          {[[Compass, 'See events within walking distance'], [Lock, 'We use your neighbourhood, never your home address'], [RefreshCw, 'Change it any time from your profile']].map(([I, t], i) => {
            const Icon = I as typeof Lock
            return <Item key={i} className="row" style={{ gap: 10, fontSize: 14 }}><Icon size={17} /> <span>{t as string}</span></Item>
          })}
        </Stagger>
        <Button onClick={() => { setWhy(false); window.setTimeout(() => setPrompt(true), 320) }}>Continue</Button>
        <button className="btn ghost mt8" onClick={() => { setWhy(false); nav.go('manualLocation') }}><span className="muted">Not now</span></button>
      </Sheet>

      {/* O05s — System permission prompt */}
      <AnimatePresence>
        {prompt && (
          <motion.div style={{ position: 'absolute', inset: 0, zIndex: 85, background: 'rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="alertdialog" style={{ width: 270, borderRadius: 14, background: 'rgba(242,242,247,.96)', backdropFilter: 'blur(20px)', textAlign: 'center', overflow: 'hidden' }}
              initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.22 }}>
              <div style={{ padding: '18px 16px 14px' }}>
                <div style={{ fontWeight: 600, fontSize: 17, lineHeight: '22px' }}>Allow “Around” to use your location?</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Around uses your location to show events happening near you.</div>
              </div>
              {['Allow Once', 'Allow While Using App', 'Don’t Allow'].map((o, i) => (
                <button key={o} style={{ display: 'block', width: '100%', borderTop: '0.5px solid rgba(60,60,67,.3)', padding: '11px 0', fontSize: 17, color: '#0a7aff', fontWeight: i === 1 ? 600 : 400 }}
                  onClick={() => { setPrompt(false); if (i < 2) { try { navigator.geolocation?.getCurrentPosition(() => {}, () => {}) } catch { /* ignore */ } nav.go('locationFound') } else nav.go('manualLocation') }}>{o}</button>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function LocationFound() {
  const nav = useNav()
  const { s, updateUser } = useStore()
  const [r, setR] = useState(s.user.radius || 5)
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header steps={{ total: 4, current: 4 }} />
      <div className="scroll pad">
        <motion.h1 className="display-l mt8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Location found</motion.h1>
        <div className="mt16"><Radar found /></div>
        <motion.div className="card p row mt16" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <span className="avatar" style={{ background: 'var(--orange-50)', color: 'var(--orange-600)' }}><MapPin size={18} /></span>
          <div className="grow"><div className="title-card">{s.user.area}</div><div className="caption muted">{s.user.city}, Assam</div></div>
          <button className="text-btn" onClick={() => nav.go('manualLocation')}>Change</button>
        </motion.div>
        <p className="field-label mt20">Show me events within</p>
        <div className="chips wrap">{[2, 5, 10].map(k => <Chip key={k} on={r === k} onClick={() => setR(k)}>{k} km</Chip>)}</div>
      </div>
      <Footer><Button onClick={() => { updateUser({ radius: r }); nav.go('allSet') }}>Continue</Button></Footer>
    </div>
  )
}

export function ManualLocation() {
  const nav = useNav()
  const { s, updateUser } = useStore()
  const [q, setQ] = useState('Six M')
  const [sel, setSel] = useState(s.user.area || 'Six Mile')
  const list = useMemo(() => LOCALITIES.filter(l => (l.area + l.sub).toLowerCase().includes(q.trim().toLowerCase())), [q])
  return (
    <div className="screen">
      <div className="top-gap" />
      <Header steps={{ total: 4, current: 4 }} />
      <div className="scroll pad">
        <h1 className="display-l mt8">Where are you based?</h1>
        <div className="note warn mt16"><AlertCircle size={15} /> Location access is off. Pick your area instead. You can turn it on later in Settings.</div>
        <p className="field-label mt20">City</p>
        <div className="input"><Landmark size={18} className="muted" /><span className="grow" style={{ fontSize: 16 }}>Guwahati, Assam</span><ChevronDown size={18} className="muted" /></div>
        <p className="field-label mt20">Locality or neighbourhood</p>
        <label className="input focus"><Search size={18} className="muted" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search your area" />{q && <button onClick={() => setQ('')} aria-label="Clear"><X size={18} className="muted" /></button>}</label>
        <motion.div layout className="col gap8 mt12">
          <AnimatePresence initial={false}>
            {list.map(l => {
              const on = sel === l.area
              return (
                <motion.button key={l.area} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.18 }}
                  className={`option ${on ? 'on' : ''}`} onClick={() => setSel(l.area)} whileTap={{ scale: 0.98 }}>
                  <MapPin size={18} color={on ? 'var(--orange-600)' : 'var(--text-secondary)'} />
                  <div className="grow"><div className="t">{l.area}</div><div className="s">{l.sub}</div></div>
                  <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING} style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--orange-500)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Check size={14} strokeWidth={3} /></motion.span>}</AnimatePresence>
                </motion.button>
              )
            })}
          </AnimatePresence>
          {list.length === 0 && <p className="body-m muted center mt16">No matches. Try a nearby landmark.</p>}
        </motion.div>
        <p className="helper mt16"><Lock size={13} /> We never ask for your home address</p>
        <div style={{ height: 16 }} />
      </div>
      <Footer><Button onClick={() => { updateUser({ area: sel, city: 'Guwahati' }); nav.go('allSet') }}>Continue</Button></Footer>
    </div>
  )
}

// ───────────────────────── O06 All set ─────────────────────────
export function AllSet() {
  const nav = useNav()
  const { s, updateUser } = useStore()
  const [ready, setReady] = useState(false)
  useTimeout(() => setReady(true), 50)
  return (
    <div className="screen">
      <div className="top-gap" />
      <div className="scroll pad center" style={{ paddingTop: 40 }}>
        {ready && <HeroCheck />}
        <Stagger delay={0.45}>
          <Item><h1 className="display-l mt16">You’re all set, {s.user.name || 'friend'}</h1></Item>
          <Item><p className="body-l mt8">Let’s find something good happening around you.</p></Item>
          <Item className="mt16"><span className="badge glass" style={{ padding: '8px 12px', fontSize: 13 }}><MapPin size={14} color="var(--orange-600)" /> {s.user.area}, {s.user.city}</span></Item>
          <Item className="mt20">
            <div className="row" style={{ background: 'linear-gradient(90deg, #ffe7d4, #ffd7b5)', borderRadius: 16, padding: 12, textAlign: 'left' }}>
              <div className="row" style={{ gap: 0 }}>
                {['games', 'sketch', 'food'].map((k, i) => (
                  <motion.div key={k} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.8 + i * 0.08 }} style={{ marginLeft: i ? -8 : 0 }}>
                    <Cover kind={k} rounded={8} style={{ width: 34, height: 34, border: '2px solid #fff' }} />
                  </motion.div>
                ))}
              </div>
              <span className="body-m strong" style={{ fontSize: 13 }}>{s.events.length + 5} events happening near you this weekend</span>
            </div>
          </Item>
        </Stagger>
      </div>
      <Footer><Button onClick={() => { updateUser({ onboarded: true }); nav.reset('home', {}, 'push') }}>Explore Around</Button></Footer>
    </div>
  )
}

