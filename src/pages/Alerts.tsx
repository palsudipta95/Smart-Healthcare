import { useState } from "react"
import { Link } from "react-router-dom"
import { Check, RotateCcw } from "lucide-react"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import StatusBadge from "@/components/StatusBadge"
import { useAlerts } from "@/features/alerts/hooks"
import { useAlertSettings, type Thresholds } from "@/features/alerts/store"
import type { Severity } from "@/types"

const border: Record<Severity, string> = {
  normal: "border-l-green-500",
  warning: "border-l-amber-500",
  critical: "border-l-red-500",
}

const fields: { key: keyof Thresholds; label: string; unit: string; step: number }[] = [
  { key: "heartRateMin", label: "Heart rate min", unit: "bpm", step: 1 },
  { key: "heartRateMax", label: "Heart rate max", unit: "bpm", step: 1 },
  { key: "spo2Min", label: "SpO₂ min", unit: "%", step: 1 },
  { key: "systolicMax", label: "Systolic BP max", unit: "mmHg", step: 1 },
  { key: "temperatureMax", label: "Temperature max", unit: "°C", step: 0.1 },
]

const filters: ("all" | Severity)[] = ["all", "critical", "warning"]

export default function Alerts() {
  const { alerts, unreadCount, isLoading } = useAlerts()
  const { thresholds, setThreshold, resetThresholds, acknowledge } = useAlertSettings()
  const [filter, setFilter] = useState<"all" | Severity>("all")
  const [showDone, setShowDone] = useState(false)

  const rows = alerts.filter(
    (a) => (filter === "all" || a.severity === filter) && (showDone || !a.acknowledged)
  )

  return (
    <section className="bg-medi-light py-[60px]">
      <Container>
        <SectionTitle
          title="Health Alerts"
          subtitle={`${unreadCount} unacknowledged alert${unreadCount === 1 ? "" : "s"}`}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Alert list */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {filters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`rounded-full px-4 py-1.5 text-sm capitalize transition ${
                      filter === f
                        ? "bg-medi text-white"
                        : "bg-white text-medi-dark hover:bg-slate-200"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showDone}
                  onChange={(e) => setShowDone(e.target.checked)}
                />
                Show acknowledged
              </label>
            </div>

            <div className="space-y-3">
              {isLoading && <p className="text-slate-400">Loading...</p>}
              {!isLoading && rows.length === 0 && (
                <div className="rounded-lg bg-white p-8 text-center text-slate-400 shadow-[0_2px_15px_rgba(0,0,0,0.1)]">
                  No alerts to show
                </div>
              )}
              {rows.map((a) => (
                <div
                  key={a.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border-l-4 bg-white p-4 shadow-[0_2px_15px_rgba(0,0,0,0.1)] ${border[a.severity]} ${
                    a.acknowledged ? "opacity-60" : ""
                  }`}
                >
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <StatusBadge status={a.severity} />
                      <span className="text-xs text-slate-400">
                        {new Date(a.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="font-medium text-medi-dark">{a.message}</p>
                    <Link
                      to={`/patients/${a.patientId}`}
                      className="text-sm text-medi hover:underline"
                    >
                      View patient
                    </Link>
                  </div>
                  {!a.acknowledged && (
                    <button
                      onClick={() => acknowledge([a.id])}
                      className="flex items-center gap-1 rounded-full bg-medi-light px-4 py-1.5 text-sm text-medi-dark transition hover:bg-medi hover:text-white"
                    >
                      <Check size={14} /> Acknowledge
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Threshold settings */}
          <div className="h-fit rounded-lg bg-white p-6 shadow-[0_2px_15px_rgba(0,0,0,0.1)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold">Thresholds</h3>
              <button
                onClick={resetThresholds}
                className="flex items-center gap-1 text-sm text-medi hover:underline"
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
            <div className="space-y-4">
              {fields.map(({ key, label, unit, step }) => (
                <label key={key} className="block text-sm">
                  <span className="mb-1 block text-slate-500">{label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step={step}
                      value={thresholds[key]}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value)
                        if (!Number.isNaN(n)) setThreshold(key, n)
                      }}
                      className="w-full rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-medi"
                    />
                    <span className="w-12 text-slate-400">{unit}</span>
                  </div>
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Warning: threshold ke cross korle. Critical: threshold theke onek beshi hole.
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}