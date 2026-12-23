# Design decisions

This file records each design decision and who made it.
- **Designer** = decided by the student.
- **Default** = a placeholder Claude chose while building, open for review and change.

## Decided by the designer (iteration 1)

| Topic | Decision |
|---|---|
| App / approach | Google Maps · Approach 2 (add a new map-based feature) |
| Study area | Connaught Place, New Delhi |
| Format | Responsive: bottom sheet on phones, side panel on desktop |
| Iteration 1 scope | Discover → filter → details (navigation and booking come later) |
| Vehicles | Car + two-wheeler toggle |
| Marker style | Price pill, e.g. `P ₹20/hr` |
| Marker colour | **One colour, price-led.** "Free" highlighted. |
| Government vs private | Low importance: a small badge on cards and details, plus an "Operator" filter. Price matters more to drivers. |
| Full lots | Stay on the map as a **grey pill showing price + "Full"**, so people know the lot exists for future trips |
| Filters | Price (free / max ₹ per hour), Hide full, Facilities, Operator |
| Typeface | Google Sans Flex |
| Theme | Light + dark |
| Repo | This folder, `Google-map-parking`, pushed to GitHub as is |

## Defaults to review

| Topic | Current default | Where to change |
|---|---|---|
| Pill colour | White pill with a blue round "P". Selected = filled Google Blue. | `css/map.css` |
| Availability colours | Green = available, amber = filling up (≤ 5 or < 15% free), grey = full, hollow ring = unknown | `css/tokens.css`, `availabilityStatus()` in `js/data.js` |
| "Hide full" | Off by default, so full lots are shown | `DEFAULT_FILTERS` in `js/data.js` |
| Sort | Nearest first. Full lots are not pushed to the bottom. | `SORTS` in `js/data.js` |
| Walking estimate | Straight-line distance × 1.3, at 80 m/min | `js/data.js` |
| Clusters | Blue circles labelled `P 3` below zoom 16 | `js/map.js` |
| Default destination | Connaught Place (Rajiv Chowk) | first item in `data/destinations.json` |
| Simulated location | Rajiv Chowk metro, Gate 7 | `data/destinations.json` |
| Directions button | Shows a toast saying it is planned for iteration 2 | `js/details.js` |
| Map POIs | OSM's own parking icons hidden, so they don't compete with our pills. Minor POIs hidden. | `js/map-theme.js` |
| Base map palette | Google-like light and dark palettes | `PALETTES` in `js/map-theme.js` |
