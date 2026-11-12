import { useEffect, useMemo, useRef } from 'react';
import {
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartConfiguration,
  type Plugin,
  type ScriptableLineSegmentContext,
} from 'chart.js';
import { Activity } from 'lucide-react';
import { SIMULATION_CONFIG } from '../../config/simulationConfig';
import type {
  FaultMarker,
  SystemState,
  TelemetryPoint,
} from '../../types/simulation';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
);

export interface LiveCurrentChartProps {
  history: TelemetryPoint[];
  faultMarkers: FaultMarker[];
  thresholdAmps: number;
  state: SystemState;
  currentAmps?: number;
  presentationMode?: boolean;
  className?: string;
}

interface ChartPluginRuntimeState {
  history: TelemetryPoint[];
  faultMarkers: FaultMarker[];
  thresholdAmps: number;
  state: SystemState;
  presentationMode: boolean;
}

const STATE_COLORS: Record<SystemState, string> = {
  IDLE: '#22d3ee',
  NORMAL: '#22d3ee',
  WARNING: '#f59e0b',
  OVERLOAD: '#ef4444',
  SHORT_CIRCUIT: '#ef4444',
  PROTECTED: '#ef4444',
};

const STATE_RGBA_FILL: Record<SystemState, [string, string]> = {
  IDLE: ['rgba(34, 211, 238, 0.16)', 'rgba(34, 211, 238, 0.0)'],
  NORMAL: ['rgba(34, 211, 238, 0.20)', 'rgba(34, 211, 238, 0.0)'],
  WARNING: ['rgba(245, 158, 11, 0.22)', 'rgba(245, 158, 11, 0.0)'],
  OVERLOAD: ['rgba(239, 68, 68, 0.24)', 'rgba(239, 68, 68, 0.0)'],
  SHORT_CIRCUIT: ['rgba(239, 68, 68, 0.28)', 'rgba(239, 68, 68, 0.0)'],
  PROTECTED: ['rgba(239, 68, 68, 0.18)', 'rgba(239, 68, 68, 0.0)'],
};

const STATE_RING_HALO: Record<SystemState, string> = {
  IDLE: 'rgba(34, 211, 238, 0.22)',
  NORMAL: 'rgba(34, 211, 238, 0.24)',
  WARNING: 'rgba(245, 158, 11, 0.26)',
  OVERLOAD: 'rgba(239, 68, 68, 0.28)',
  SHORT_CIRCUIT: 'rgba(239, 68, 68, 0.32)',
  PROTECTED: 'rgba(239, 68, 68, 0.24)',
};

const FAULT_MARKER_STYLES: Record<
  FaultMarker['type'],
  { stroke: string; text: string; shortTag: string }
> = {
  WARNING: {
    stroke: 'rgba(245, 158, 11, 0.36)',
    text: '#fbbf24',
    shortTag: 'WARN',
  },
  OVERLOAD: {
    stroke: 'rgba(239, 68, 68, 0.42)',
    text: '#f87171',
    shortTag: 'OVLD',
  },
  SHORT_CIRCUIT: {
    stroke: 'rgba(239, 68, 68, 0.52)',
    text: '#fca5a5',
    shortTag: 'SHORT',
  },
  PROTECTED: {
    stroke: 'rgba(239, 68, 68, 0.45)',
    text: '#f87171',
    shortTag: 'TRIP',
  },
  RESET: {
    stroke: 'rgba(34, 211, 238, 0.30)',
    text: '#67e8f9',
    shortTag: 'RST',
  },
};

