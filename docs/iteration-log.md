# Iteration log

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
