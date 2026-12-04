// Seed data mirrors the content used across the Figma flows (Guwahati · Six Mile).

export type CategoryKey = 'food' | 'arts' | 'outdoors' | 'fitness' | 'games' | 'workshops' | 'music' | 'books' | 'other'

export const CATEGORIES: { key: CategoryKey; label: string; hint: string; chip: string }[] = [
  { key: 'food', label: 'Food & coffee', hint: 'Brunch, chai meets', chip: 'Food & coffee' },
  { key: 'arts', label: 'Arts & crafts', hint: 'Sketching, pottery, DIY', chip: 'Arts & crafts' },
  { key: 'outdoors', label: 'Outdoors', hint: 'Walks, hikes, cycling', chip: 'Outdoors' },
  { key: 'fitness', label: 'Fitness & sports', hint: 'Badminton, yoga, runs', chip: 'Fitness' },
  { key: 'games', label: 'Games', hint: 'Board games, quizzes', chip: 'Games' },
  { key: 'workshops', label: 'Workshops', hint: 'Skills, talks, languages', chip: 'Workshops' },
  { key: 'music', label: 'Music', hint: 'Jams, open mics', chip: 'Music' },
  { key: 'books', label: 'Books & talks', hint: 'Book clubs, AMAs', chip: 'Books' },
  { key: 'other', label: 'Others', hint: 'Something else? Name it yourself', chip: 'Others' },
]

export const categoryLabel = (k: CategoryKey) => CATEGORIES.find(c => c.key === k)?.label ?? k

export type Person = {
  id: string
  name: string
  initials: string
  tone: number // 0..4 avatar tint
  bio: string
  shared?: string
  isPrivate?: boolean
  photo?: string
}

export const PEOPLE: Record<string, Person> = {
  priya: { id: 'priya', name: 'Priya', initials: 'PR', tone: 1, bio: 'Catan, Codenames & chess · 14 hosted', photo: 'priya' },
  riya: { id: 'riya', name: 'Riya', initials: 'RI', tone: 3, bio: 'Sketches every Sunday', photo: 'riya' },
  arjun: { id: 'arjun', name: 'Arjun', initials: 'AR', tone: 2, bio: 'Plays doubles thrice a week' },
  meera: { id: 'meera', name: 'Meera', initials: 'ME', tone: 4, bio: 'Potter · Uzan Bazar studio' },
  ankit: { id: 'ankit', name: 'Ankit', initials: 'AK', tone: 0, bio: 'Product designer · new to Guwahati', shared: 'Both enjoy strategy games' },
  meghna: { id: 'meghna', name: 'Meghna', initials: 'MG', tone: 2, bio: 'Loves trivia nights', shared: 'Both enjoy chai meetups' },
  rahul: { id: 'rahul', name: 'Rahul', initials: 'RS', tone: 1, bio: 'Student, Cotton University' },
  sneha: { id: 'sneha', name: 'Sneha', initials: 'SN', tone: 3, bio: 'Weekend sketcher', shared: 'Both into sketching' },
  dev: { id: 'dev', name: 'Dev', initials: 'DV', tone: 4, bio: 'Prefers to keep profile private', isPrivate: true },
  nikita: { id: 'nikita', name: 'Nikita', initials: 'NB', tone: 1, bio: 'Loves Codenames' },
  arnab: { id: 'arnab', name: 'Arnab', initials: 'AD', tone: 1, bio: 'New to Six Mile' },
  tanvi: { id: 'tanvi', name: 'Tanvi', initials: 'TK', tone: 1, bio: 'Weekend sketcher' },
  kabir: { id: 'kabir', name: 'Kabir', initials: 'KB', tone: 0, bio: 'Runs on weekends' },
  isha: { id: 'isha', name: 'Isha', initials: 'IS', tone: 2, bio: 'Quiz nerd' },
  rohan: { id: 'rohan', name: 'Rohan', initials: 'RO', tone: 3, bio: 'Chai over coffee, always' },
}

export type VenueType = 'public' | 'cafe' | 'home' | 'online'
export type JoinMode = 'open' | 'approval'
export type Audience = 'everyone' | 'women' | 'men'

export type EventItem = {
  id: string
  title: string
  category: CategoryKey
  categoryName?: string // host-written label when category is 'other'
  cover: string
  tags: string[]
  date: string // YYYY-MM-DD
  start: string // HH:MM
  end: string
  area: string
  city: string
  distanceKm: number
  venueType: VenueType
  venueName: string
  address: string
  addressNote: string
  hostId: string
  capacity: number
  minGuests: number
  joinMode: JoinMode
  audience: Audience
  price: number
  included: string
  extra?: string
  description: string
  whatToDo: string
  going: string[]
  waitlist: string[]
  verifiedHome?: boolean
  status?: 'live' | 'cancelled' | 'completed' | 'draft'
  cancellation?: '3h' | '1d'
}

