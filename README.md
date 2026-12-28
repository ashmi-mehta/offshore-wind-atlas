# Offshore Wind Atlas

[Open the interactive atlas](https://ashmi-mehta.github.io/offshore-wind-atlas/)

How often do stronger winds coincide with lower waves? Explore **30,784 paired observations** from seven NOAA buoys along the US Atlantic coast. Change the wind and wave thresholds, compare months and export the results as CSV.

![Map and ranked match rates from seven NOAA buoys](preview.svg)

## Try a comparison

Open `index.html` in a browser after downloading the repository. Everything runs locally, including the map.

Keep the default limits of at least **6 m/s wind** and at most **1.5 m significant wave height**. Switch from June to July and watch the ranking change.

| Period (2024) | Highest match rate | Matched / valid pairs | Rate |
|---|---|---:|---:|
| May | Delaware Bay | 364 / 1,482 | 24.6% |
| June | Long Island | 622 / 1,437 | 43.3% |
| July | Virginia Beach | 563 / 1,473 | 38.2% |
| All three months | Long Island | 1,374 / 4,407 | 31.2% |

Long Island and New York Harbor were only 0.2 percentage points apart over the full window. The monthly leaders tell a different story. Select a buoy to see how much the match rate varied day to day.

## Method

- **Python** downloads [NOAA NDBC historical standard meteorological data](https://www.ndbc.noaa.gov/data/historical/stdmet/) for 2024. [Station 44025](https://www.ndbc.noaa.gov/data/historical/stdmet/44025h2024.txt.gz) is one example. Station coordinates use the [NDBC station catalog](https://www.ndbc.noaa.gov/activestations.xml).
- The pipeline pairs [WSPD and WVHT](https://www.ndbc.noaa.gov/faq/measdes.shtml) at identical timestamps from May 1 through July 31 UTC. It removes duplicates, rejects invalid values and excludes missing data. The compressed representation stores daily lists of alternating wind in tenths of m/s and wave height in centimeters.
- **JavaScript** counts the pairs meeting both inclusive limits and divides by the number of valid pairs for that buoy and period. This weights each observation equally. The period rate can differ from an average of daily rates.
- The **SVG** map uses a simplified [Natural Earth 1:10m land layer](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) and an equirectangular projection scaled near 40° N.

The thresholds are illustrative. The observations describe conditions at the buoy sensors. They cannot establish turbine output, safe operating limits or site feasibility. The short time window, station gaps and sensor heights limit comparisons.

## Reproduce the snapshot

The generated files are included. Rebuilding observations requires Python 3.9+ and network access. Use a fresh cache directory to force a new download.

```sh
python3 build_data.py .cache
python3 -B -m unittest
node test.js
```

To rebuild the coastline in a virtual environment, run the following commands.

```sh
python3 -m pip install pyshp==2.3.1 shapely==2.0.7
curl -fL https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip -o land.zip
python3 build_map.py land.zip
```

The Python test checks the time window, missing codes and duplicate timestamps. The Node.js tests check boundary values, empty days, the bundled results and monthly totals across nine threshold combinations.
