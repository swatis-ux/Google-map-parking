# Google Maps – Smart Parking Discovery

## 1. What the assignment requires

The task is to propose a **map-based enhancement for an existing application**. The proposal must be centred on a map experience or a map-based user workflow, rather than a general app feature that happens to use location.

Choose **one** of the following approaches:

1. **Approach 1 – Redesign an existing map experience:** identify an existing map experience in an app and improve its usability or functionality.
2. **Approach 2 – Add a new map-based feature:** introduce a new feature or workflow that uses a map within an existing app.

The selected proposal follows **Approach 2**. Do not use Approach 3.

For the initial assignment submission, document only the first four questions:

1. **App:** Which existing app is being used as the platform for the proposal?
2. **Audience:** Who are the intended users or user segment?
3. **Similar apps:** Which existing products or services offer comparable functionality?
4. **Problem:** What user problem or unmet need does the proposed map-based feature address?

The initial answers should be concise and clearly stated. The work below records the selected topic and the research/progress developed after defining the initial proposal.

---

## 2. Final topic

**Google Maps – Smart Parking Discovery**

- **Existing app:** Google Maps
- **Approach:** Approach 2 – Add a new map-based feature/workflow
- **Proposed feature:** Integrate a Smart Parking experience into Google Maps, allowing users to discover, evaluate and navigate to suitable parking near their destination.
- **Primary segment:** B2C – urban drivers, daily commuters, car owners and visitors driving in unfamiliar or congested areas.
- **Service ecosystem:** The experience may also involve parking operators and parking-space providers, making the wider model B2B2C.

### 2.1 Initial proposal (Questions 1–4)

**Q1. App**  
Google Maps.

**Q2. Audience**  
Daily commuters, car owners and people visiting unfamiliar or congested areas who need to find convenient parking near a destination.

**Q3. Similar apps**  
Park+, Arknx, ParkarSpot, ParkingAdda, ParkSpot, InstaParking, Parkopedia, SpotHero, ParkMobile and EasyPark.

**Q4. Problem**  
Finding parking near a destination is often time-consuming and unpredictable. Drivers may not know where parking is available, how much it costs, how far it is from the destination, or what restrictions and facilities apply. This information is spread across different services and is not consistently integrated into the destination-search and navigation journey. The proposed feature brings parking discovery and decision-making into Google Maps.

---

## 3. Problem framing and opportunity

The user journey in Google Maps generally helps a driver reach a destination, but the driver may still need to independently find a place to park after choosing that destination.

The opportunity is to extend the journey from **finding a destination** to **finding a suitable place to park near that destination**.

The feature should help users answer five practical questions:

- Where can I park near my destination?
- Is a space likely to be available?
- How much will it cost, and what restrictions apply?
- Which option is most suitable based on price, distance and facilities?
- How do I reach the actual parking entrance and then walk to my destination?

**Core value proposition:** Google Maps combines parking discovery, evaluation and end-to-end directions in the same place where users already search for destinations and plan journeys.

---

## 4. Competitive landscape

The competitive review covered Indian and international parking platforms. The feature comparison below is a high-level synthesis of publicly advertised capabilities, not an independent product test.

### 4.1 Competitors by market