const STATE_BADGE_CLASSES: Record<SystemState, string> = {
  IDLE: 'border-slate-700 bg-slate-900/80 text-slate-300',
  NORMAL: 'border-cyan-500/30 bg-cyan-950/50 text-cyan-300',
  WARNING: 'border-amber-500/40 bg-amber-950/50 text-amber-300',
  OVERLOAD: 'border-red-500/40 bg-red-950/60 text-red-300',
  SHORT_CIRCUIT: 'border-red-500/60 bg-red-950/75 text-red-200',
  PROTECTED: 'border-red-500/40 bg-red-950/50 text-red-300',
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function findMatchingSampleIndex(
  history: TelemetryPoint[],
  marker: FaultMarker,
): number {
  if (history.length === 0) {
    return -1;
  }

  const minElapsed = history[0].elapsedSec;
  const maxElapsed = history[history.length - 1].elapsedSec;
  const toleranceSec = SIMULATION_CONFIG.tickIntervalMs / 1000 + 0.05;

  if (
    marker.elapsedSec < minElapsed - toleranceSec ||
    marker.elapsedSec > maxElapsed + toleranceSec
  ) {
    return -1;
  }

  let bestIdx = -1;
  let bestDiff = Number.POSITIVE_INFINITY;

  for (let i = 0; i < history.length; i += 1) {
    const diff = Math.abs(history[i].elapsedSec - marker.elapsedSec);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }

  if (bestIdx !== -1 && bestDiff <= toleranceSec) {
    return bestIdx;
  }

  return -1;
}

function createTelemetryOverlayPlugin(
  runtimeRef: React.RefObject<ChartPluginRuntimeState>,
): Plugin<'line'> {
  return {
    id: 'dcGuardTelemetryOverlay',
    beforeDatasetsDraw(chart) {
      const runtime = runtimeRef.current;
      const { ctx, chartArea, scales } = chart;
      const yScale = scales.y;

      if (!chartArea || !yScale) {
        return;
      }

      const meta = chart.getDatasetMeta(0);
      const points = meta?.data ?? [];

      ctx.save();
      ctx.beginPath();
      ctx.rect(
        chartArea.left,
        chartArea.top,
        chartArea.right - chartArea.left,
        chartArea.bottom - chartArea.top,
      );
      ctx.clip();

      // 1. Subtle vertical fault event markers matching visible samples
      if (runtime.history.length > 0 && points.length > 0) {
        let lastTagRight = Number.NEGATIVE_INFINITY;
        const tagFontSize = runtime.presentationMode ? 10 : 9;
        ctx.font = `600 ${tagFontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
        ctx.textBaseline = 'middle';

        for (const marker of runtime.faultMarkers) {
          const sampleIdx = findMatchingSampleIndex(runtime.history, marker);
          if (sampleIdx < 0 || sampleIdx >= points.length) {
            continue;
          }

          const pt = points[sampleIdx];
          if (!pt || !Number.isFinite(pt.x)) {
            continue;
          }

          const style = FAULT_MARKER_STYLES[marker.type];
          const x = Math.round(pt.x) + 0.5;

          ctx.save();
          ctx.strokeStyle = style.stroke;
          ctx.lineWidth = runtime.presentationMode ? 1.5 : 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(x, chartArea.top);
          ctx.lineTo(x, chartArea.bottom);
          ctx.stroke();
          ctx.restore();

          // Tiny restrained tag near top edge when spacing permits
          const tagText = style.shortTag;
          const tagPadX = 4;
          const tagWidth = ctx.measureText(tagText).width + tagPadX * 2;
          const tagHeight = runtime.presentationMode ? 16 : 14;
          const tagX = Math.min(
            Math.max(x - tagWidth / 2, chartArea.left + 2),
            chartArea.right - tagWidth - 2,
          );

          if (tagX >= lastTagRight + 4) {
            const tagY = chartArea.top + 4;
            ctx.save();
            ctx.fillStyle = 'rgba(11, 17, 29, 0.88)';
            ctx.strokeStyle = style.stroke;
            ctx.lineWidth = 1;
            drawRoundedRect(ctx, tagX, tagY, tagWidth, tagHeight, 3);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = style.text;
            ctx.textAlign = 'center';
            ctx.fillText(tagText, tagX + tagWidth / 2, tagY + tagHeight / 2 + 0.5);
            ctx.restore();

            lastTagRight = tagX + tagWidth;
          }
        }
      }

      // 2. Crisp horizontal dashed amber threshold reference line + dark pill label
      const thresholdY = yScale.getPixelForValue(runtime.thresholdAmps);
      if (
        Number.isFinite(thresholdY) &&
        thresholdY >= chartArea.top - 2 &&
        thresholdY <= chartArea.bottom + 2
      ) {
        const lineY = Math.round(thresholdY) + 0.5;

        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = runtime.presentationMode ? 2 : 1.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(chartArea.left, lineY);
        ctx.lineTo(chartArea.right, lineY);
        ctx.stroke();
        ctx.restore();

        const labelText = `Threshold: ${runtime.thresholdAmps.toFixed(2)} A`;
        const fontSize = runtime.presentationMode ? 12 : 10;
        ctx.save();
        ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
        const textWidth = ctx.measureText(labelText).width;
        const padX = runtime.presentationMode ? 9 : 7;
        const pillW = textWidth + padX * 2;
        const pillH = runtime.presentationMode ? 22 : 18;
        const pillX = chartArea.right - pillW - 6;
        const rawPillY = lineY - pillH / 2;
        const pillY = Math.min(
          Math.max(rawPillY, chartArea.top + 4),
          chartArea.bottom - pillH - 4,
        );

        ctx.fillStyle = 'rgba(11, 17, 29, 0.94)';
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
        ctx.restore();
      }

      ctx.restore();
    },
    afterDatasetsDraw(chart) {
      const runtime = runtimeRef.current;
      if (runtime.history.length === 0) {
        return;
      }

      const meta = chart.getDatasetMeta(0);
      const points = meta?.data ?? [];
      const latestPoint = points[points.length - 1];
      if (
        !latestPoint ||
        !Number.isFinite(latestPoint.x) ||
        !Number.isFinite(latestPoint.y)
      ) {
        return;
      }

      const { ctx, chartArea } = chart;
      if (!chartArea) {
        return;
      }

      const accent = STATE_COLORS[runtime.state];
      const halo = STATE_RING_HALO[runtime.state];
      const outerRadius = runtime.presentationMode ? 11 : 8.5;
      const ringRadius = runtime.presentationMode ? 7.5 : 6;
      const coreRadius = runtime.presentationMode ? 4 : 3.2;

      ctx.save();
      ctx.beginPath();
      ctx.rect(
        chartArea.left - 12,
        chartArea.top - 12,
        chartArea.right - chartArea.left + 24,
        chartArea.bottom - chartArea.top + 24,
      );
      ctx.clip();

      // Soft outer halo
      ctx.beginPath();
      ctx.arc(latestPoint.x, latestPoint.y, outerRadius, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      // Outer live highlight ring
      ctx.beginPath();
      ctx.arc(latestPoint.x, latestPoint.y, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = runtime.presentationMode ? 2 : 1.5;
      ctx.stroke();

      // Crisp live core point
      ctx.beginPath();
      ctx.arc(latestPoint.x, latestPoint.y, coreRadius, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = '#0f1522';
      ctx.stroke();

      ctx.restore();
    },
  };
}

function computeSuggestedYMax(
  history: TelemetryPoint[],
  thresholdAmps: number,
): number {
  let maxHistoryAmps = 0;
  for (const point of history) {
    if (point.currentAmps > maxHistoryAmps) {
      maxHistoryAmps = point.currentAmps;
    }
  }
  const rawMax = Math.max(
    4,
    thresholdAmps * 1.35,
    maxHistoryAmps * 1.15,
    SIMULATION_CONFIG.defaultThresholdAmps * 2,
  );
  return Math.ceil(rawMax * 2) / 2;
}

export function LiveCurrentChart({
  history,
  faultMarkers,
  thresholdAmps,
  state,
  currentAmps,
  presentationMode = false,
  className = '',
}: LiveCurrentChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart<'line'> | null>(null);

  const runtimeRef = useRef<ChartPluginRuntimeState>({
    history,
    faultMarkers,
    thresholdAmps,
    state,
    presentationMode,
  });

  runtimeRef.current = {
    history,
    faultMarkers,
    thresholdAmps,
    state,
    presentationMode,
  };

  const liveAmps = useMemo(() => {
    if (typeof currentAmps === 'number') {
      return currentAmps;
    }
    if (history.length > 0) {
      return history[history.length - 1].currentAmps;
    }
    return 0;
  }, [currentAmps, history]);

  const overlayPlugin = useMemo(
    () => createTelemetryOverlayPlugin(runtimeRef),
    [],
  );

  // Initialize Chart.js instance once and destroy on unmount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Simulated Current (A)',
            data: [],
            borderColor: STATE_COLORS[runtimeRef.current.state],
            borderWidth: runtimeRef.current.presentationMode ? 2.8 : 2.2,
            tension: 0.22,
            fill: 'start',
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHitRadius: 10,
            backgroundColor: (context) => {
              const { chart } = context;
              const { ctx, chartArea } = chart;
              const currentState = runtimeRef.current.state;
              const [topColor, bottomColor] = STATE_RGBA_FILL[currentState];
              if (!chartArea) {
                return topColor;
              }
              const gradient = ctx.createLinearGradient(
                0,
                chartArea.top,
                0,
                chartArea.bottom,
              );
              gradient.addColorStop(0, topColor);
              gradient.addColorStop(1, bottomColor);
              return gradient;
            },
            segment: {
              borderColor: (ctx: ScriptableLineSegmentContext) => {
                const point = runtimeRef.current.history[ctx.p1DataIndex];
                const pointState = point?.state ?? runtimeRef.current.state;
                return STATE_COLORS[pointState];
              },
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        layout: {
          padding: {
            top: 10,
            right: 8,
            bottom: 2,
            left: 2,
          },
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            enabled: true,
            backgroundColor: '#090e17',
            borderColor: '#334155',
            borderWidth: 1,
            titleColor: '#94a3b8',
            bodyColor: '#f8fafc',
            padding: 10,
            displayColors: false,
            titleFont: {
              family:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              size: 11,
            },
            bodyFont: {
              family:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              size: 12,
            },
            callbacks: {
              title: (items) => {
                const first = items[0];
                if (!first) {
                  return '';
                }
                const pt = runtimeRef.current.history[first.dataIndex];
                if (!pt) {
                  return first.label;
                }
                return `${pt.timestamp}  (+${pt.elapsedSec.toFixed(2)}s)`;
              },
              label: (item) => {
                const pt = runtimeRef.current.history[item.dataIndex];
                if (!pt) {
                  return `${Number(item.raw).toFixed(2)} A`;
                }
                return [
                  `Current:   ${pt.currentAmps.toFixed(2)} A`,
                  `Threshold: ${runtimeRef.current.thresholdAmps.toFixed(2)} A`,
                  `State:     ${pt.state.replace('_', ' ')}`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(30, 41, 59, 0.55)',
              tickLength: 4,
            },
            border: {
              color: '#1e293b',
            },
            ticks: {
              color: '#64748b',
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 9,
              font: {
                family:
                  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                size: 11,
              },
            },
          },
          y: {
            min: 0,
            suggestedMax: computeSuggestedYMax(
              runtimeRef.current.history,
              runtimeRef.current.thresholdAmps,
            ),
            grid: {
              color: 'rgba(30, 41, 59, 0.7)',
            },
            border: {
              color: '#1e293b',
            },
            ticks: {
              color: '#94a3b8',
              font: {
                family:
                  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                size: 11,
              },
              callback: (value) => `${Number(value).toFixed(1)} A`,
            },
          },
        },
      },
      plugins: [overlayPlugin],
    };

    const chart = new Chart(canvas, config);
    chartRef.current = chart;

    return () => {
      chart.destroy();
      chartRef.current = null;
    };
  }, [overlayPlugin]);

  // Update chart data & scales in place without animation
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) {
      return;
    }

    const labels = history.map((point) => `${point.elapsedSec.toFixed(1)}s`);
    const values = history.map((point) => point.currentAmps);

    chart.data.labels = labels;
    const dataset = chart.data.datasets[0];
    if (dataset) {
      dataset.data = values;
      dataset.borderColor = STATE_COLORS[state];
      dataset.borderWidth = presentationMode ? 2.8 : 2.2;
    }

    const yScale = chart.options.scales?.y;
    if (yScale) {
      yScale.suggestedMax = computeSuggestedYMax(history, thresholdAmps);
      if (yScale.ticks && yScale.ticks.font && typeof yScale.ticks.font === 'object') {
        (yScale.ticks.font as { size?: number }).size = presentationMode ? 13 : 11;
      }
    }

    const xScale = chart.options.scales?.x;
    if (xScale?.ticks) {
      xScale.ticks.maxTicksLimit = presentationMode ? 7 : 9;
      if (xScale.ticks.font && typeof xScale.ticks.font === 'object') {
        (xScale.ticks.font as { size?: number }).size = presentationMode ? 13 : 11;
      }
    }

    chart.update('none');
  }, [history, faultMarkers, thresholdAmps, state, presentationMode]);

  const activeColor = STATE_COLORS[state];

  return (
    <section
      aria-label="Live simulated current waveform"
      className={`rounded-xl border border-slate-800 bg-[#0f1522] p-4 shadow-lg shadow-black/30 ${
        presentationMode ? 'p-5' : 'p-4'
      } ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-950/70"
            aria-hidden="true"
          >
            <Activity
              className="h-4 w-4"
              style={{ color: activeColor }}
            />
          </span>
          <div>
            <h2
              className={`font-semibold tracking-wider text-slate-100 uppercase ${
                presentationMode ? 'text-base' : 'text-xs'
              }`}
            >
              Live Current Telemetry Trace
            </h2>
            <p
              className={`text-slate-400 ${
                presentationMode ? 'text-sm' : 'text-xs'
              }`}
            >
              Rolling {SIMULATION_CONFIG.maxHistoryPoints}-sample window (
              {SIMULATION_CONFIG.tickIntervalMs} ms cadence)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-baseline gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-1.5">
            <span
              className={`uppercase tracking-wider text-slate-400 ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              Live
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                presentationMode ? 'text-xl' : 'text-base'
              }`}
              style={{ color: activeColor }}
            >
              {liveAmps.toFixed(2)} A
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono font-medium uppercase tracking-wider ${
              presentationMode ? 'text-xs' : 'text-[11px]'
            } ${STATE_BADGE_CLASSES[state]}`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: activeColor }}
            />
            {state.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div
        className={`relative w-full ${
          presentationMode
            ? 'h-[360px] sm:h-[420px]'
            : 'h-[260px] sm:h-[300px]'
        }`}
      >
        <canvas ref={canvasRef} />
        {history.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rounded-md border border-slate-800 bg-[#0b111d]/90 px-3 py-1.5 font-mono text-xs tracking-wider text-slate-400 uppercase">
              Awaiting simulated telemetry samples
            </span>
          </div>
        )}
      </div>

      <div
        className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2.5 text-slate-400 ${
          presentationMode ? 'text-xs' : 'text-[11px]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#22d3ee]" />
            Normal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
            Warning / Threshold
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#ef4444]" />
            Overload / Short / Tripped
          </span>
        </div>
        <span className="font-mono text-slate-400 tabular-nums">
          Threshold: {thresholdAmps.toFixed(2)} A
        </span>
      </div>
    </section>
  );
}
