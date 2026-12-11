import { useState, useEffect, useRef } from 'react';
import { Download, Save, RotateCcw, Activity, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';
import { SFI_EVENTS, AGE_GROUPS } from '../data/sfiDatabase';
import {
  timeToSeconds, secondsToTime, calculateFinaPoints,
  evaluateSfiStatus, generateTargetSplits, buildTelemetryData, parseRawMeetSplits
} from '../utils/swimAnalytics';
import TelemetryCharts from './TelemetryCharts';
import TelemetryTable from './TelemetryTable';

export default function TelemetryView({ onSaveRace }) {
  const [course, setCourse] = useState('LCM');
  const [ageGroup, setAgeGroup] = useState('SENIOR');
  const [eventKey, setEventKey] = useState('200_FREE_M');
  const [strategy, setStrategy] = useState('even');
  const [goalInput, setGoalInput] = useState('1:48.13');
  const [actualInputs, setActualInputs] = useState(['25.40', '27.30', '27.85', '27.58']);
  const [strokeInputs, setStrokeInputs] = useState(['30', '33', '34', '35']);
  const [swimmerName, setSwimmerName] = useState('SFI National Finalist');
  const [chartTab, setChartTab] = useState('pacing');
  const [showParser, setShowParser] = useState(false);
  const [rawSplitText, setRawSplitText] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const exportRef = useRef(null);
  const currentPoolEvents = SFI_EVENTS[course];
  const eventObj = currentPoolEvents[eventKey] || Object.values(currentPoolEvents)[0];

  useEffect(() => {
    const ev = SFI_EVENTS[course][eventKey];
    if (ev) {
      setGoalInput(secondsToTime(ev.sfiRecord));
      setActualInputs(ev.presetSplits.map(s => s.toFixed(2)));
      setStrokeInputs(ev.presetStrokes.map(s => String(s)));
    }
  }, [course, eventKey]);

  const handleCourseChange = (newCourse) => {
    setCourse(newCourse);
    setEventKey(Object.keys(SFI_EVENTS[newCourse])[0]);
  };

  const actualNumbers = actualInputs.map(val => timeToSeconds(val));
  const actualTotalSec = Number(actualNumbers.reduce((a, b) => a + b, 0).toFixed(2));
  const goalSec = timeToSeconds(goalInput);
  const activeEvalTime = actualTotalSec > 0 ? actualTotalSec : goalSec;

  const targetSplits = generateTargetSplits(goalSec, eventObj.distance, strategy, course);
  const finaPoints = calculateFinaPoints(activeEvalTime, eventObj.finaBase);
  const sfiStatus = evaluateSfiStatus(activeEvalTime, eventObj, ageGroup);
  const telemetry = buildTelemetryData(actualNumbers, targetSplits, strokeInputs, eventObj.presetSplits, course);

  const handleApplyParsedSplits = () => {
    const extracted = parseRawMeetSplits(rawSplitText, eventObj.distance / 50);
    if (extracted.length > 0) {
      setActualInputs(targetSplits.map((_, i) => extracted[i] || ''));
      setShowParser(false);
      setRawSplitText('');
    }
  };

  const handleExportPNG = async () => {
    if (!exportRef.current) return;
    const canvas = await html2canvas(exportRef.current, { backgroundColor: '#070b12', scale: 2 });
    const link = document.createElement('a');
    link.download = `SFI-Telemetry-${eventObj.name.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleLogRace = () => {
    if (activeEvalTime <= 0) return;
    onSaveRace({
      id: Date.now(),
      date: new Date().toLocaleDateString('en-IN'),
      swimmer: swimmerName || 'Unassigned Athlete',
      course,
      ageGroup: AGE_GROUPS[ageGroup].label,
      event: eventObj.name,
      timeSec: activeEvalTime,
      timeFormatted: secondsToTime(activeEvalTime),
      finaPoints,
      sfiPoints: sfiStatus.sfiPoints,
      qualified: sfiStatus.qualified
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="telemetry-grid">
      <aside className="panel control-panel">
        <div className="panel-header">
          <span>RACE PARAMETERS</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn-ghost" onClick={() => setShowParser(!showParser)}>
              <FileText size={13} /> Paste Splits
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                setActualInputs(eventObj.presetSplits.map(s => s.toFixed(2)));
                setStrokeInputs(eventObj.presetStrokes.map(s => String(s)));
              }}
            >
              <RotateCcw size={13} /> NR Preset
            </button>
          </div>
        </div>

        {showParser && (
          <div className="parser-box">
            <label>PASTE CUMULATIVE MEET SPLITS</label>
            <textarea
              rows={3}
              className="mono"
              placeholder="e.g. 25.40  52.70 (27.30)  1:20.55  1:48.13"
              value={rawSplitText}
              onChange={(e) => setRawSplitText(e.target.value)}
            />
            <button className="btn-primary" style={{ width: '100%', marginTop: 6 }} onClick={handleApplyParsedSplits}>
              Extract 50m Splits
            </button>
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>POOL COURSE</label>
            <div className="segmented-control">
              <button className={course === 'LCM' ? 'active' : ''} onClick={() => handleCourseChange('LCM')}>LCM (50m)</button>
              <button className={course === 'SCM' ? 'active' : ''} onClick={() => handleCourseChange('SCM')}>SCM (25m)</button>
            </div>
          </div>
          <div className="form-group">
            <label>SFI AGE CATEGORY</label>
            <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)}>
              {Object.values(AGE_GROUPS).map((ag) => (
                <option key={ag.id} value={ag.id}>{ag.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>DISCIPLINE</label>
          <select value={eventKey} onChange={(e) => setEventKey(e.target.value)}>
            {Object.entries(currentPoolEvents).map(([k, ev]) => (
              <option key={k} value={k}>{ev.name} — {ev.category}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>TARGET TIME</label>
            <input className="mono" value={goalInput} onChange={(e) => setGoalInput(e.target.value)} />
          </div>
          <div className="form-group">
            <label>PACING MODEL</label>
            <select value={strategy} onChange={(e) => setStrategy(e.target.value)}>
              <option value="even">Even Split</option>
              <option value="negative">Negative Split</option>
              <option value="aggressive">Aggressive Front</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <label>50M SPLIT (S) & STROKES</label>
            <span style={{ fontSize: 10, color: '#64748b' }}>TIME / CYCLES</span>
          </div>
          <div className="splits-bio-list">
            {targetSplits.map((_, idx) => (
              <div key={idx} className="bio-row">
                <span className="lap-tag mono">{(idx + 1) * 50}m</span>
                <input
                  className="mono"
                  value={actualInputs[idx] || ''}
                  onChange={(e) => {
                    const copy = [...actualInputs];
                    copy[idx] = e.target.value;
                    setActualInputs(copy);
                  }}
                />
                <input
                  className="mono stroke-in"
                  value={strokeInputs[idx] || ''}
                  onChange={(e) => {
                    const copy = [...strokeInputs];
                    copy[idx] = e.target.value;
                    setStrokeInputs(copy);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>ATHLETE NAME</label>
          <input value={swimmerName} onChange={(e) => setSwimmerName(e.target.value)} />
        </div>

        <div className="action-row">
          <button className="btn-primary" onClick={handleLogRace}>
            <Save size={15} /> {savedBanner ? 'Logged!' : 'Log Race'}
          </button>
          <button className="btn-secondary" onClick={handleExportPNG}>
            <Download size={15} /> Export PNG
          </button>
        </div>
      </aside>
      <section className="telemetry-main" ref={exportRef}>
        <div className="kpi-strip">
          <div className="kpi-card">
            <span className="kpi-label">EVALUATED TIME</span>
            <span className="kpi-value mono">{secondsToTime(activeEvalTime)}</span>
            <span className="kpi-sub">Mean Stroke Index: {telemetry.avgStrokeIndex || '—'}</span>
          </div>

          <div className="kpi-card accent-cyan">
            <span className="kpi-label">WORLD AQUATICS (FINA)</span>
            <span className="kpi-value mono">{finaPoints} <small>PTS</small></span>
            <span className="kpi-sub">Base: {secondsToTime(eventObj.finaBase)}</span>
          </div>

          <div className="kpi-card accent-amber">
            <span className="kpi-label">SFI NATIONAL INDEX</span>
            <span className="kpi-value mono">{sfiStatus.sfiPoints} <small>PTS</small></span>
            <span className="kpi-sub">
              {sfiStatus.recordDiff <= 0
                ? `NR BEAT BY ${Math.abs(sfiStatus.recordDiff)}s`
                : `+${sfiStatus.recordDiff}s vs ${eventObj.sfiHolder}`}
            </span>
          </div>

          <div className={`kpi-card ${sfiStatus.qualified ? 'accent-green' : 'accent-muted'}`}>
            <span className="kpi-label">{AGE_GROUPS[ageGroup].label.toUpperCase()} CUT</span>
            <span className="kpi-value">{sfiStatus.qualified ? 'QUALIFIED' : 'MISSED CUT'}</span>
            <span className="kpi-sub">
              Cut: {secondsToTime(sfiStatus.activeCut)} ({sfiStatus.cutDiff > 0 ? `+${sfiStatus.cutDiff}s` : `${sfiStatus.cutDiff}s`})
            </span>
          </div>
        </div>

        <div className="diagnostic-bar">
          <Activity size={16} className="diag-icon" />
          <span>{telemetry.diagnosis}</span>
        </div>

        <div className="panel chart-panel">
          <div className="panel-header" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="chart-tabs">
              <button className={chartTab === 'pacing' ? 'active' : ''} onClick={() => setChartTab('pacing')}>
                Split & Velocity
              </button>
              <button className={chartTab === 'biomechanics' ? 'active' : ''} onClick={() => setChartTab('biomechanics')}>
                Stroke Rate & DPS
              </button>
              <button className={chartTab === 'ghost' ? 'active' : ''} onClick={() => setChartTab('ghost')}>
                Ghost Overlay vs. SFI NR
              </button>
            </div>
            <span className="mono badge">DROP-OFF: {telemetry.dropOffPct}%</span>
          </div>

          <TelemetryCharts
            chartTab={chartTab}
            series={telemetry.series}
            sfiHolder={eventObj.sfiHolder}
          />
        </div>

        <TelemetryTable series={telemetry.series} eventObj={eventObj} />
      </section>
    </div>
  );
}