export const EVENTS: EventItem[] = [
  {
    id: 'board-games', title: 'Board Games & Chai', category: 'games', cover: 'games',
    tags: ['Games & Social', 'Beginner friendly'],
    date: '2026-11-21', start: '17:00', end: '19:00',
    area: 'Six Mile', city: 'Guwahati', distanceKm: 1.2, venueType: 'home',
    venueName: "Priya's place", address: 'House 14, Lakhimi Nagar, Six Mile', addressNote: 'Lakhimi Heights · Tower B, ground floor',
    hostId: 'priya', capacity: 12, minGuests: 4, joinMode: 'open', audience: 'everyone', price: 0,
    included: 'Chai & snacks are on the host',
    description: 'A relaxed evening of board games, chai and new friends. No experience needed.',
    whatToDo: 'Quick party games first, then Catan for anyone who wants a longer game. Codenames and chess on the side table.',
    going: ['ankit', 'meghna', 'rahul', 'sneha', 'dev', 'isha', 'rohan', 'kabir'], waitlist: [], verifiedHome: true,
  },
  {
    id: 'sunday-sketch', title: 'Sunday Sketch & Coffee', category: 'arts', cover: 'sketch',
    tags: ['Arts & crafts', 'Women only'],
    date: '2026-11-21', start: '16:00', end: '18:00',
    area: 'GS Road', city: 'Guwahati', distanceKm: 1.8, venueType: 'cafe',
    venueName: 'The Nook Café', address: 'The Nook Café, GS Road', addressNote: 'Venue: The Nook Café (public place)',
    hostId: 'riya', capacity: 10, minGuests: 3, joinMode: 'approval', audience: 'women', price: 0,
    included: 'Bring your own coffee money',
    description: 'A calm afternoon of sketching over coffee with other women nearby. Bring any sketchbook, all levels welcome.',
    whatToDo: 'Pick a corner of the café, sketch for an hour, then a slow show-and-tell over coffee.',
    going: ['sneha', 'meghna', 'isha', 'tanvi'], waitlist: [],
  },
  {
    id: 'badminton', title: 'Evening Badminton', category: 'fitness', cover: 'badminton',
    tags: ['Fitness', 'Intermediate'],
    date: '2026-11-22', start: '18:00', end: '20:00',
    area: 'Dispur', city: 'Guwahati', distanceKm: 3.1, venueType: 'public',
    venueName: 'Dispur Indoor Courts', address: 'Court 3, Dispur Indoor Stadium', addressNote: 'Public sports complex',
    hostId: 'arjun', capacity: 8, minGuests: 4, joinMode: 'open', audience: 'everyone', price: 100,
    included: 'Includes court booking and shuttlecocks',
    description: 'Friendly doubles rotation. Rackets available if you need one.',
    whatToDo: 'Warm-up rally, then 15-minute doubles rotations so everyone plays with everyone.',
    going: ['kabir', 'rohan', 'ankit', 'rahul', 'dev', 'isha'], waitlist: [],
  },
  {
    id: 'clay', title: 'Clay & Conversations', category: 'arts', cover: 'pottery',
    tags: ['Arts & crafts', 'Beginner friendly'],
    date: '2026-11-29', start: '11:00', end: '13:00',
    area: 'Uzan Bazar', city: 'Guwahati', distanceKm: 3.4, venueType: 'cafe',
    venueName: 'Mati Studio', address: 'Mati Studio, Uzan Bazar', addressNote: 'Partner studio',
    hostId: 'meera', capacity: 8, minGuests: 4, joinMode: 'open', audience: 'everyone', price: 350,
    included: 'Clay, wheel time and firing',
    description: 'Get your hands dirty on the wheel and leave with a cup you made.',
    whatToDo: 'A 20-minute demo, then wheel time in pairs. Pieces are fired and ready next week.',
    going: ['sneha', 'tanvi', 'isha', 'meghna', 'rohan', 'kabir'], waitlist: [],
  },
  {
    id: 'riverside', title: 'Riverside Sunset Walk', category: 'outdoors', cover: 'outdoors',
    tags: ['Outdoors', 'Easy pace'],
    date: '2026-11-22', start: '16:30', end: '18:00',
    area: 'Uzan Bazar Ghat', city: 'Guwahati', distanceKm: 4.2, venueType: 'public',
    venueName: 'Uzan Bazar Ghat', address: 'Uzan Bazar Ghat steps', addressNote: 'Meet at the ghat steps',
    hostId: 'arjun', capacity: 15, minGuests: 3, joinMode: 'open', audience: 'everyone', price: 0,
    included: 'Just bring water',
    description: 'A slow walk along the Brahmaputra, ending with chai as the sun goes down.',
    whatToDo: 'Walk 3 km along the river front, stop for photos, end with chai at the ghat.',
    going: ['kabir', 'rohan', 'isha'], waitlist: [],
  },
  {
    id: 'brunch', title: 'Sunday Brunch Club', category: 'food', cover: 'food',
    tags: ['Food & coffee', 'Newcomers'],
    date: '2026-11-22', start: '10:30', end: '12:30',
    area: 'Zoo Road', city: 'Guwahati', distanceKm: 2.6, venueType: 'cafe',
    venueName: 'Café Hendrix', address: 'Café Hendrix, Zoo Road', addressNote: 'Long table at the back',
    hostId: 'meera', capacity: 10, minGuests: 4, joinMode: 'open', audience: 'everyone', price: 0,
    included: 'Pay for your own order',
    description: 'Long table brunch for people new to the city. Come hungry.',
    whatToDo: 'Order, eat, swap city tips. Everyone gets two minutes to say what they are looking for.',
    going: ['isha', 'rohan', 'meghna', 'ankit', 'kabir'], waitlist: [],
  },
  {
    id: 'language', title: 'Assamese for Beginners', category: 'workshops', cover: 'workshop',
    tags: ['Workshops', 'Beginner friendly'],
    date: '2026-11-23', start: '18:30', end: '20:00',
    area: 'Six Mile', city: 'Guwahati', distanceKm: 0.8, venueType: 'cafe',
    venueName: 'Third Wave Library', address: 'Third Wave Library, Six Mile', addressNote: 'Upstairs reading room',
    hostId: 'priya', capacity: 12, minGuests: 4, joinMode: 'open', audience: 'everyone', price: 200,
    included: 'Printed phrase sheet and chai',
    description: 'Learn the 50 phrases you actually need: haggling, ordering, small talk.',
    whatToDo: 'Phrase drills in pairs, then a role-play at a pretend bazaar stall.',
    going: ['ankit', 'nikita', 'arnab'], waitlist: [],
  },
]

