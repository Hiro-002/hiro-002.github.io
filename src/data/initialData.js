// Seed content, shown on first visit. Becomes the Supabase seed in Step 2.

export const profile = {
  name: 'Mirzo',
  handle: '@mirzo',
  city: 'Warsaw',
  status: 'Building',
  focus: { title: 'Ship the hub.', sub: 'Save for Japan.', progress: 35, label: 'Q1 2027' },
}

export const POST_TAGS = ['Life', 'Plans', 'Builds', 'Milestones']

export const posts = [
  { id: 'p-1', tag: 'Builds', title: 'Started building this hub', body: 'A corner of the internet I actually own. Journal, places, and the people who want to come along.', date: '2026-12-04' },
  { id: 'p-2', tag: 'Life', title: 'First snow over Praga', body: 'Walked the Vistula after work. The city goes quiet in a way that only happens once a year.', date: '2026-11-28' },
  { id: 'p-3', tag: 'Milestones', title: 'Emergency fund, done', body: 'Six months of expenses, parked. Fourteen months of boring consistency.', date: '2026-11-15' },
  { id: 'p-4', tag: 'Plans', title: 'Zakopane in February', body: 'One proper hike to Morskie Oko. No laptop.', date: '2026-11-09' },
]

export const PLACE_STATUSES = ['Wish', 'Planned', 'Visited']

export const places = [
  {
    id: 'wieliczka',
    name: 'Wieliczka Salt Mine',
    country: 'Poland',
    lat: 49.9833,
    lng: 20.0556,
    status: 'Planned',
    month: '2027-01',
    note: 'Day trip from Kraków.',
    about:
      "Seven centuries of salt mining, carved into chapels, lakes and chambers far underground. The tourist route ends in St. Kinga's Chapel, where even the chandeliers are salt.",
    facts: [
      { value: '135 m', label: 'Deepest point' },
      { value: '~3 h', label: 'Tour route' },
      { value: '1978', label: 'UNESCO' },
    ],
    website: 'https://www.wieliczka-saltmine.com/',
    cover: '',
    links: [
      { id: 'w1', title: 'Official website', url: 'https://www.wieliczka-saltmine.com/' },
      { id: 'w2', title: 'Directions', url: 'https://maps.google.com/?q=Wieliczka+Salt+Mine' },
    ],
    rsvps: [
      { id: 'r1', name: 'Kasia', choice: 'in', dates: ['2027-01-16', '2027-01-17'] },
      { id: 'r2', name: 'Aziz', choice: 'in', dates: ['2027-01-16', '2027-01-23'] },
      { id: 'r3', name: 'Tomek', choice: 'maybe', dates: ['2027-01-16', '2027-01-24'] },
    ],
    comments: [
      { id: 'c1', name: 'Kasia', tag: 'In', text: 'Been once, would go again. Weekend works.' },
      { id: 'c2', name: 'Tomek', tag: 'Maybe', text: 'Depends on the date, keep me posted.' },
      { id: 'c3', name: 'Aziz', tag: 'In', text: 'Finally. Tell me when you book.' },
    ],
  },
  {
    id: 'tokyo', name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, status: 'Planned', month: '2027-10',
    note: 'Two weeks, then Kyoto.', about: 'The big one. Two weeks: Tokyo first, then Kyoto by Shinkansen.',
    facts: [], website: '', cover: '',
    links: [{ id: 't1', title: 'Directions', url: 'https://maps.google.com/?q=Tokyo' }], rsvps: [], comments: [],
  },
  {
    id: 'zakopane', name: 'Zakopane', country: 'Poland', lat: 49.2992, lng: 19.9496, status: 'Planned', month: '2027-02',
    note: 'Morskie Oko, no laptop.', about: 'Long weekend in the Tatras.', facts: [], website: '', cover: '',
    links: [{ id: 'z1', title: 'Directions', url: 'https://maps.google.com/?q=Zakopane' }], rsvps: [], comments: [],
  },
  {
    id: 'barcelona', name: 'Barcelona', country: 'Spain', lat: 41.3874, lng: 2.1686, status: 'Wish', month: '2027-07',
    note: 'Gaudí and long lunches.', about: 'Bunkers del Carmel at sunset, long lunches in Gràcia.', facts: [], website: '', cover: '',
    links: [{ id: 'b1', title: 'Directions', url: 'https://maps.google.com/?q=Barcelona' }], rsvps: [], comments: [],
  },
  {
    id: 'sydney', name: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093, status: 'Wish', month: '',
    note: 'Bondi to Coogee.', about: 'The coastal walk, and the Opera House from the water.', facts: [], website: '', cover: '',
    links: [{ id: 's1', title: 'Directions', url: 'https://maps.google.com/?q=Sydney' }], rsvps: [], comments: [],
  },
  {
    id: 'warsaw', name: 'Warsaw', country: 'Poland', lat: 52.2297, lng: 21.0122, status: 'Visited', month: '',
    note: 'Home base.', about: 'Home. Old Town to Łazienki at golden hour.', facts: [], website: '', cover: '',
    links: [{ id: 'wa1', title: 'Directions', url: 'https://maps.google.com/?q=Warsaw' }], rsvps: [], comments: [],
  },
]

export const CITY_PRESETS = [
  { name: 'Kraków', country: 'Poland', lat: 50.0647, lng: 19.945 },
  { name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
  { name: 'Rome', country: 'Italy', lat: 41.9028, lng: 12.4964 },
  { name: 'Lisbon', country: 'Portugal', lat: 38.7223, lng: -9.1393 },
  { name: 'Istanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784 },
  { name: 'Samarkand', country: 'Uzbekistan', lat: 39.6542, lng: 66.9597 },
  { name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708 },
  { name: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.978 },
  { name: 'New York', country: 'USA', lat: 40.7128, lng: -74.006 },
  { name: 'Reykjavík', country: 'Iceland', lat: 64.1466, lng: -21.9426 },
]

// General links that don't belong to a place.
export const links = [
  { id: 'l-1', title: 'Linear', url: 'https://linear.app' },
  { id: 'l-2', title: 'Supabase', url: 'https://supabase.com' },
  { id: 'l-3', title: 'Bogleheads', url: 'https://www.bogleheads.org/wiki/Main_Page' },
  { id: 'l-4', title: 'Godly', url: 'https://godly.website' },
]
