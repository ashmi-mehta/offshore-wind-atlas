"""Build an offline snapshot from NOAA NDBC standard meteorological archives."""
import gzip
import json
import sys
from datetime import date
from pathlib import Path
from urllib.request import urlretrieve

# Nominal locations from https://www.ndbc.noaa.gov/activestations.xml
STATIONS = [
    ("44007", "Portland", 43.525, -70.140),
    ("44013", "Boston", 42.346, -70.651),
    ("44008", "Nantucket", 40.500, -69.254),
    ("44065", "New York Harbor", 40.368, -73.701),
    ("44025", "Long Island", 40.258, -73.175),
    ("44009", "Delaware Bay", 38.460, -74.692),
    ("44014", "Virginia Beach", 36.603, -74.837),
]
START = date(2024, 5, 1)
END = date(2024, 8, 1)


def extract(lines):
    columns = next(lines).split()
    next(lines)  # units
    wind, wave = columns.index("WSPD"), columns.index("WVHT")
    days = [[] for _ in range((END - START).days)]
    seen = set()
    for line in lines:
        row = line.split()
        if not row:
            continue
        day = date(*map(int, row[:3]))
        stamp = tuple(row[:5])
        if not START <= day < END or stamp in seen:
            continue
        try:
            w, h = float(row[wind]), float(row[wave])
        except ValueError:
            continue
        if 0 <= w < 99 and 0 <= h < 99:
            # Interleaved tenths of m/s and centimetres keep the snapshot compact.
            days[(day - START).days].extend([round(w * 10), round(h * 100)])
            seen.add(stamp)
    return days


def main(cache):
    cache.mkdir(exist_ok=True, parents=True)
    result = []
    for station, name, lat, lon in STATIONS:
        path = cache / (station + ".gz")
        if not path.exists():
            urlretrieve(f"https://www.ndbc.noaa.gov/data/historical/stdmet/{station}h2024.txt.gz", path)
        with gzip.open(path, "rt") as lines:
            days = extract(lines)
        count = sum(map(len, days)) // 2
        if not count:
            raise ValueError(f"No paired samples for {name}")
        print(name, count)
        result.append(dict(id=station, name=name, lat=lat, lon=lon, days=days))
    Path("observations.js").write_text("const stations = " + json.dumps(result, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    main(Path(sys.argv[1] if len(sys.argv) > 1 else ".cache"))
