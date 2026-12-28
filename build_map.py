"""Clip Natural Earth 1:10m land polygons into an SVG path for the map."""
import sys
from pathlib import Path
import shapefile
from shapely.geometry import box, shape

# Equirectangular projection scaled at 40 degrees north.
def project(lon, lat):
    return (lon + 79.2) * 50, (44.65 - lat) * 65


def coastline(archive):
    bounds = box(-79.3, 35.3, -65.1, 44.75)
    paths = []
    for item in shapefile.Reader(archive).iterShapes(bbox=bounds.bounds):
        land = shape(item.__geo_interface__).intersection(bounds).simplify(0.014)
        for poly in getattr(land, "geoms", [land]):
            if poly.area < 0.0012:
                continue
            for ring in [poly.exterior, *poly.interiors]:
                points = [project(*p) for p in ring.coords]
                paths.append("M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in points) + "Z")
    return "".join(paths)


if __name__ == "__main__":
    Path("coast.js").write_text('const coast = "' + coastline(sys.argv[1]) + '";\n')
