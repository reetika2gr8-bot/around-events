import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { EVENTS, PEOPLE, type Audience, type CategoryKey, type EventItem, type JoinMode, type VenueType } from './data'

// ───────────────────────── Types ─────────────────────────
export type JoinStatus = 'confirmed' | 'pending' | 'waitlisted' | 'declined' | 'withdrawn' | 'cancelled'
export type Join = { status: JoinStatus; spots: number; position?: number; note?: string; at: number; paid?: number }

export type HostRequest = { id: string; eventId: string; personId: string; note: string; interests: string[]; ago: string; status: 'pending' | 'approved' | 'declined' }
export type Msg = { id: string; from: string; text: string; time: string; update?: boolean }
export type Notif = { id: string; audience: 'guest' | 'host'; title: string; body: string; time: string; route?: { name: string; params?: Record<string, unknown> }; read?: boolean }
export type CheckState = 'expected' | 'late' | 'way' | 'checked' | 'failed'

export type User = {
  onboarded: boolean
  phone: string
  name: string
  gender?: 'Female' | 'Male' | 'Prefer not to say'
  dob?: string
  photo: boolean
  area: string
  city: string
  radius: number
  interests: string[]
  feedInterests?: string[] // picked in the "What are you into?" sheet
  feedDismissed?: boolean
}

export type Draft = {
  category?: CategoryKey
  categoryName?: string
  title: string
  description: string
  whatToDo: string
  date: string
  start: string
  end: string
  repeat: boolean
  venueType: VenueType
  society: 'home' | 'clubhouse'
  capacity: number
  minGuests: number
  joinMode: JoinMode
  visibility: 'everyone' | 'interests'
  audience: Audience
  paid: boolean
  price: number
  included: string
  extra: string
  cancellation: '3h' | '1d'
}

export const emptyDraft = (): Draft => ({
  category: 'games',
  title: 'Board Games & Chai',
  description: 'A relaxed evening of board games, chai and new friends. No experience needed.',
  whatToDo: 'Quick party games first, then Catan for anyone who wants a longer game.',
  date: '2026-11-21', start: '17:00', end: '19:00', repeat: false,
  venueType: 'home', society: 'home',
  capacity: 12, minGuests: 4, joinMode: 'approval', visibility: 'everyone', audience: 'everyone',
  paid: false, price: 150, included: 'Chai, snacks and 10+ board games', extra: '', cancellation: '3h',
})

type State = {
  user: User
  events: EventItem[]
  joins: Record<string, Join>
  saved: string[]
  requests: HostRequest[]
  messages: Record<string, Msg[]>
  notifications: Notif[]
  draft: Draft
  hostedId?: string
  checkins: Record<string, Record<string, CheckState>>
  liveStartedAt?: string
  feedback: Record<string, { stars: number; tags: string[]; note: string }>
  connections: Record<string, 'requested'>
}

const initial = (): State => ({
  user: { onboarded: false, phone: '', name: '', photo: false, area: 'Six Mile', city: 'Guwahati', radius: 5, interests: ['Board games', 'Chai', 'Sketching'] },
  events: EVENTS,
  joins: {
    'sunday-sketch': { status: 'pending', spots: 1, at: 1, note: 'Would love to join!' },
    badminton: { status: 'waitlisted', spots: 1, position: 2, at: 2 },
    clay: { status: 'cancelled', spots: 1, at: 3, paid: 350 },
  },
  saved: [],
  requests: [],
  messages: {},
  notifications: [
    { id: 'n-g1', audience: 'guest', title: 'A spot opened up', body: "Evening Badminton · It's held for you until 4:04 PM.", time: '1:40 PM', route: { name: 'join', params: { id: 'badminton' } } },
    { id: 'n-g2', audience: 'guest', title: 'Event cancelled by host', body: 'Clay & Conversations · ₹350 refunded to your UPI.', time: 'Yesterday' },
  ],
  draft: emptyDraft(),
  checkins: {},
  feedback: {},
  connections: { meghna: 'requested' },
})

const KEY = 'around.v1'
const load = (): State => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial(), ...JSON.parse(raw) }
  } catch { /* ignore */ }
  return initial()
}

