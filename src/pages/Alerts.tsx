import { useState } from "react"
import { Link } from "react-router-dom"
import { Check, RotateCcw } from "lucide-react"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import StatusBadge from "@/components/StatusBadge"
import { useAlerts } from "@/features/alerts/hooks"
import { useAlertSettings, type Thresholds } from "@/features/alerts/store"
import { panel, card, field, pill } from "@/lib/theme"
import type { Severity } from "@/types"

const bar: Record<Severity, string> = {
  normal: "bg-green-500",
  warning: "bg-amber-500",
  critical: "bg-red-500",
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
    <section className="py-[60px]">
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
                    className={`${pill(filter === f)} capitalize`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
                <input
                  type="checkbox"
                  checked={showDone}
                  onChange={(e) => setShowDone(e.target.checked)}
                />
                Show acknowledged
              </label>
            </div>

            <div className="space-y-3">
              {isLoading && <p className="text-white">Loading...</p>}
              {!isLoading && rows.length === 0 && (
                <div className={`${panel} p-8 text-center text-slate-400`}>
                  No alerts to show
                </div>
              )}
              {rows.map((a) => (
                <div
                  key={a.id}
                  className={`${card} relative flex flex-wrap items-center justify-between gap-3 overflow-hidden p-4 pl-6 ${
                    a.acknowledged ? "opacity-60" : ""
                  }`}
                >
                  <span className={`absolute inset-y-0 left-0 w-1.5 ${bar[a.severity]}`} />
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
          <div className={`${panel} h-fit p-6`}>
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
                      className={`${field} rounded-md`}
                    />
                    <span className="w-12 text-slate-400">{unit}</span>
                  </div>
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Warning: a value crosses the threshold. Critical: a value is far beyond the threshold.
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}