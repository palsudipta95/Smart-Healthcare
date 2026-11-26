import { useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import { usePatients } from "@/features/patients/hooks"
import { useAnalytics } from "@/features/analytics/hooks"
import type { Range, Key } from "@/features/analytics/api"

type Metric = "heartRate" | "spo2" | "bloodPressure" | "temperature"

const metrics: Record<
  Metric,
  {
    label: string
    unit: string
    statKey: Key
    lines: { key: Key; name: string; color: string }[]
  }
> = {
  heartRate: {
    label: "Heart Rate",
    unit: "bpm",
    statKey: "heartRate",
    lines: [{ key: "heartRate", name: "Heart rate", color: "#1977cc" }],
  },
  spo2: {
    label: "SpO₂",
    unit: "%",
    statKey: "spo2",
    lines: [{ key: "spo2", name: "SpO₂", color: "#0d9488" }],
  },
  bloodPressure: {
    label: "Blood Pressure",
    unit: "mmHg",
    statKey: "systolic",
    lines: [
      { key: "systolic", name: "Systolic", color: "#dc2626" },
      { key: "diastolic", name: "Diastolic", color: "#f59e0b" },
    ],
  },
  temperature: {
    label: "Temperature",
    unit: "°C",
    statKey: "temperature",
    lines: [{ key: "temperature", name: "Temperature", color: "#7c3aed" }],
  },
}

const ranges: { value: Range; label: string }[] = [
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
]

export default function Analytics() {
  const { data: patients } = usePatients()
  const [patientId, setPatientId] = useState("p1")
  const [range, setRange] = useState<Range>("7d")
  const [metric, setMetric] = useState<Metric>("heartRate")

  const { data, isLoading } = useAnalytics(patientId, range)
  const m = metrics[metric]
  const stat = data?.stats[m.statKey]

  return (
    <section className="bg-medi-light py-[60px]">
      <Container>
        <SectionTitle
          title="Analytics"
          subtitle="Vitals trends and summary for each patient"
        />

        {/* Controls */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-medi lg:w-72"
          >
            {(patients ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.condition})
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2">
            {ranges.map((r) => (
              <button
                key={r.value}
                onClick={() => setRange(r.value)}
                className={`rounded-full px-4 py-1.5 text-sm transition ${
                  range === r.value
                    ? "bg-medi text-white"
                    : "bg-white text-medi-dark hover:bg-slate-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Metric tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(Object.keys(metrics) as Metric[]).map((k) => (
            <button
              key={k}
              onClick={() => setMetric(k)}
              className={`rounded-full px-4 py-1.5 text-sm transition ${
                metric === k
                  ? "bg-medi-dark text-white"
                  : "text-medi-dark hover:bg-white"
              }`}
            >
              {metrics[k].label}
            </button>
          ))}
        </div>

        {/* Summary stats */}
        <div className="mb-6 grid gap-6 sm:grid-cols-3">
          {(["avg", "min", "max"] as const).map((k) => (
            <div
              key={k}
              className="rounded-[10px] bg-white p-6 text-center shadow-[0_2px_15px_rgba(0,0,0,0.1)]"
            >
              <p className="text-sm uppercase tracking-wide text-slate-500">
                {k === "avg" ? "Average" : k === "min" ? "Minimum" : "Maximum"}
                {metric === "bloodPressure" && " (systolic)"}
              </p>
              <p className="font-heading text-3xl font-semibold text-medi-dark">
                {stat ? stat[k] : "-"}{" "}
                <span className="text-base font-normal text-slate-400">{m.unit}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="rounded-lg bg-white p-6 shadow-[0_2px_15px_rgba(0,0,0,0.1)]">
          <h3 className="mb-4 text-xl font-bold">
            {m.label} trend
          </h3>
          {isLoading || !data ? (
            <div className="flex h-80 items-center justify-center text-slate-400">
              Loading...
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.points}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    domain={["dataMin - 5", "dataMax + 5"]}
                    width={45}
                  />
                  <Tooltip />
                  {m.lines.length > 1 && <Legend />}
                  {m.lines.map((l) => (
                    <Line
                      key={l.key}
                      type="monotone"
                      dataKey={l.key}
                      name={l.name}
                      stroke={l.color}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}