| Platform | Market / geography | Product focus and relevant capabilities | Adoption / rating indicator noted during research |
|---|---|---|---|
| **Park+** | India | Parking discovery and booking, alongside other vehicle-related services. | Google Play: 10M+ downloads; approximately 4.3 stars and 973K reviews in the listing reviewed. Apple App Store India listing showed approximately 4.7 stars. Metrics are for the overall app, not its parking feature. |
| **Arknx** | India; Bengaluru-focused rollout | Map-based parking discovery, advance booking, digital payment, QR check-in/out and space listings. | Google Play listing showed 100+ downloads; no meaningful public rating identified. |
| **ParkarSpot** | India | Parking discovery and booking, map/GPS location, filters, digital entry pass and navigation. | Company FAQ claims availability across 20+ cities; Google Play listing showed 100+ downloads. Adoption is unclear and no reliable public rating was identified. |
| **ParkingAdda** | India | Nearby parking search, advance booking, live updates, digital parking pass and space listings. | Google Play: 5K+ downloads. Apple App Store listing showed 4.3 stars from a small number of ratings. |
| **ParkSpot** | India; Bengaluru and Hyderabad referenced in its FAQ | Parking discovery, location and navigation, booking and monthly parking options. | Google Play: 10K+ downloads. Apple App Store listing showed 4.4/5 from 14 ratings. |
| **InstaParking** | India; Hyderabad-focused listing | Parking search, occupancy updates, booking, pricing, timings and facilities such as EV charging. | Google Play: 500+ downloads; no rating identified. |
| **Parkopedia** | International | Parking information platform covering locations, prices, restrictions, availability where supported, entrances and EV charging. | No comparable current app-store rating/download figure verified. |
| **SpotHero** | United States and Canada | Parking discovery, price comparison, advance reservation/prepayment and digital parking passes. | Google Play: 1M+ downloads; approximately 4.8 stars and 21.8K reviews in the listing reviewed. |
| **ParkMobile** | United States and Canada | On-street and off-street parking payments/reservations across cities, garages, airports and events. | Google Play: 10M+ downloads; approximately 4.4 stars and 90K reviews in the listing reviewed. Company reports a larger registered-user base across North America. |
| **EasyPark** | Primarily Europe; operates across multiple countries | Street and garage parking payments, parking services and supported camera-based payment. | Google Play: 5M+ downloads; approximately 3.9 stars and 122K reviews in the listing reviewed. |

*App-store ratings and download counts change over time and vary by country/store. They indicate overall app adoption and satisfaction, not the quality or usage of the parking feature alone. Company-reported geographic coverage and user totals are not directly comparable with app-store downloads.*

### 4.2 Competitive feature matrix

**Legend:** ✓ = publicly documented; ◐ = partial, limited or location-dependent; — = not confirmed in the reviewed public information. A dash does not prove that a feature is absent.

| Feature category | Park+ | Arknx | ParkarSpot | ParkingAdda | ParkSpot | InstaParking | Parkopedia | SpotHero | ParkMobile | EasyPark |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **1. Parking discovery & location mapping** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **2. Real-time availability** | ◐ | ✓ | ✓ | ✓ | ✓ | ✓ | ◐ | ◐ | ◐ | ◐ |
| **3. Pricing & parking restrictions** | ◐ | ✓ | ✓ | ◐ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **4. Parking comparison & filters** | ◐ | ✓ | ✓ | ◐ | ✓ | ✓ | ✓ | ✓ | ◐ | ◐ |
| **5. Booking & payments** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ◐ | ✓ | ✓ | ✓ |
| **6. Navigation & wayfinding** | ◐ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ◐ | ◐ | ✓ |
| **7. Special facilities & accessibility** | ◐ | ✓ | ✓ | ◐ | ◐ | ✓ | ✓ | ◐ | ◐ | ✓ |

*This is a directional comparison based on public product information. Feature availability may differ by city, parking operator, venue and app version. “Special facilities & accessibility” can include EV charging, accessible spaces, covered parking and other amenities; it does not mean every listed platform supports every amenity.*

### 4.3 Key competitive observations

- Parking discovery and map-based location display are established baseline capabilities across the reviewed services.
- Availability information is valuable but can be incomplete or dependent on local operator/sensor integrations.
- Price, restrictions, distance and facilities are important inputs to the parking decision.
- Booking and digital payment are common in dedicated parking apps, but not every parking location supports advance reservations.
- Navigation to the parking entrance and onward walking directions offer an opportunity to connect the parking task with Google Maps' existing journey-planning experience.
- Google Maps can differentiate through integration with destination search and navigation, rather than trying to become a standalone parking marketplace.

---

## 5. Proposed feature set

The proposed experience is organised into seven prominent feature categories.

