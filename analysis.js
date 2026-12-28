const windows = [[0,92],[0,31],[31,61],[61,92]];

function summarize(station, period, minWind, maxWave) {
  let n = 0, matches = 0, wind = 0, wave = 0;
  const [start, end] = windows[period];
  const days = station.days.slice(start, end).map((pairs, offset) => {
    let hits = 0;
    for (let i = 0; i < pairs.length; i += 2) {
      wind += pairs[i];
      wave += pairs[i+1];
      if (pairs[i] >= minWind * 10 && pairs[i+1] <= maxWave * 100) hits++;
    }
    const count = pairs.length / 2;
    n += count;
    matches += hits;
    return { day: start + offset, count, hits, rate: count ? hits / count : null };
  });
  return { ...station, days, matches, n, rate: n ? matches / n : null,
    wind: n ? wind / (10*n) : null, wave: n ? wave / (100*n) : null };
}

function rank(data, ...limits) {
  return data.map(s => summarize(s, ...limits))
    .sort((a,b) => (b.rate ?? -1) - (a.rate ?? -1) || a.name.localeCompare(b.name));
}

if (typeof module !== 'undefined') module.exports = { summarize, rank };
