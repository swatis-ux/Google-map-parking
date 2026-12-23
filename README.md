# Google Maps – Smart Parking Discovery

A functional prototype for a **Cartography / GIS** module at NID: a new map-based feature for an existing app (**Approach 2**). It adds **parking discovery** to a Google Maps–style experience, so drivers can see where to park near their destination, what it costs and whether it's full, all on the map they already use.

> **Student concept.** Not affiliated with or endorsed by Google. Parking **locations are real** (OpenStreetMap); prices and availability are **sample data**.

**Live prototype:** <https://swatis-ux.github.io/Google-map-parking/>
**Study area:** Delhi (≈ 35 × 39 km, 658 parking lots)
**Current iteration:** 2: City-wide data + search radius

---

## What iteration 2 adds

| Feature | How it works |
|---|---|
| **City-wide parking** | 634 real OpenStreetMap parking locations across Delhi, plus the 24 Connaught Place lots from iteration 1 |
| **Search radius** | A chip lets people choose **1 km, 1.5 km or 2 km**. The list shows only lots inside it; the map draws the circle |
| **Wider context** | Lots outside the radius stay on the map, faded |
| **More destinations** | 42 searchable places across Delhi |
| **Honest data** | Real OSM details (name, free/paid, type, capacity) are kept; everything else is labelled sample data. Each OSM lot links back to OpenStreetMap |

## What iteration 1 does

| Feature | How it works |
|---|---|
| **Parking on the map** | Each lot is a **price pill** (`P ₹20/hr`). "Free" is highlighted in green. |
| **Full lots stay visible** | Full lots turn **grey** and show `₹40/hr · Full`, so people learn the lot exists for their next trip. |
| **Availability you can trust** | A dot plus text (Available, Filling up, Full now, Availability unknown) and the data source (**Live · 2 min ago** or **Estimated**). It never relies on colour alone. |
| **Car / 2-wheeler** | One toggle changes prices, availability and which lots appear. |
| **Filters** | Price (free, ₹20, ₹50, ₹100), Hide full, Facilities (EV, covered, accessible, 24 h, security, valet), Operator (government or private, deliberately low-key). |
| **Sort** | Nearest, cheapest, or most spaces. |
| **Destination search** | Type-ahead over landmarks, plus a simulated "Your location". |
| **Map ↔ list sync** | Hovering a card highlights its pill, and the reverse. Selecting either opens the details view and eases the camera to the lot. |
| **Clustering** | When zoomed out, nearby lots merge into numbered clusters. Tap one to zoom in. |
| **Responsive** | Phones get a draggable bottom sheet (peek, half, full). Desktop gets a Google Maps–style side panel. |
| **Light + dark** | Follows the device setting, or cycle Auto, Light and Dark. The map colours cross-fade. |

### Micro-interactions and motion
- Pills pop in one after another, nearest first. Filtered-out pills shrink and fade instead of vanishing.
- The selected pill fills blue and lifts. A matching bar slides in on its list card.
- Chip check-marks grow in, and the result count ticks when it changes.
- Skeleton shimmer while results change, and the destination pin drops in with a small bounce.
- The "Live" dot pulses, the availability meter fills on open, and the sheet snaps with Material 3 easing.
- Everything respects **Reduce motion**.

---

## Run it on your computer

The page loads data files, so it needs a small local web server (opening `index.html` by double-click won't work).

**Option A: VS Code.** Install the *Live Server* extension, right-click `index.html`, and choose **Open with Live Server**.

**Option B: Python** (already installed on most machines):

```powershell
python -m http.server 5173
```

Then open <http://localhost:5173>.

## Publish on GitHub Pages

1. Push this folder to GitHub (GitHub Desktop → **Publish repository**, and untick "Keep this code private").
2. On github.com open the repo → **Settings → Pages**.
3. Under *Build and deployment*, choose **Deploy from a branch**, then **main** / **/(root)**, then **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/Google-map-parking/`.

All paths are relative and there is no build step, so what you see locally is what goes live.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Map engine | [MapLibre GL JS](https://maplibre.org/) 6 (CDN) | Open source, smooth vector maps, built-in clustering, restylable |
| Base map | [OpenFreeMap](https://openfreemap.org/) vector tiles, recoloured in code | Free, no API key, works on GitHub Pages |
| Map data | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | Parking locations and landmarks follow real OSM features |
| Code | Plain HTML, CSS and JavaScript modules | No framework or build tools; easy to read and edit |
| Type | [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) | Matches the Google Maps brand language |
| Icons | [Material Symbols Rounded](https://fonts.google.com/icons) | Google's open icon set; the fill axis animates |
| Hosting | GitHub Pages | Free, HTTPS |

## Folder structure

```
Google-map-parking/
├── index.html              ← the page: search, chips, panel, map controls
├── css/
│   ├── tokens.css          ← ALL colours, type sizes, radii, shadows, motion (light + dark)
│   ├── base.css            ← layout: bottom sheet (phone) / side panel (desktop)
│   ├── components.css      ← search, chips, menus, cards, details, buttons, toast
│   ├── map.css             ← price pills, destination pin, location dot
│   └── motion.css          ← keyframes, view transitions, reduce-motion
├── js/
│   ├── app.js              ← wires everything together
│   ├── state.js            ← single source of truth (map + list read from it)
│   ├── data.js             ← loading, filters, sorting, labels, distance maths
│   ├── map.js              ← MapLibre map, clusters, camera, pins
│   ├── map-theme.js        ← Google-style palettes for the base map (light/dark)
│   ├── markers.js          ← price pill markers and their states
│   ├── list.js             ← results list cards
│   ├── details.js          ← parking details view
│   ├── filters.js          ← chips and dropdown menus
│   ├── search.js           ← destination type-ahead
│   ├── sheet.js            ← draggable bottom sheet (phones)
│   ├── theme.js            ← Auto / Light / Dark
│   └── ui.js               ← small helpers (toast, icons)
├── data/
│   ├── parking.geojson     ← all 658 lots (GENERATED, don't edit by hand)
│   ├── curated-cp.geojson  ← the 24 hand-made Connaught Place lots
│   └── destinations.json   ← searchable landmarks + simulated location
├── scripts/
│   └── build_parking_data.py ← downloads OSM parking, adds sample values
├── assets/                 ← favicon, future icons and Lottie files
└── docs/
    ├── design-decisions.md ← every design decision and who made it
    └── iteration-log.md    ← what changed in each iteration
```

## Common edits (for designers)

| I want to… | Edit |
|---|---|
| Change a UI colour, radius or animation speed | `css/tokens.css` |
| Change base-map colours (roads, water, parks) | `PALETTES` in `js/map-theme.js` |
| Edit a Connaught Place lot | `data/curated-cp.geojson`, then rebuild (below) |
| Refresh OSM parking or change sample prices | `scripts/build_parking_data.py`, then run `python scripts/build_parking_data.py` |
| Change radius options | `RADII` / `DEFAULT_RADIUS` in `js/data.js` |
| Add a searchable place | `data/destinations.json` |
| Change the favicon | Replace `assets/icons/favicon.svg` (keep the name) |
| Rename a filter option or facility | `MENUS` in `js/filters.js`, `FACILITIES` in `js/data.js` |
| Change pill design | `css/map.css` (`.pill`) and `paint()` in `js/markers.js` |

## Credits

Map data © OpenStreetMap contributors · Tiles by OpenFreeMap / OpenMapTiles · Map engine MapLibre GL JS · Fonts and icons by Google Fonts (open licences).