| No. | Feature | Proposed functionality |
|---|---|---|
| **1** | **Parking discovery & location mapping** | Show nearby on-street and off-street parking locations directly on the map, using clear map markers. |
| **2** | **Live availability** | Display available/occupied spaces or an availability estimate, with a visible last-updated time or data-status indicator. |
| **3** | **Pricing & parking restrictions** | Show hourly/daily rates, free or paid status, operating hours, time limits and vehicle restrictions. |
| **4** | **Smart filters** | Filter by price, distance, availability, parking type, covered parking, EV charging and accessible parking. |
| **5** | **Parking comparison** | Compare options using price, availability, walking distance, restrictions and facilities. |
| **6** | **Booking & digital payments** | Allow users to reserve and pay for a space, and access a digital parking pass, where operator integration supports it. |
| **7** | **End-to-end navigation** | Navigate to the correct parking entrance, then provide walking directions from the parking location to the final destination. |

### 5.1 Secondary / future enhancements

These can be considered beyond the core prototype scope:

- **Parking recommendations:** Recommend a suitable option based on the user's selected priorities, such as lowest price or shortest walk.
- **Parking reminders:** Notify users before their paid parking duration expires, where supported.
- **Indoor parking navigation:** Guide users to a floor, zone or specific parking bay in participating facilities.
- **Community updates:** Let users report incorrect prices, closures or availability information.

---

## 6. Proposed user journey

**Core flow:** Search destination → Discover parking → Filter → Compare → Select / Book → Navigate to parking → Walk to destination.

1. **Search destination**  
   The user searches for a destination in Google Maps (for example, Commercial Street, Bengaluru).
2. **Discover nearby parking**  
   The user opens a parking layer or parking option. Nearby on-street and off-street locations appear on the map with availability and price cues where data exists.
3. **Apply filters**  
   The user narrows the results by price, distance, availability, parking type and required facilities.
4. **Compare options**  
   The user reviews parking options and compares cost, walking distance, availability, restrictions and amenities.
5. **Select or book parking**  
   The user selects an option. If advance booking is supported by that parking operator, the user can choose a duration, reserve and pay.
6. **Navigate to parking**  
   Google Maps routes the driver to the parking entrance or designated vehicle access point, not merely to the destination's general address.
7. **Walk to destination**  
   Once parked, the user receives a walking route from the parking location to the original destination.

---

## 7. Proposed screen structure

The prototype should communicate the main workflow through a focused set of map-led screens.

| Screen | Purpose | Key UI elements |
|---|---|---|
| **1. Parking discovery map** | Make nearby parking visible in the context of the searched destination. | Map, parking markers, price/availability cues, parking entry point, parking layer or shortcut. |
| **2. Results map + list** | Let users explore and narrow down options. | Map/list toggle, result cards, filters, sort options, selected-marker state. |
| **3. Parking details** | Help users evaluate a selected location. | Price, availability and timestamp, operating hours, restrictions, vehicle types, facilities, walking distance, booking action if available. |
| **4. Booking / confirmation** | Confirm a reservation where supported. | Date/time or duration, price breakdown, payment action, digital pass/QR or booking confirmation. This screen can be omitted from flows where booking is unavailable. |
| **5. Navigation to parking** | Guide the driver to the correct entrance. | Driving route, entrance location, parking destination details and arrival guidance. |
| **6. Walking route to destination** | Complete the journey after parking. | Parked-location marker, walking route, estimated walking time and destination. |

The essential prototype flow can be represented with four main screen groups: discovery map, results/filtering, parking details and navigation. Booking/confirmation and onward walking can be included as connected states in the prototype.

---

## 8. Map interaction and visual design considerations

- **Map markers:** Use a compact visual system to distinguish parking locations and communicate price or availability without overcrowding the map.
- **Selected marker:** Clearly highlight the selected parking location and synchronise it with the corresponding result card.
- **Bottom sheet:** Use a collapsible bottom sheet for results and parking details so the map remains visible and usable.
- **Map/list switch:** Support both spatial exploration on the map and information comparison in a list.
- **Filters:** Keep the most important filters easy to access; avoid showing every filter as a permanent map control.
- **Availability confidence:** Show whether availability is live, estimated, user-reported or unavailable. Include a last-updated time when possible.
- **Entrance accuracy:** Distinguish the parking entrance from the parking lot's map centroid or street address.
- **Journey continuity:** Preserve the original destination when switching from driving to parking and then walking directions.
- **Accessibility:** Make markers, cards, labels and controls legible and usable without relying on colour alone.

