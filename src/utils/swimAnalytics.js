export function timeToSeconds(str) {
  if (typeof str === 'number') return str;
  if (!str) return 0;
  const clean = str.trim();
  const parts = clean.split(':');
  if (parts.length === 2) {
    const mins = parseInt(parts[0], 10) || 0;
    const secs = parseFloat(parts[1]) || 0;
    return Number((mins * 60 + secs).toFixed(2));
  }
  return Number((parseFloat(clean) || 0).toFixed(2));
}

export function secondsToTime(sec) {
  if (!sec || sec <= 0 || isNaN(sec)) return "0.00";
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(2);
  return mins > 0 ? `${mins}:${rem.padStart(5, '0')}` : rem;
}

export function calculateFinaPoints(timeSec, baseSec) {
  if (!timeSec || timeSec <= 0 || !baseSec) return 0;
  return Math.floor(1000 * Math.pow(baseSec / timeSec, 3));
}

export function evaluateSfiStatus(timeSec, eventObj, ageGroup = 'SENIOR') {
  const activeCut = eventObj.cuts?.[ageGroup] || eventObj.cuts?.SENIOR || 0;
  if (!timeSec || timeSec <= 0) {
    return { sfiPoints: 0, recordDiff: 0, cutDiff: 0, activeCut, qualified: false };
  }
  const sfiPoints = Math.floor(1000 * Math.pow(eventObj.sfiRecord / timeSec, 3));
  const recordDiff = Number((timeSec - eventObj.sfiRecord).toFixed(2));
  const cutDiff = Number((timeSec - activeCut).toFixed(2));
  return {
    sfiPoints,
    recordDiff,
    cutDiff,
    activeCut,
    qualified: timeSec <= activeCut,
    isRecord: timeSec < eventObj.sfiRecord
  };
}

export function generateTargetSplits(targetSec, distance, strategy = 'even', course = 'LCM') {
  const laps = distance / 50;
  if (laps < 2) return [Number(targetSec.toFixed(2))];

  const diveAdvantage = course === 'LCM' ? 1.8 : 2.1;
  const baseLap = (targetSec + diveAdvantage) / laps;
  const splits = [];

  for (let i = 0; i < laps; i++) {
    let lap = baseLap;
    const mid = (laps - 1) / 2;
    if (strategy === 'negative') lap += (mid - i) * 0.2;
    if (strategy === 'aggressive') lap += (i - mid) * 0.25;
    if (i === 0) lap -= diveAdvantage;
    splits.push(Number(lap.toFixed(2)));
  }

  const sum = splits.reduce((a, b) => a + b, 0);
  splits[splits.length - 1] = Number((splits[splits.length - 1] + (targetSec - sum)).toFixed(2));
  return splits;
}

/**
 * Full Biomechanical + Ghost Comparison Telemetry Builder
 */
