# AquaMetrics Telemetry — SFI & World Aquatics Race Analytics

A competitive swimming race telemetry, biomechanical pacing, and benchmark evaluation console built for swimmers and coaches competing under **Swimming Federation of India (SFI)** and **World Aquatics (FINA)** standards.

**Live Deployment:** [sfi-swim-analyzer.vercel.app](https://vercel.app)

---

## Core Capabilities

- **Dual Benchmark Scoring Engine:** Computes official World Aquatics (FINA) points alongside a custom **SFI National Index**, comparing athlete times against Indian National Records (LCM & SCM) and age-group qualifying cuts (**Senior Open**, **Junior Group I**, and **Sub-Junior Group II**).
- **Biomechanical Telemetry (SR, DPS & Stroke Index):** Tracks lap-by-lap velocity (m/s), Stroke Rate (cycles/min), Distance Per Stroke (m/cycle adjusted for underwater breakout zones), and Stroke Index (v × DPS) to diagnose mechanical fatigue.
- **Multi-Mode Data Visualization:** Interactive Recharts telemetry suite featuring:
  - **Split & Velocity Curve:** Compares target pacing models against actual 50m splits and speed decay.
  - **Stroke Mechanics:** Dual-axis overlay tracking stroke length degradation against late-race turnover spikes.
  - **Ghost Delta Overlay:** Cumulative time differential plotted against SFI National Record splits at every 50m wall.
- **Hy-Tek / PDF Split Regex Parser:** Extracts cumulative timestamps from raw meet result text dumps and automatically converts them into individual 50m lap splits.
- **Broadcast-Ready PNG Export:** Renders high-DPI race telemetry cards via `html2canvas` for instant pool-deck sharing.

---

## Mathematical Models

### 1. World Aquatics (FINA) & SFI Points Formula
Uses the official cubic performance curve anchored to World Aquatics Base Times ($B_{\text{FINA}}$) or SFI National Records ($NR_{\text{SFI}}$) for a given race time $T$ (in seconds):

$$\text{Points} = \left\lfloor 1000 \times \left(\frac{B}{T}\right)^3 \right\rfloor$$

### 2. Dive-Adjusted Pacing Distribution
To generate realistic 50m split targets, the pacing engine isolates the block-start and underwater breakout advantage ($\Delta_{\text{dive}} \approx 1.8\text{s}$ in LCM, $2.1\text{s}$ in SCM) on the opening 50m before distributing remaining lap deltas across **Even**, **Negative**, or **Aggressive Front-Half** strategies.

### 3. Propulsion Efficiency Metrics
- **Distance Per Stroke (DPS):** $\frac{50 - d_{\text{underwater}}}{\text{Stroke Count}}$
- **Stroke Rate (SR):** $\frac{\text{Stroke Count}}{t_{\text{lap}}} \times 60$
- **Stroke Index (SI):** $v \times \text{DPS}$

---

## Tech Stack

- **Frontend:** React 19, Vite
- **Data Visualization:** Recharts (Composed & Area Telemetry Charts)
- **Icons & Export:** Lucide React, html2canvas
- **Deployment:** Vercel (CI/CD via GitHub)

---

## Project Structure

```text
sfi-swim-analyzer/
├── src/
│   ├── components/
│   │   ├── TelemetryView.jsx      # Main console state, KPI strip, & Hy-Tek regex parser
│   │   ├── TelemetryCharts.jsx    # Multi-mode Recharts visualizations
│   │   └── TelemetryTable.jsx     # Tabular lap-by-lap biomechanical breakdown
│   ├── data/
│   │   └── sfiDatabase.js         # LCM/SCM events, FINA bases, SFI records & age-group cuts
│   ├── utils/
│   │   └── swimAnalytics.js       # Cubic scoring, DPS/SR math, & split parsing engine
│   ├── App.jsx
│   └── App.css
└── package.json
```

---

## Local Setup

```bash
git clone https://github.com/hanstonthomasfernandodev/sfi-swim-analyzer.git
cd sfi-swim-analyzer
npm install
npm run dev
```
