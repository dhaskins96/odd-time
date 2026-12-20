// Judging hits against target beats. Times in seconds (audio clock), results in ms.
export function judgeHit(t, targets, { onMs = 40, maxMs = 150, offsetMs = 0 } = {}) {
  const hit = t - offsetMs / 1000;
  let best = -1, bestD = Infinity;
  targets.forEach((x, i) => { const d = Math.abs(hit - x.time); if (d < bestD) { bestD = d; best = i; } });
  if (best < 0 || bestD * 1000 > maxMs) return null;
  const deltaMs = Math.round((hit - targets[best].time) * 1000);
  return { target: best, verdict: Math.abs(deltaMs) <= onMs ? 'on' : deltaMs < 0 ? 'early' : 'late', deltaMs };
}

export function summarize(results, targets) {
  const byGroup = {};
  for (const r of results) (byGroup[targets[r.target].group] ??= []).push(r.deltaMs);
  let rushGroup = null, dragGroup = null, lo = -20, hi = 20;
  for (const [g, ds] of Object.entries(byGroup)) {
    const mean = ds.reduce((a, b) => a + b, 0) / ds.length;
    if (mean < lo) { lo = mean; rushGroup = +g; }
    if (mean > hi) { hi = mean; dragGroup = +g; }
  }
  const hit = new Set(results.map(r => r.target));
  return {
    total: targets.length,
    onTime: results.filter(r => r.verdict === 'on').length,
    rushGroup, dragGroup,
    lostOne: targets.filter((x, i) => x.beat === 0 && !hit.has(i)).length,
  };
}