export function buildTelemetryData(actualSplits, targetSplits, strokeCounts, ghostSplits, course = 'LCM') {
  let cumActual = 0;
  let cumTarget = 0;
  let cumGhost = 0;

  const series = targetSplits.map((tSplit, i) => {
    const aSplit = actualSplits[i] || 0;
    const gSplit = ghostSplits[i] || tSplit;
    const strokes = Number(strokeCounts[i]) || 0;

    cumTarget = Number((cumTarget + tSplit).toFixed(2));
    cumActual = Number((cumActual + aSplit).toFixed(2));
    cumGhost = Number((cumGhost + gSplit).toFixed(2));

    // Clean swimming distance excludes underwater breakout (~12m on lap 1, ~7m on turn laps)
    const underwaterDist = i === 0 ? 12 : (course === 'SCM' ? 12 : 7);
    const cleanSwimDist = Math.max(25, 50 - underwaterDist);

    const velocity = aSplit > 0 ? Number((50 / aSplit).toFixed(2)) : 0;
    const strokeRate = (aSplit > 0 && strokes > 0) ? Number(((strokes / aSplit) * 60).toFixed(1)) : 0;
    const dps = strokes > 0 ? Number((cleanSwimDist / strokes).toFixed(2)) : 0;
    const strokeIndex = (velocity > 0 && dps > 0) ? Number((velocity * dps).toFixed(2)) : 0;

    // Ghost Delta: + means athlete is behind ghost, - means ahead of ghost
    const ghostCumDelta = aSplit > 0 ? Number((cumActual - cumGhost).toFixed(2)) : 0;

    return {
      lap: `${(i + 1) * 50}m`,
      targetSplit: tSplit,
      actualSplit: aSplit,
      ghostSplit: gSplit,
      diff: aSplit > 0 ? Number((aSplit - tSplit).toFixed(2)) : 0,
      velocity,
      strokeRate,
      dps,
      strokeIndex,
      ghostCumDelta,
      cumTarget: secondsToTime(cumTarget),
      cumActual: secondsToTime(cumActual)
    };
  });

  const validActuals = actualSplits.filter(v => v > 0);
  let dropOffPct = 0;
  let avgStrokeIndex = 0;
  let diagnosis = "Enter 50m split times and stroke counts to generate biomechanical diagnostics.";

  const validSI = series.filter(s => s.strokeIndex > 0);
  if (validSI.length > 0) {
    avgStrokeIndex = Number((validSI.reduce((a, b) => a + b.strokeIndex, 0) / validSI.length).toFixed(2));
  }

  if (validActuals.length >= 2) {
    const first = validActuals[0];
    const last = validActuals[validActuals.length - 1];
    dropOffPct = Number((((last - first) / first) * 100).toFixed(1));

    const firstDPS = series[0]?.dps || 0;
    const lastDPS = series[series.length - 1]?.dps || 0;
    const dpsLossPct = firstDPS > 0 ? (((firstDPS - lastDPS) / firstDPS) * 100).toFixed(1) : 0;

    if (dpsLossPct > 12 && dropOffPct > 8) {
      diagnosis = `MECHANICAL BREAKDOWN: DPS shortened by ${dpsLossPct}% on final 50m (Stroke Index ${avgStrokeIndex}), causing a ${dropOffPct}% speed fade.`;
    } else if (dropOffPct <= 5.5) {
      diagnosis = `OPTIMAL PROPULSION: ${dropOffPct}% split variance with ${avgStrokeIndex} mean Stroke Index indicates strong distance-per-stroke retention.`;
    } else {
      diagnosis = `PACING VARIANCE (${dropOffPct}%): Hold stroke length through the third quarter to prevent late-race turnover spike.`;
    }
  }

  return { series, dropOffPct, avgStrokeIndex, diagnosis };
}

/**
 * Parses raw Hy-Tek / SFI PDF split text (e.g. "25.40  52.70 (27.30)  1:20.55  1:48.13")
 * Extracts cumulative timestamps and converts them into individual 50m splits.
 */
export function parseRawMeetSplits(rawText, expectedLaps) {
  if (!rawText) return [];
  // Remove parenthetical lap splits like (27.30) so we read clean cumulative splits
  const withoutParens = rawText.replace(/\([^)]*\)/g, ' ');
  const matches = withoutParens.match(/\b(?:\d{1,2}:)?\d{2}\.\d{2}\b/g);
  if (!matches || matches.length === 0) return [];

  const cumSeconds = matches.map(timeToSeconds).slice(0, expectedLaps);
  const lapSplits = [];

  for (let i = 0; i < cumSeconds.length; i++) {
    const prev = i === 0 ? 0 : cumSeconds[i - 1];
    const lap = Number((cumSeconds[i] - prev).toFixed(2));
    lapSplits.push(lap > 0 ? lap.toFixed(2) : '');
  }
  return lapSplits;
}

/**
 * Finds the mathematically fastest 4x100m Medley Relay combination from a roster
 */
export function solveOptimalMedleyRelay(roster) {
  if (roster.length < 4) return null;
  let bestCombo = null;
  let bestTotal = Infinity;

  const n = roster.length;
  for (let b = 0; b < n; b++) {
    for (let br = 0; br < n; br++) {
      if (br === b) continue;
      for (let fl = 0; fl < n; fl++) {
        if (fl === b || fl === br) continue;
        for (let fr = 0; fr < n; fr++) {
          if (fr === b || fr === br || fr === fl) continue;

          const tBack = timeToSeconds(roster[b].back);
          const tBreast = timeToSeconds(roster[br].breast);
          const tFly = timeToSeconds(roster[fl].fly);
          const tFree = timeToSeconds(roster[fr].free);

          if (tBack > 0 && tBreast > 0 && tFly > 0 && tFree > 0) {
            const total = Number((tBack + tBreast + tFly + tFree).toFixed(2));
            if (total < bestTotal) {
              bestTotal = total;
              bestCombo = {
                totalTime: total,
                legs: [
                  { stroke: "Backstroke", swimmer: roster[b].name, time: tBack },
                  { stroke: "Breaststroke", swimmer: roster[br].name, time: tBreast },
                  { stroke: "Butterfly", swimmer: roster[fl].name, time: tFly },
                  { stroke: "Freestyle", swimmer: roster[fr].name, time: tFree }
                ]
              };
            }
          }
        }
      }
    }
  }
  return bestCombo;
}
