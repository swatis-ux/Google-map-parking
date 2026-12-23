"""
Build data/parking.geojson for the prototype.

What it does
  1. Downloads every parking area OpenStreetMap knows about inside the study
     area (most of Delhi) using the free Overpass API.
  2. Keeps the REAL parts: position, name, free/paid, parking type, capacity
     and operator, whenever OSM has them.
  3. Fills in the parts OSM does not have (price, live spaces, hours,
     facilities) with SAMPLE values. The same lot always gets the same sample
     values, because the random numbers are seeded with its OSM id.
  4. Adds the 24 hand-made Connaught Place lots from data/curated-cp.geojson
     (OSM lots that sit on top of one of them are skipped).

Run it from the project folder (needs Python 3.8+, no extra packages):
    python scripts/build_parking_data.py
"""

import json
import math
import random
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "parking.geojson"
CURATED = ROOT / "data" / "curated-cp.geojson"

# Study area: south, west, north, east  (≈ 35 km × 39 km, most of Delhi)
BBOX = (28.450, 77.000, 28.800, 77.350)
OVERPASS = "https://overpass-api.de/api/interpreter"
USER_AGENT = "parking-discovery-student-prototype/1.0"


# ---------------------------------------------------------------- download
def overpass(query):
    body = urllib.parse.urlencode({"data": query}).encode()
    req = urllib.request.Request(OVERPASS, data=body, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.load(r)["elements"]


def fetch():
    b = ",".join(str(x) for x in BBOX)
    parking = overpass(f"[out:json][timeout:120];nwr[amenity=parking]({b});out tags center;")
    places = overpass(f'[out:json][timeout:120];node[place~"^(suburb|neighbourhood|quarter)$"][name]({b});out;')
    return parking, places


# ---------------------------------------------------------------- helpers
def coords_of(el):
    if el["type"] == "node":
        return el["lon"], el["lat"]
    c = el.get("center")
    return (c["lon"], c["lat"]) if c else None


def dist_m(a, b):
    (lng1, lat1), (lng2, lat2) = a, b
    k = math.pi / 180
    x = (lng2 - lng1) * k * math.cos((lat1 + lat2) / 2 * k)
    y = (lat2 - lat1) * k
    return 6371000 * math.hypot(x, y)


def round5(x):
    return int(5 * round(x / 5))


GOVT_WORDS = ("ndmc", "mcd", "dmrc", "metro", "municipal", "dda", "government", "govt", "nagar nigam", "delhi police", "railway")

SKIP_ACCESS = {"private", "no", "permit", "delivery"}
SKIP_PARKING = {"garage_boxes", "carports", "rooftop_private"}


def lot_type(tags):
    p = tags.get("parking", "")
    if p in ("multi-storey", "multi_storey"):
        return "multilevel"
    if p == "underground":
        return "underground"
    if p in ("street_side", "lane", "on_kerb", "half_on_kerb", "layby"):
        return "street"
    return "surface"


# ---------------------------------------------------------------- one lot
def build_lot(el, pos, locality):
    tags = el.get("tags", {})
    rnd = random.Random(f"{el['type']}{el['id']}")
    kind = lot_type(tags)

    # Operator: real tag if present, otherwise a sample split (~35 % government)
    op_tag = tags.get("operator")
    if op_tag:
        operator_type = "government" if any(w in op_tag.lower() for w in GOVT_WORDS) else "private"
    else:
        operator_type = "government" if rnd.random() < 0.35 else "private"

    # Free or paid: real "fee" tag if present
    fee = tags.get("fee")
    is_free = fee == "no" or (fee is None and rnd.random() < 0.08)

    # Car price per hour (sample), shaped by operator and lot type
    if is_free:
        car_price = 0
    elif operator_type == "government":
        car_price = rnd.choice([10, 20, 20, 20, 30])
    else:
        base = {"street": [20, 30, 40], "surface": [30, 40, 50, 60], "multilevel": [40, 50, 60, 80], "underground": [50, 60, 80, 100]}[kind]
        car_price = rnd.choice(base)
    bike_price = 0 if is_free else max(5, round5(car_price / 2.5))

    # Capacity: real tag if present, otherwise typical for the lot type
    try:
        car_cap = int(tags.get("capacity", ""))
    except ValueError:
        car_cap = {"street": rnd.randint(12, 40), "surface": rnd.randint(30, 160),
                   "multilevel": rnd.randint(200, 800), "underground": rnd.randint(150, 600)}[kind]
    car_cap = max(car_cap, 4)
    bike_cap = max(6, round5(car_cap * rnd.uniform(0.25, 0.5)))

    # Which vehicles are accepted
    r = rnd.random()
    accepts = {"car", "two_wheeler"} if r > 0.14 else ({"car"} if r > 0.06 else {"two_wheeler"})

    # Availability source and spaces
    s = rnd.random()
    source = "live" if s < 0.35 else ("estimated" if s < 0.80 else "unknown")

    def spaces(cap):
        if source == "unknown":
            return None
        roll = rnd.random()
        if roll < 0.12:
            return 0                                    # full
        if roll < 0.30:
            return rnd.randint(1, min(5, cap))          # filling up
        return rnd.randint(max(1, int(cap * 0.15)), cap)

    vehicles = {}
    if "car" in accepts:
        vehicles["car"] = {"price_per_hour": car_price, "daily_max": None if is_free else car_price * 8,
                           "capacity": car_cap, "available": spaces(car_cap)}
    if "two_wheeler" in accepts:
        vehicles["two_wheeler"] = {"price_per_hour": bike_price, "daily_max": None if is_free else bike_price * 8,
                                   "capacity": bike_cap, "available": spaces(bike_cap)}

    open_24h = rnd.random() < (0.45 if kind in ("multilevel", "underground") else 0.2)
    hours = "Open 24 hours" if open_24h else rnd.choice(["8 AM – 10 PM", "8 AM – 11 PM", "9 AM – 11 PM", "7 AM – 10 PM"])

    facilities = []
    if kind in ("multilevel", "underground"):
        facilities.append("covered")
    if rnd.random() < (0.35 if kind in ("multilevel", "underground") else 0.08):
        facilities.append("ev_charging")
    if rnd.random() < (0.6 if kind in ("multilevel", "underground") else 0.2):
        facilities.append("accessible")
    if open_24h:
        facilities.append("open_24h")
    if not is_free and rnd.random() < 0.55:
        facilities.append("security")
    if operator_type == "private" and kind != "street" and rnd.random() < 0.06:
        facilities.append("valet")

    payment = ["upi", "cash"] if operator_type == "government" else rnd.choice([["upi", "card", "cash"], ["upi", "card"], ["upi", "cash"]])
    if kind in ("multilevel", "underground") and rnd.random() < 0.5:
        payment = ["fastag"] + payment

    street = tags.get("addr:street")
    address = ", ".join(x for x in [street, locality, "Delhi"] if x)

    osm_type = {"node": "node", "way": "way", "relation": "relation"}[el["type"]]
    props = {
        "id": f"osm-{el['type'][0]}{el['id']}",
        "name": tags.get("name") or tags.get("name:en") or "Parking",
        "address": address,
        "operator_type": operator_type,
        "operator": op_tag,
        "lot_type": kind,
        "vehicles": vehicles,
        "availability_source": source,
        "updated_min_ago": rnd.randint(1, 9) if source == "live" else None,
        "hours": hours,
        "open_24h": open_24h,
        "time_limit": "2 hours" if kind == "street" and rnd.random() < 0.3 else None,
        "height_limit_m": round(rnd.uniform(2.0, 2.4), 1) if kind in ("multilevel", "underground") else None,
        "facilities": facilities,
        "payment": payment,
        "booking": operator_type == "private" and kind in ("multilevel", "underground") and rnd.random() < 0.4,
        "entrance": list(pos),
        "note": None,
        "osm": f"https://www.openstreetmap.org/{osm_type}/{el['id']}",
    }
    return {"type": "Feature", "geometry": {"type": "Point", "coordinates": [round(pos[0], 6), round(pos[1], 6)]}, "properties": props}


# ---------------------------------------------------------------- main
def main():
    print("Downloading from OpenStreetMap…")
    parking, places = fetch()
    print(f"  {len(parking)} parking features, {len(places)} locality names")

    localities = [((p["lon"], p["lat"]), p["tags"].get("name:en") or p["tags"]["name"]) for p in places]

    def nearest_locality(pos):
        best = min(localities, key=lambda l: dist_m(pos, l[0]), default=None)
        return best[1] if best and dist_m(pos, best[0]) < 2500 else None

    curated = json.loads(CURATED.read_text(encoding="utf-8"))["features"]
    kept_positions = [tuple(f["geometry"]["coordinates"]) for f in curated]

    features, skipped = [], 0
    # Larger features (ways/relations) first so they win over duplicate nodes
    for el in sorted(parking, key=lambda e: e["type"] == "node"):
        tags = el.get("tags", {})
        pos = coords_of(el)
        if not pos or tags.get("access") in SKIP_ACCESS or tags.get("parking") in SKIP_PARKING:
            skipped += 1
            continue
        if any(dist_m(pos, k) < 40 for k in kept_positions):
            skipped += 1
            continue
        kept_positions.append(pos)
        features.append(build_lot(el, pos, nearest_locality(pos)))

    for f in curated:
        f["properties"]["osm"] = None
    all_features = curated + features
    print(f"  kept {len(features)} OSM lots + {len(curated)} curated · skipped {skipped} (private, duplicate or no position)")

    out = {
        "type": "FeatureCollection",
        "_comment": ("Locations from OpenStreetMap (© OpenStreetMap contributors, ODbL). Names, free/paid, type, capacity and operator "
                     "come from OSM when it has them. Prices, availability, hours and facilities are SAMPLE values for a student "
                     "prototype. Built by scripts/build_parking_data.py. Coordinates are [longitude, latitude]."),
        "features": all_features,
    }
    # One feature per line: small file, still readable
    lines = [json.dumps(f, ensure_ascii=False, separators=(",", ":")) for f in all_features]
    text = ('{"type":"FeatureCollection",\n"_comment":' + json.dumps(out["_comment"], ensure_ascii=False) +
            ',\n"features":[\n' + ",\n".join(lines) + "\n]}\n")
    OUT.write_text(text, encoding="utf-8")
    print(f"Wrote {OUT.relative_to(ROOT)} ({len(all_features)} lots, {len(text) // 1024} KB)")


if __name__ == "__main__":
    main()
