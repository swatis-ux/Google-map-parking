/* =====================================================================
   DATA
   Loads the sample data and turns raw parking lots into "items" the UI
   can show: price for the chosen vehicle, availability status, walking
   distance to the destination. Filtering and sorting also live here.
   ===================================================================== */

/* ---------- Labels and icons (edit wording here) ---------- */
export const FACILITIES = {
  ev_charging: { label: 'EV charging',   icon: 'ev_station' },
  covered:     { label: 'Covered',       icon: 'roofing' },
  accessible:  { label: 'Accessible',    icon: 'accessible' },
  open_24h:    { label: 'Open 24 hours', icon: 'schedule' },
  security:    { label: 'Security',      icon: 'shield' },
  valet:       { label: 'Valet',         icon: 'key' },
};

export const LOT_TYPES = {
  underground: { label: 'Underground', icon: 'garage' },
  multilevel:  { label: 'Multi-level', icon: 'apartment' },
  surface:     { label: 'Surface lot', icon: 'local_parking' },
  street:      { label: 'Street',      icon: 'add_road' },
};

export const PAYMENTS = {
  upi:    { label: 'UPI',    icon: 'qr_code_2' },
  fastag: { label: 'FASTag', icon: 'toll' },
  card:   { label: 'Card',   icon: 'credit_card' },
  cash:   { label: 'Cash',   icon: 'payments' },
};

export const VEHICLES = {
  car:         { label: 'Car',       icon: 'directions_car' },
  two_wheeler: { label: '2-wheeler', icon: 'two_wheeler' },
};

export const OPERATOR_TYPES = {
  government: { label: 'Government', short: 'Govt', icon: 'account_balance' },
  private:    { label: 'Private',    short: 'Private', icon: 'business' },
};

/* ---------- Loading ---------- */
export async function loadData() {
  const [parking, places] = await Promise.all([
    fetch('data/parking.geojson').then((r) => r.json()),
    fetch('data/destinations.json').then((r) => r.json()),
  ]);
  const lots = parking.features.map((f) => ({ ...f.properties, coords: f.geometry.coordinates }));
  return { lots, destinations: places.destinations, simulatedLocation: places.simulated_location };
}

/* ---------- Geometry ---------- */
/** Straight-line distance in metres between two [lng, lat] points. */
export function distanceMeters([lng1, lat1], [lng2, lat2]) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const WALK_DETOUR = 1.3;          // streets are not straight lines
const WALK_METERS_PER_MIN = 80;   // ≈ 4.8 km/h

/* ---------- Availability ---------- */
/**
 * available | filling | full | unknown
 * "filling" = 5 or fewer spaces, or under 15% of capacity.
 */
export function availabilityStatus(info, source) {
  if (source === 'unknown' || info.available == null) return 'unknown';
  if (info.available === 0) return 'full';
  if (info.available <= 5 || info.available / info.capacity < 0.15) return 'filling';
  return 'available';
}

export const STATUS_TEXT = {
  available: (n) => `Available · ${n} spaces`,
  filling:   (n) => `Filling up · ${n} left`,
  full:      ()  => 'Full now',
  unknown:   ()  => 'Availability unknown',
};

/* ---------- Building UI items ---------- */
/** Combine a lot with the chosen vehicle and destination. Returns null if the lot doesn't take that vehicle. */
export function toItem(lot, vehicle, destCoords) {
  const info = lot.vehicles[vehicle];
  if (!info) return null;
  const straight = distanceMeters(lot.coords, destCoords);
  const walkMeters = Math.round((straight * WALK_DETOUR) / 10) * 10;
  return {
    id: lot.id,
    lot,
    info,
    price: info.price_per_hour,
    isFree: info.price_per_hour === 0,
    status: availabilityStatus(info, lot.availability_source),
    straightMeters: straight,
    walkMeters,
    walkMin: Math.max(1, Math.round(walkMeters / WALK_METERS_PER_MIN)),
  };
}

/* ---------- Filters ---------- */
export const DEFAULT_FILTERS = Object.freeze({
  price: 'any',        // 'any' | 'free' | '20' | '50' | '100'  (max ₹ per hour)
  hideFull: false,
  facilities: [],      // keys of FACILITIES; lot must have all of them
  operator: 'any',     // 'any' | 'government' | 'private'
});

export function isDefaultFilters(f) {
  return f.price === 'any' && !f.hideFull && f.facilities.length === 0 && f.operator === 'any';
}

function matchesFilters(item, f) {
  if (f.price === 'free' && !item.isFree) return false;
  if (f.price !== 'any' && f.price !== 'free' && item.price > Number(f.price)) return false;
  if (f.hideFull && item.status === 'full') return false;
  if (f.operator !== 'any' && item.lot.operator_type !== f.operator) return false;
  for (const key of f.facilities) {
    if (!item.lot.facilities.includes(key)) return false;
  }
  return true;
}

/* ---------- Sorting ---------- */
export const SORTS = {
  distance: { label: 'Nearest',     fn: (a, b) => a.walkMeters - b.walkMeters },
  price:    { label: 'Cheapest',    fn: (a, b) => a.price - b.price || a.walkMeters - b.walkMeters },
  spaces:   { label: 'Most spaces', fn: (a, b) => (b.info.available ?? -1) - (a.info.available ?? -1) || a.walkMeters - b.walkMeters },
};

/* ---------- Search radius (edit the choices here) ---------- */
export const RADII = [1000, 1500, 2000];   // metres, straight line from the destination
export const DEFAULT_RADIUS = 1000;

export function radiusText(m) {
  return `${m / 1000} km`;
}

/**
 * Items for the current state: vehicle → filters → sort.
 *   all     → every matching lot in Delhi (drawn on the map)
 *   inRange → only those within the chosen radius (shown in the list)
 */
export function deriveItems(lots, state) {
  const all = lots
    .map((lot) => toItem(lot, state.vehicle, state.destination.coords))
    .filter(Boolean)
    .filter((item) => matchesFilters(item, state.filters))
    .sort(SORTS[state.sort].fn);
  all.forEach((item) => { item.inRange = item.straightMeters <= state.radius; });
  return { all, inRange: all.filter((item) => item.inRange) };
}

/* ---------- Formatting ---------- */
export function formatDistance(m) {
  return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`;
}

export function priceText(price) {
  return price === 0 ? 'Free' : `₹${price}`;
}

export function sourceText(lot) {
  if (lot.availability_source === 'live') return `Live · ${lot.updated_min_ago} min ago`;
  if (lot.availability_source === 'estimated') return 'Estimated';
  return '';
}
