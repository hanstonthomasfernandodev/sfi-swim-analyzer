import TelemetryView from './components/TelemetryView';
import './App.css';

export default function App() {
  const handleSaveRace = (race) => {
    const saved = JSON.parse(localStorage.getItem('sfi_meet_logbook') || '[]');
    localStorage.setItem('sfi_meet_logbook', JSON.stringify([race, ...saved]));
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">SFI // TIMING</div>
          <div>
            <h1>AQUAMETRICS TELEMETRY</h1>
            <span>Swimming Federation of India & World Aquatics Biomechanical Console</span>
          </div>
        </div>
        <div className="badge mono">LCM (50M) & SCM (25M) · LIVE ENGINE</div>
      </header>

      <main className="workspace">
        <TelemetryView onSaveRace={handleSaveRace} />
      </main>
    </div>
  );
}