export const HOME_PLACE = { area: 'Six Mile', city: 'Guwahati', region: 'Guwahati, Assam' }

export const LOCALITIES = [
  { area: 'Six Mile', sub: 'Guwahati, Assam' },
  { area: 'Six Mile Junction', sub: 'Khanapara, Guwahati' },
  { area: 'Survey, Six Mile', sub: 'Beltola, Guwahati' },
  { area: 'Zoo Road', sub: 'Guwahati, Assam' },
  { area: 'Uzan Bazar', sub: 'Guwahati, Assam' },
  { area: 'Dispur', sub: 'Guwahati, Assam' },
  { area: 'Beltola', sub: 'Guwahati, Assam' },
  { area: 'Lachit Nagar', sub: 'Guwahati, Assam' },
]

export const INTERESTS = ['Board games', 'Chai', 'Sketching', 'Badminton', 'Trivia', 'Walks', 'Pottery', 'Brunch', 'Live music', 'Books']

export const AVATAR_TONES = [
  { bg: '#eeeefc', fg: '#5b5bd6' },
  { bg: '#ffe7d4', fg: '#f2540a' },
  { bg: '#e6f5ee', fg: '#1f7a50' },
  { bg: '#fdf3e1', fg: '#94600a' },
  { bg: '#f0ede8', fg: '#6e6e78' },
]

// ───────────── date helpers (the prototype is anchored on Fri 20 Nov 2026) ─────────────
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const TODAY = '2026-11-20'

export const parseDate = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd) }
export const fmtTime = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  const hh = ((h + 11) % 12) + 1
  return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}
export const fmtTimeShort = (t: string) => { const s = fmtTime(t); return s.endsWith(':00 PM') || s.endsWith(':00 AM') ? s.replace(':00', '') : s }
export const fmtDateLong = (d: string) => { const x = parseDate(d); return `${DAYS[x.getDay()]}, ${x.getDate()} ${MONTHS[x.getMonth()]}` }
export const fmtDateShort = (d: string) => { const x = parseDate(d); return `${DAYS[x.getDay()].slice(0, 3)}, ${x.getDate()} ${MONTHS[x.getMonth()].slice(0, 3)}` }
export const fmtDayMonth = (d: string) => { const x = parseDate(d); return `${x.getDate()} ${MONTHS[x.getMonth()].slice(0, 3)}` }
export const monthName = (m: number) => MONTHS[m]
export const durationHrs = (a: string, b: string) => {
  const [h1, m1] = a.split(':').map(Number); const [h2, m2] = b.split(':').map(Number)
  const mins = h2 * 60 + m2 - (h1 * 60 + m1)
  const h = mins / 60
  return `${Number.isInteger(h) ? h : h.toFixed(1)} hour${h === 1 ? '' : 's'}`
}
export const daysFromToday = (d: string) => Math.round((parseDate(d).getTime() - parseDate(TODAY).getTime()) / 86400000)
export const relDay = (d: string) => {
  const n = daysFromToday(d)
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  return fmtDateShort(d)
}
export const priceLabel = (p: number) => (p === 0 ? 'Free' : `₹${p}`)
export const PLATFORM_FEE = 0.05