// ───────────────────────── Context ─────────────────────────
type Ctx = ReturnType<typeof useStoreImpl>
const StoreCtx = createContext<Ctx | null>(null)

let uid = 0
const nid = (p: string) => `${p}-${Date.now().toString(36)}-${uid++}`
const nowTime = () => { const d = new Date(); const h = d.getHours(); return `${((h + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }

function useStoreImpl() {
  const [s, setS] = useState<State>(load)
  const sRef = useRef(s)
  sRef.current = s
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ } }, [s])

  const set = useCallback((fn: (s: State) => Partial<State>) => setS(prev => ({ ...prev, ...fn(prev) })), [])

  const event = useCallback((id: string) => sRef.current.events.find(e => e.id === id), [])

  const actions = useMemo(() => ({
    reset: () => { try { localStorage.removeItem(KEY) } catch { /* ignore */ } setS(initial()) },
    updateUser: (u: Partial<User>) => set(s => ({ user: { ...s.user, ...u } })),
    toggleSaved: (id: string) => set(s => ({ saved: s.saved.includes(id) ? s.saved.filter(x => x !== id) : [...s.saved, id] })),

    // guest
    join: (id: string, spots: number, paid?: number) => set(s => {
      const e = s.events.find(x => x.id === id)!
      return {
        joins: { ...s.joins, [id]: { status: 'confirmed', spots, at: Date.now(), paid } },
        events: s.events.map(x => x.id === id ? { ...x, going: x.going.includes('me') ? x.going : [...x.going, 'me'] } : x),
        notifications: e.hostId === 'me' ? s.notifications : s.notifications,
      }
    }),
    requestJoin: (id: string, note: string) => set(s => ({ joins: { ...s.joins, [id]: { status: 'pending', spots: 1, note, at: Date.now() } } })),
    resolveRequest: (id: string, approved: boolean) => set(s => {
      const j = s.joins[id]; if (!j || j.status !== 'pending') return {}
      const e = s.events.find(x => x.id === id)!
      const host = PEOPLE[e.hostId]?.name ?? 'The host'
      return {
        joins: { ...s.joins, [id]: { ...j, status: approved ? 'confirmed' : 'declined' } },
        events: approved ? s.events.map(x => x.id === id ? { ...x, going: [...x.going, 'me'] } : x) : s.events,
        notifications: [{ id: nid('n'), audience: 'guest', title: approved ? `${host} approved your request` : 'Request not approved', body: approved ? `You're in for ${e.title}` : `${e.title} · ${host} couldn't take more people this time.`, time: 'now', route: { name: approved ? 'joined' : 'declined', params: { id } } }, ...s.notifications],
      }
    }),
    joinWaitlist: (id: string) => set(s => {
      const e = s.events.find(x => x.id === id)!
      const position = e.waitlist.length + 3
      return { joins: { ...s.joins, [id]: { status: 'waitlisted', spots: 1, position, at: Date.now() } }, events: s.events.map(x => x.id === id ? { ...x, waitlist: [...x.waitlist, 'me'] } : x) }
    }),
    withdraw: (id: string) => set(s => ({
      joins: { ...s.joins, [id]: { ...s.joins[id], status: 'withdrawn' } },
      events: s.events.map(x => x.id === id ? { ...x, going: x.going.filter(p => p !== 'me'), waitlist: x.waitlist.filter(p => p !== 'me') } : x),
    })),
    undoWithdraw: (id: string, prev: Join) => set(s => ({
      joins: { ...s.joins, [id]: prev },
      events: s.events.map(x => x.id === id && prev.status === 'confirmed' ? { ...x, going: [...x.going, 'me'] } : x),
    })),
    setFeedback: (id: string, f: { stars: number; tags: string[]; note: string }) => set(s => ({ feedback: { ...s.feedback, [id]: f } })),
    connect: (pid: string) => set(s => ({ connections: { ...s.connections, [pid]: 'requested' } })),
    markRead: (aud: 'guest' | 'host') => set(s => ({ notifications: s.notifications.map(n => n.audience === aud ? { ...n, read: true } : n) })),
    pushNotif: (n: Omit<Notif, 'id'>) => set(s => ({ notifications: [{ ...n, id: nid('n') }, ...s.notifications] })),

    // host
    updateDraft: (d: Partial<Draft>) => set(s => ({ draft: { ...s.draft, ...d } })),
    publish: () => {
      const s = sRef.current
      const d = s.draft
      const id = s.hostedId && s.events.some(e => e.id === s.hostedId && e.status !== 'cancelled' && e.status !== 'completed') ? s.hostedId : nid('ev')
      const ev: EventItem = {
        id, title: d.title || 'Untitled gathering', category: d.category ?? 'games', categoryName: d.category === 'other' ? d.categoryName?.trim() : undefined, cover: coverFor(d.category),
        tags: [d.category === 'other' ? (d.categoryName?.trim() || 'Others') : labelFor(d.category), 'Beginner friendly'],
        date: d.date, start: d.start, end: d.end, area: s.user.area || 'Six Mile', city: s.user.city || 'Guwahati', distanceKm: 0,
        venueType: d.venueType, venueName: d.venueType === 'home' ? `${s.user.name || 'Your'}'s place` : d.venueType === 'online' ? 'Video call' : 'Venue',
        address: d.venueType === 'home' ? 'House 14, Lakhimi Nagar, Six Mile' : `${s.user.area}, ${s.user.city}`,
        addressNote: d.venueType === 'home' ? 'Lakhimi Heights · Tower B' : '',
        hostId: 'me', capacity: d.capacity, minGuests: d.minGuests, joinMode: d.joinMode, audience: d.audience,
        price: d.paid ? d.price : 0, included: d.included, extra: d.extra, description: d.description, whatToDo: d.whatToDo,
        going: [], waitlist: [], status: 'live', cancellation: d.cancellation, verifiedHome: d.venueType === 'home',
      }
      set(st => ({ events: [ev, ...st.events.filter(e => e.id !== id)], hostedId: id, requests: st.requests.filter(r => r.eventId !== id), checkins: { ...st.checkins, [id]: {} }, liveStartedAt: undefined }))
      return id
    },
    seedHostActivity: (id: string) => set(s => {
      const e = s.events.find(x => x.id === id); if (!e || e.going.length) return {}
      const going = ['ankit', 'meghna', 'sneha', 'kabir', 'isha', 'rohan'].slice(0, Math.min(6, e.capacity - 1))
      return {
        events: s.events.map(x => x.id === id ? { ...x, going } : x),
        requests: [
          { id: nid('r'), eventId: id, personId: 'nikita', note: 'Hi! I just moved to Six Mile and love Codenames. Would love to join.', interests: ['Strategy games', 'Chai'], ago: '5 hours ago', status: 'pending' },
          { id: nid('r'), eventId: id, personId: 'arnab', note: '', interests: ['Board games'], ago: '3 hours ago', status: 'pending' },
        ],
        messages: { ...s.messages, [id]: [
          { id: nid('m'), from: 'me', text: 'Looking forward to seeing everyone on Saturday!', time: 'Thu 6:10 PM' },
          { id: nid('m'), from: 'ankit', text: "Can't wait! Should I bring anything?", time: 'Thu 6:24 PM' },
          { id: nid('m'), from: 'me', text: 'Nothing at all, just bring yourself. Chai is on me.', time: 'Thu 6:30 PM' },
        ] },
        checkins: { ...s.checkins, [id]: Object.fromEntries(going.map((p, i) => [p, i === 2 ? 'late' : 'expected'])) },
      }
    }),
    incomingRequest: (id: string) => set(s => ({
      requests: [{ id: nid('r'), eventId: id, personId: 'rahul', note: "Hi! I've just moved to Six Mile and I'm a big Codenames fan. Would love to join.", interests: ['Board games'], ago: 'Just now', status: 'pending' }, ...s.requests.filter(r => !(r.eventId === id && r.personId === 'rahul'))],
      notifications: [{ id: nid('n'), audience: 'host', title: 'New join request', body: `Rahul wants to join ${s.events.find(e => e.id === id)?.title}. Tap to review.`, time: 'now', route: { name: 'requests', params: { id } } }, ...s.notifications],
    })),
    decideRequest: (rid: string, approved: boolean) => set(s => {
      const r = s.requests.find(x => x.id === rid); if (!r) return {}
      return {
        requests: s.requests.map(x => x.id === rid ? { ...x, status: approved ? 'approved' : 'declined' } : x),
        events: approved ? s.events.map(e => e.id === r.eventId ? { ...e, going: [...e.going, r.personId] } : e) : s.events,
        checkins: approved ? { ...s.checkins, [r.eventId]: { ...(s.checkins[r.eventId] ?? {}), [r.personId]: 'expected' } } : s.checkins,
      }
    }),
    undoDecision: (rid: string) => set(s => {
      const r = s.requests.find(x => x.id === rid); if (!r) return {}
      return {
        requests: s.requests.map(x => x.id === rid ? { ...x, status: 'pending' } : x),
        events: r.status === 'approved' ? s.events.map(e => e.id === r.eventId ? { ...e, going: e.going.filter(p => p !== r.personId) } : e) : s.events,
      }
    }),
    sendMessage: (id: string, text: string, update: boolean) => set(s => ({ messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), { id: nid('m'), from: 'me', text, time: nowTime(), update }] } })),
    replyFrom: (id: string, from: string, text: string) => set(s => ({ messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), { id: nid('m'), from, text, time: nowTime() }] } })),
    cancelEvent: (id: string) => set(s => ({ events: s.events.map(e => e.id === id ? { ...e, status: 'cancelled' } : e) })),
    editEvent: (id: string, patch: Partial<EventItem>) => set(s => ({ events: s.events.map(e => e.id === id ? { ...e, ...patch } : e) })),
    setCheck: (id: string, pid: string, c: CheckState) => set(s => ({ checkins: { ...s.checkins, [id]: { ...(s.checkins[id] ?? {}), [pid]: c } } })),
    startLive: () => set(() => ({ liveStartedAt: nowTime() })),
    completeEvent: (id: string) => set(s => ({ events: s.events.map(e => e.id === id ? { ...e, status: 'completed' } : e) })),
    increaseCapacity: (id: string, by: number) => set(s => ({ events: s.events.map(e => e.id === id ? { ...e, capacity: e.capacity + by } : e) })),
    offerSpot: (id: string, pid: string) => set(s => ({ events: s.events.map(e => e.id === id ? { ...e, waitlist: e.waitlist.filter(p => p !== pid) } : e) })),
    fillEvent: (id: string) => set(s => ({ events: s.events.map(e => {
      if (e.id !== id) return e
      const pool = Object.keys(PEOPLE).filter(p => !e.going.includes(p) && !['priya', 'riya', 'arjun', 'meera'].includes(p))
      const need = Math.max(0, e.capacity - e.going.length)
      const going = [...e.going, ...pool.slice(0, need)]
      const rest = ['rahul', 'nikita', 'arnab', 'tanvi'].filter(p => !going.includes(p))
      return { ...e, going, waitlist: rest.length ? rest : ['rahul', 'nikita', 'arnab', 'tanvi'] }
    }) })),
  }), [set])

  return { s, event, ...actions }
}

const coverFor = (c?: CategoryKey) => ({ food: 'food', arts: 'sketch', outdoors: 'outdoors', fitness: 'badminton', games: 'games', workshops: 'workshop', music: 'workshop', books: 'workshop', other: 'other' } as const)[c ?? 'games']
const labelFor = (c?: CategoryKey) => ({ food: 'Food & coffee', arts: 'Arts & crafts', outdoors: 'Outdoors', fitness: 'Fitness', games: 'Games & Social', workshops: 'Workshops', music: 'Music', books: 'Books & talks', other: 'Others' } as const)[c ?? 'games']

export function StoreProvider({ children }: { children: ReactNode }) {
  const v = useStoreImpl()
  return <StoreCtx.Provider value={v}>{children}</StoreCtx.Provider>
}
export function useStore() {
  const v = useContext(StoreCtx)
  if (!v) throw new Error('StoreProvider missing')
  return v
}
export const personName = (id: string, me = 'You') => (id === 'me' ? me : PEOPLE[id]?.name ?? id)
