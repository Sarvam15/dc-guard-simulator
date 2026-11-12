# DC GUARD — Interactive Electrical Protection Simulator

**DC GUARD** (`DC ELECTRICAL PROTECTION MONITORING SYSTEM`) is an interactive software simulation built for live engineering demonstrations of *"DC Overload and Short-Circuit Warning System"*.

> **Software Simulation Only:** All telemetry values, waveforms, relay states, and hardware indicators are mathematically generated in software for educational demonstration. DC GUARD does not connect to physical sensors or control real electrical hardware.

---

## Features

- **Real-Time Telemetry & Precision Gauge:** Animated current readout (`A`), configurable threshold reference, peak load tracker, and 240° radial + linear bar gauge.
- **Fault Scenarios & State Machine (`IDLE`, `NORMAL`, `WARNING`, `OVERLOAD`, `SHORT_CIRCUIT`, `PROTECTED`):**
  - **Normal Operation:** Bounded simulated load current below the configured threshold; relay remains connected.
  - **Overload Simulation:** Gradual overcurrent ramp crossing the threshold -> `WARNING` -> sustained overcurrent confirmation (`2.25 s`) -> `OVERLOAD` protection trip -> `PROTECTED` lockout.
  - **Short-Circuit Simulation:** Explicitly selected critical fault scenario producing a sharp simulated current spike and immediate relay trip to `PROTECTED` lockout.
  - **Technical Distinction:** Explains and models why a basic overcurrent threshold detects current magnitude but cannot alone distinguish a sustained overload from a short circuit.
- **Interactive Threshold Configuration:** Live slider (`0.5 A`–`5.0 A`) and quick presets updating gauge markers, live Chart.js reference line, and fault detection behavior.
- **Live Current Graph & Fault Timeline:** Rolling 60-sample Chart.js telemetry trace with dashed threshold reference line, fault transition markers, and overload persistence progress.
- **Protection Pipeline Status:** Live simulated status for Current Sensor, Microcontroller, Relay (animated mechanical switch armature), Buzzer, and Status LED.
- **Chronological Event Log:** Timestamped simulation event history with Clear Log control.
- **Presentation Mode:** Projector-ready uncluttered view with larger readings, 3-column scenario controls, and an introductory demonstration overlay.

---

## Running Locally

### Prerequisites
- Node.js 20+ and npm

### Install Dependencies
```bash
npm install
```

### Start Development Server
```bash
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

### Run Unit Tests
```bash
npm test
```

### Build & Preview Production Bundle
```bash
npm run build
npm run preview
```
