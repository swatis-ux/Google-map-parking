# Iteration log

## Iteration 2: City-wide data + search radius

**Goal:** go from one neighbourhood to most of Delhi using real parking locations, and let people choose how far from their destination they are willing to park.

**Built**
- **658 parking lots** across Delhi (≈ 35 × 39 km): 634 real OpenStreetMap parking locations plus the 24 Connaught Place lots from iteration 1
- Real OSM details are kept when present (name, free/paid, lot type, capacity, operator). Prices, availability, hours and facilities are sample values, generated the same way every time by `scripts/build_parking_data.py`
- Private parking (residential, staff-only) and duplicates are left out
- Unnamed lots are called **"Parking"**, with the locality in the address
- **42 searchable destinations** (was 12): markets, monuments, stations, hospitals, malls and the airport
- **Search radius chip**: Within 1 km / 1.5 km / 2 km. The list shows only lots inside the radius, and the count reads "20 spots within 1 km"
- The radius is drawn on the map as a soft disc with a dashed edge. Changing it zooms the map to fit the circle
- Lots outside the radius stay on the map, faded, so the wider picture is still visible
- Empty state offers the next radius ("Show within 1.5 km"), then clearing filters
- Details of OSM lots link to the original OpenStreetMap feature
- Map can't be panned far outside Delhi
- Performance: price pills are created only for lots near the view, so 658 lots stay smooth

**What the data shows:** OSM coverage is uneven. Central New Delhi and South Delhi are well mapped; parts of North, West and East Delhi have few lots (e.g. Red Fort: 0 within 1 km, 11 within 2 km).

## Iteration 1: Discover → Filter → Details

**Goal:** show nearby parking on a Google Maps–style map, let drivers narrow it down by price, availability, facilities and operator, and open a lot's details.

**Built**
- Restyled OpenFreeMap base map with Google-like light and dark palettes
- 24 sample parking lots at real OSM parking locations around Connaught Place
- Price-pill markers in five states (available, filling up, full, unknown, free) plus hover and selected
- Clustering when zoomed out
- Results list with map ↔ list hover and selection sync
- Filters: vehicle, price, hide full, facilities, operator. Sort: nearest, cheapest, most spaces.
- Details: prices for both vehicles, availability meter with data source, walk time, hours, limits, payment, booking, facilities
- Destination search plus a simulated location
- Responsive layout: bottom sheet on phones, side panel on desktop
- Motion: staggered pop-in, shrink/fade filtering, selection lift, chip checks, count tick, skeletons, pin drop, live pulse, meter fill, sheet snap. Reduce-motion is supported.

**Open for feedback:** see "Defaults to review" in `design-decisions.md`.

**Ideas for next iterations (not yet decided)**
- Navigation to the parking entrance, then walking directions to the destination
- Booking and digital pass for lots that support it
- A "Search this area" button when the map is moved
- A parking layer toggle as the entry point from regular Google Maps
