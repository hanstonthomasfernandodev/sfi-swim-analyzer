import {
  ResponsiveContainer, ComposedChart, AreaChart, Area, Line, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine
} from 'recharts';

export default function TelemetryCharts({ chartTab, series, sfiHolder }) {
  const tooltipStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    color: '#f8fafc',
    fontSize: 12
  };

  if (chartTab === 'biomechanics') {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={series} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
          <XAxis dataKey="lap" stroke="#94a3b8" tick={{ fontSize: 12 }} />
          <YAxis yAxisId="left" stroke="#22c55e" domain={['auto', 'auto']} tick={{ fontSize: 12 }} unit="m" />
          <YAxis yAxisId="right" orientation="right" stroke="#a855f7" domain={['auto', 'auto']} tick={{ fontSize: 12 }} unit=" spm" />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar yAxisId="left" dataKey="dps" name="Distance Per Stroke (m)" fill="#22c55e" radius={[3, 3, 0, 0]} />
          <Line yAxisId="right" type="monotone" dataKey="strokeRate" name="Stroke Rate (spm)" stroke="#a855f7" strokeWidth={2.5} dot={{ r: 4 }} />
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  if (chartTab === 'ghost') {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={series} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
          <XAxis dataKey="lap" stroke="#94a3b8" tick={{ fontSize: 12 }} />
          <YAxis stroke="#38bdf8" tick={{ fontSize: 12 }} unit="s" />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={0} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: `${sfiHolder} NR (0.00s)`, fill: '#f59e0b', fontSize: 11 }} />
          <Area type="monotone" dataKey="ghostCumDelta" name="Gap vs SFI NR (+s behind)" stroke="#38bdf8" fill="rgba(56, 189, 248, 0.18)" strokeWidth={2.5} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={series} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
        <XAxis dataKey="lap" stroke="#94a3b8" tick={{ fontSize: 12 }} />
        <YAxis yAxisId="left" stroke="#38bdf8" domain={['auto', 'auto']} tick={{ fontSize: 12 }} unit="s" />
        <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" domain={['auto', 'auto']} tick={{ fontSize: 12 }} unit="m/s" />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar yAxisId="left" dataKey="targetSplit" name="Target Split (s)" fill="#1e293b" radius={[3, 3, 0, 0]} />
        <Line yAxisId="left" type="monotone" dataKey="actualSplit" name="Actual Split (s)" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 4 }} />
        <Line yAxisId="right" type="monotone" dataKey="velocity" name="Velocity (m/s)" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