---

## 9. Feasibility and data considerations

Real-time parking information is the main dependency. Google Maps would need reliable data from parking operators, facility-management systems, sensors, municipal sources or other verified feeds.

For a design prototype:

- Use a small, curated set of sample parking locations around one study area.
- Provide plausible sample prices, restrictions, facilities and walking distances.
- Label availability as **demo/sample data** rather than implying it is live.
- Show a data freshness indicator such as “Updated 5 min ago” only when the prototype explicitly treats it as sample content; do not present simulated data as a real feed.
- Include cases where availability or booking is unknown/not supported, so the design does not assume every parking location is connected.

For a real implementation, availability, booking, payments, entrance locations and cancellations would require operator and payment-partner integrations, with city-by-city coverage and data-quality controls.

---

## 10. Reference products and screen research

Use these products to study interaction patterns rather than copy their visual design.

| Reference | What to study | Link |
|---|---|---|
| **ParkMobile** | Map discovery, parking markers, availability and location selection. | https://parkmobile.io/ |
| **SpotHero** | Price-led map markers, parking comparison, booking and digital passes. | https://spothero.com/ |
| **Parkopedia** | Parking information, tariffs, restrictions and map/list information. | https://www.parkopedia.com/ |
| **ParkWhiz** | Map-to-list interaction, parking selection and booking flow. | https://www.parkwhiz.com/ |
| **Apple Maps + SpotHero** | Example of parking discovery integrated with a general navigation/maps experience. | https://apps.apple.com/us/app/spothero-parkings-deals/id499097243 |

Additional screen-reference collections discussed:

- ParkMobile screens: https://uiland.design/screens/parkmobile/screens/faa807fd-cc61-40ea-a3a9-9a32547f6929/app-store
- SpotHero screenshots: https://appscreenshots.org/inspiration/spothero-1-rated-parking-app
- ParkMobile screenshots: https://appscreenshots.org/inspiration/parkmobile-park-pay-go

---

## 11. Recommended project scope

Keep the project focused on the parking decision and the map-based workflow.

### Core experience to design

1. Discover nearby parking on the map.
2. Understand availability, price and restrictions.
3. Filter and compare parking options.
4. View the details of a selected parking location.
5. Navigate to its entrance and continue on foot to the destination.

### Supporting experience

- Booking and payment, only for locations where the service is supported.
- Parking reminders and indoor navigation as future enhancements, not essential prototype requirements.

### Main design opportunity

**Google Maps already helps users reach a destination. Smart Parking Discovery extends that experience by helping users decide where to park before they arrive, and guiding them from the parking entrance to the destination.**

---

## 12. Current progress and next work

### Completed / defined

- Assignment scope and the two permitted approaches have been established.
- Selected **Approach 2: add a new map-based feature** to an existing app.
- Final app and topic selected: **Google Maps – Smart Parking Discovery**.
- Initial proposal framed using Questions 1–4: app, audience, similar apps and problem.
- B2C primary audience and wider B2B2C service ecosystem identified.
- Indian and international competitor landscape assembled.
- Seven-category competitive feature matrix created.
- Seven proposed feature categories consolidated.
- Core user journey and key screen groups outlined.
- Map interaction considerations, data dependencies and prototype limitations identified.
- Relevant competitor products and screen-reference links collected.

### Next steps for the design work

1. **Choose a study area:** Select one city neighbourhood or destination area and define a realistic set of parking locations for the prototype.
2. **Validate the user problem:** Conduct short interviews or contextual research with drivers to understand how they currently find parking, what information they trust and what causes friction.
3. **Define scenarios and requirements:** Write the primary user scenario and prioritise requirements for discovery, filtering, comparison, details and navigation.
4. **Map the detailed interaction flow:** Specify map states, marker selection, bottom-sheet behaviour, filters, empty/error states and the transition from driving to walking.
5. **Develop wireframes:** Start with the discovery map, map/list results, filters, parking detail and navigation screens.
6. **Build a clickable prototype:** Demonstrate the complete journey using clearly labelled sample data.
7. **Test and refine:** Test whether users can identify a suitable parking option, understand the information and reach the correct parking entrance.

