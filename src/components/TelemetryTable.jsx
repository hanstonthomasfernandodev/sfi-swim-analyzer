import { Award } from 'lucide-react';
import { secondsToTime } from '../utils/swimAnalytics';

export default function TelemetryTable({ series, eventObj }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span>LAP-BY-LAP BIOMECHANICAL TELEMETRY</span>
        <span className="badge mono">
          <Award size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          NR: {secondsToTime(eventObj.sfiRecord)} ({eventObj.sfiHolder})
        </span>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>DIST</th>
              <th>TARGET</th>
              <th>ACTUAL</th>
              <th>DELTA</th>
              <th>SPEED</th>
              <th>STROKE RATE</th>
              <th>DPS</th>
              <th>STROKE INDEX</th>
              <th>CUMULATIVE</th>
            </tr>
          </thead>
          <tbody>
            {series.map((row) => (
              <tr key={row.lap}>
                <td className="bold">{row.lap}</td>
                <td className="mono">{row.targetSplit.toFixed(2)}s</td>
                <td className="mono cyan bold">
                  {row.actualSplit > 0 ? `${row.actualSplit.toFixed(2)}s` : '—'}
                </td>
                <td className={`mono ${row.diff > 0 ? 'red' : row.diff < 0 ? 'green' : ''}`}>
                  {row.actualSplit > 0 ? `${row.diff > 0 ? '+' : ''}${row.diff.toFixed(2)}s` : '—'}
                </td>
                <td className="mono">{row.velocity > 0 ? `${row.velocity} m/s` : '—'}</td>
                <td className="mono">{row.strokeRate > 0 ? `${row.strokeRate} spm` : '—'}</td>
                <td className="mono">{row.dps > 0 ? `${row.dps}m` : '—'}</td>
                <td className="mono amber">{row.strokeIndex > 0 ? row.strokeIndex : '—'}</td>
                <td className="mono bold">
                  {row.actualSplit > 0 ? row.cumActual : row.cumTarget}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
