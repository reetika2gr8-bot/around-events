import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, RotateCcw, Signal, Wifi, BatteryFull } from 'lucide-react'
import { StoreProvider, useStore } from './store'
import { NavProvider, ScreenHost, EASE_OUT, type Route } from './nav'
import * as O from './screens/Onboarding'
import * as D from './screens/Discover'
import * as P from './screens/Plans'
import * as H from './screens/Host'

const TAB_ROUTES = ['home', 'explore', 'plans', 'me']
const DARK_ROUTES = ['verify']

function useNative() {
  const q = '(max-width: 520px)'
  const [native, setNative] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setNative(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return native
}

// On desktop, shrink the 390×844 device frame so it always fits the window height.
function useFit(native: boolean) {
  useEffect(() => {
    const root = document.documentElement
    const on = () => {
      const fit = native ? 1 : Math.min(1, (window.innerHeight - 48) / 864, (window.innerWidth - 32) / 410)
      root.style.setProperty('--fit', String(Math.max(0.5, fit)))
    }
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [native])
}

function Clock() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => { const i = window.setInterval(() => setT(new Date()), 30_000); return () => window.clearInterval(i) }, [])
  return <span>{t.getHours() % 12 || 12}:{String(t.getMinutes()).padStart(2, '0')}</span>
}

function Screen({ r }: { r: Route }) {
  const { event } = useStore()
  const p = r.params as any
  switch (r.name) {
    // Onboarding
    case 'welcome': return <O.Welcome />
    case 'signup': return <O.PhoneEntry mode="signup" />
    case 'login': return <O.PhoneEntry mode="login" />
    case 'otp': return <O.Otp mode={p.mode ?? 'signup'} />
    case 'profile': return <O.Profile />
    case 'location': return <O.Location />
    case 'manualLocation': return <O.ManualLocation />
    case 'locationFound': return <O.LocationFound />
    case 'allSet': return <O.AllSet />
    // Discover
    case 'home': return <D.Home />
    case 'explore': return <D.Explore focus={p.focus} />
    case 'event': return event(p.id) ? <D.EventDetails id={p.id} /> : <D.Missing />
    case 'attendees': return <D.Attendees id={p.id} />
    // Joining & plans
    case 'join': {
      const e = event(p.id)
      if (!e) return <D.Missing />
      return <P.JoinScreen id={p.id} variant={p.variant ?? P.joinVariant(e)} />
    }
    case 'joined': return <P.Joined id={p.id} />
    case 'requested': return <P.Requested id={p.id} />
    case 'waitlisted': return <P.Waitlisted id={p.id} />
    case 'declined': return <P.Declined id={p.id} />
    case 'plans': return <P.MyPlans />
    case 'plan': return <P.PlanDetails id={p.id} />
    case 'guestChat': return <P.GuestChat id={p.id} />
    case 'postEvent': return <P.PostEvent id={p.id} />
    case 'notifications': return <P.Notifications audience={p.audience ?? 'guest'} />
    case 'me': return <P.Me />
    // Hosting
    case 'startHosting': return <H.StartHosting />
    case 'hostType': return <H.HostType />
    case 'hostDetails': return <H.HostDetails />
    case 'hostDate': return <H.HostDate />
    case 'hostLocation': return <H.HostLocation />
    case 'hostCapacity': return <H.HostCapacity />
    case 'hostPrice': return <H.HostPrice />
    case 'hostPreview': return <H.HostPreview />
    case 'published': return <H.Published id={p.id} />
    case 'editEvent': return <H.EditEvent id={p.id} />
    case 'dashboard': return <H.Dashboard id={p.id} fresh={p.fresh} />
    case 'waitlist': return <H.Waitlist id={p.id} />
    case 'cancelled': return <H.Cancelled id={p.id} />
    case 'requests': return <H.Requests id={p.id} tab={p.tab} />
    case 'hostChat': return <H.HostChat id={p.id} />
    case 'eventDay': return <H.EventDay id={p.id} />
    case 'verify': return <H.Verify id={p.id} />
    case 'live': return <H.Live id={p.id} />
    case 'summary': return <H.Summary id={p.id} />
    default: return <D.Missing />
  }
}

function Shell() {
  const { s } = useStore()
  const native = useNative()
  useFit(native)
  return (
    <div className="stage">
      <aside className="stage-aside">
        <h1>around<span>.</span></h1>
        Host small, safe meetups near you, or find one to join tonight. This is a working prototype: every flow from the design is live, with simulated hosts, payments and check-ins.
        <div className="kbd">Demo OTP: <b>482916</b></div>
      </aside>
      <div className={`device${native ? ' native' : ''}`}>
        <NavProvider initial={s.user.onboarded ? 'home' : 'welcome'}>
          {({ top, transition, toast, push, dismissPush, dismissToast }) => (
            <>
              <div className={`status-bar${DARK_ROUTES.includes(top.name) ? ' dark' : ''}`}>
                <Clock />
                <span className="icons"><Signal size={15} strokeWidth={2.5} /><Wifi size={15} strokeWidth={2.5} /><BatteryFull size={20} strokeWidth={2} /></span>
              </div>
              <ScreenHost route={top} transition={transition} render={r => <Screen r={r} />} />
              <AnimatePresence>
                {TAB_ROUTES.includes(top.name) && (
                  <motion.div key="tabs" initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ duration: 0.28, ease: EASE_OUT }} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 40 }}>
                    <D.TabBar active={top.name} />
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {toast && (
                  <motion.div
                    key={toast.id}
                    className={`toast${toast.aboveTabs || TAB_ROUTES.includes(top.name) ? ' above-tabs' : ''}`}
                    initial={{ y: 24, opacity: 0, scale: 0.96 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 16, opacity: 0, transition: { duration: 0.18 } }}
                    transition={{ type: 'spring', stiffness: 520, damping: 34 }}
                    role="status"
                  >
                    {toast.icon === 'info' ? <Info size={18} /> : toast.icon === 'undo' ? <RotateCcw size={18} /> : <CheckCircle2 size={18} color="#4ade80" />}
                    <span className="grow">{toast.text}</span>
                    {toast.action && <button className="undo" onClick={() => { toast.action!.run(); dismissToast() }}>{toast.action.label}</button>}
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {push && (
                  <motion.button
                    key={push.id}
                    className="push"
                    initial={{ y: -120, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -120, opacity: 0, transition: { duration: 0.25 } }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    drag="y"
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0.8, bottom: 0.1 }}
                    onDragEnd={(_, i) => { if (i.offset.y < -30 || i.velocity.y < -300) dismissPush() }}
                    onClick={() => { push.onTap?.(); dismissPush() }}
                  >
                    <span className="app-ic">a.</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span className="meta"><span>around.</span><span>now</span></span>
                      <span className="t" style={{ display: 'block' }}>{push.title}</span>
                      <span className="s" style={{ display: 'block' }}>{push.body}</span>
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
              <div id="overlay-root" />
            </>
          )}
        </NavProvider>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
