import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

// Transition vocabulary taken from the Figma prototype wiring:
//   push      → PUSH / LEFT   320ms ease-in-out   (forward)
//   pop       → PUSH / RIGHT  320ms ease-in-out   (back)
//   fade      → DISSOLVE      150ms ease-out      (tab switches)
//   smart     → SMART_ANIMATE 300ms ease-in-out   (state changes, sheet → screen)
//   rise      → "· enter" frames, SMART_ANIMATE 600ms (success screens bloom in)
export type Transition = 'push' | 'pop' | 'fade' | 'smart' | 'rise' | 'none'
export type Route = { key: string; name: string; params: Record<string, any> }

export const EASE_IN_OUT = [0.42, 0, 0.58, 1] as const
export const EASE_OUT = [0, 0, 0.58, 1] as const
export const SPRING = { type: 'spring', stiffness: 520, damping: 34, mass: 0.8 } as const

const variants: Variants = {
  initial: (t: Transition) => {
    switch (t) {
      case 'push': return { x: '100%', opacity: 1, scale: 1 }
      case 'pop': return { x: '-100%', opacity: 1, scale: 1 }
      case 'fade': return { opacity: 0, x: 0, scale: 1 }
      case 'smart': return { opacity: 0, scale: 0.985, x: 0 }
      case 'rise': return { opacity: 0, x: 0, scale: 1 }
      default: return { opacity: 1, x: 0 }
    }
  },
  animate: (t: Transition) => ({
    x: 0, opacity: 1, scale: 1,
    transition: t === 'fade' ? { duration: 0.15, ease: EASE_OUT }
      : t === 'smart' ? { duration: 0.3, ease: EASE_IN_OUT }
      : t === 'rise' ? { duration: 0.2, ease: EASE_OUT }
      : t === 'none' ? { duration: 0 }
      : { duration: 0.32, ease: EASE_IN_OUT },
  }),
  exit: (t: Transition) => {
    switch (t) {
      case 'push': return { x: '-100%', transition: { duration: 0.32, ease: EASE_IN_OUT } }
      case 'pop': return { x: '100%', transition: { duration: 0.32, ease: EASE_IN_OUT } }
      case 'fade': return { opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }
      case 'smart': return { opacity: 0, scale: 1.01, transition: { duration: 0.3, ease: EASE_IN_OUT } }
      case 'rise': return { opacity: 0, transition: { duration: 0.2, ease: EASE_OUT } }
      default: return { opacity: 0, transition: { duration: 0 } }
    }
  },
}

type Toast = { id: number; text: string; icon?: 'check' | 'info' | 'undo'; action?: { label: string; run: () => void }; aboveTabs?: boolean }
export type PushNote = { id: number; title: string; body: string; onTap?: () => void }

type NavCtx = {
  stack: Route[]
  top: Route
  go: (name: string, params?: Record<string, any>, t?: Transition) => void
  replace: (name: string, params?: Record<string, any>, t?: Transition) => void
  back: (t?: Transition) => void
  backTo: (name: string, t?: Transition) => void
  reset: (name: string, params?: Record<string, any>, t?: Transition) => void
  toast: (text: string, opts?: Omit<Toast, 'id' | 'text'>) => void
  notify: (p: Omit<PushNote, 'id'>, delay?: number) => void
}

const Ctx = createContext<NavCtx | null>(null)
let rk = 0
const mk = (name: string, params: Record<string, any> = {}): Route => ({ key: `${name}-${rk++}`, name, params })

export function NavProvider({ initial, children }: { initial: string; children: (n: { top: Route; transition: Transition; toast: Toast | null; push: PushNote | null; dismissPush: () => void; dismissToast: () => void }) => ReactNode }) {
  const [stack, setStack] = useState<Route[]>(() => [mk(initial)])
  const [transition, setTransition] = useState<Transition>('none')
  const [toast, setToast] = useState<Toast | null>(null)
  const [push, setPush] = useState<PushNote | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const pushTimer = useRef<number | undefined>(undefined)
  const busy = useRef(0)

  // Guard against double taps firing two navigations mid-transition.
  const guard = () => { const n = Date.now(); if (n - busy.current < 260) return false; busy.current = n; return true }

  const go = useCallback((name: string, params?: Record<string, any>, t: Transition = 'push') => {
    if (!guard()) return
    setTransition(t); setStack(s => [...s, mk(name, params)])
  }, [])
  const replace = useCallback((name: string, params?: Record<string, any>, t: Transition = 'push') => {
    setTransition(t); setStack(s => [...s.slice(0, -1), mk(name, params)])
  }, [])
  const back = useCallback((t: Transition = 'pop') => {
    if (!guard()) return
    setTransition(t); setStack(s => (s.length > 1 ? s.slice(0, -1) : s))
  }, [])
  const backTo = useCallback((name: string, t: Transition = 'pop') => {
    setTransition(t)
    setStack(s => { const i = s.map(r => r.name).lastIndexOf(name); return i >= 0 ? s.slice(0, i + 1) : [...s, mk(name)] })
  }, [])
  const reset = useCallback((name: string, params?: Record<string, any>, t: Transition = 'fade') => {
    setTransition(t); setStack([mk(name, params)])
  }, [])
  const showToast = useCallback((text: string, opts?: Omit<Toast, 'id' | 'text'>) => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), text, ...opts })
    toastTimer.current = window.setTimeout(() => setToast(null), opts?.action ? 4200 : 2600)
  }, [])
  const notify = useCallback((p: Omit<PushNote, 'id'>, delay = 0) => {
    window.setTimeout(() => {
      window.clearTimeout(pushTimer.current)
      setPush({ ...p, id: Date.now() })
      pushTimer.current = window.setTimeout(() => setPush(null), 5200)
      if ('vibrate' in navigator) try { navigator.vibrate?.(12) } catch { /* ignore */ }
    }, delay)
  }, [])

  // Hardware / browser back support.
  useEffect(() => {
    const onPop = () => { if (stack.length > 1) { setTransition('pop'); setStack(s => s.slice(0, -1)) } }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [stack.length])

  const top = stack[stack.length - 1]
  const value = useMemo<NavCtx>(() => ({ stack, top, go, replace, back, backTo, reset, toast: showToast, notify }), [stack, top, go, replace, back, backTo, reset, showToast, notify])
  // Exposed for automated walkthroughs (Playwright smoke tests).
  ;(window as any).__nav = value
  return (
    <Ctx.Provider value={value}>
      {children({ top, transition, toast, push, dismissPush: () => setPush(null), dismissToast: () => setToast(null) })}
    </Ctx.Provider>
  )
}

export function useNav() {
  const v = useContext(Ctx)
  if (!v) throw new Error('NavProvider missing')
  return v
}

export function ScreenHost({ route, transition, render }: { route: Route; transition: Transition; render: (r: Route) => ReactNode }) {
  return (
    <AnimatePresence initial={false} custom={transition} mode="sync">
      <motion.div
        key={route.key}
        className="screen-wrap"
        custom={transition}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{ position: 'absolute', inset: 0 }}
      >
        {render(route)}
      </motion.div>
    </AnimatePresence>
  )
}
