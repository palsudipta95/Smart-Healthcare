import { useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Watch, Clock, Plug, Unplug, Link2, Activity } from "lucide-react"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import { usePatients } from "@/features/patients/hooks"
import { useDevices, usePairDevice, useToggleDevice } from "@/features/devices/hooks"
import { useLiveVitals } from "@/features/devices/simulator"
import { useAlertSettings } from "@/features/alerts/store"
import type { Device } from "@/types"

const statusStyle: Record<Device["status"], { dot: string; text: string; label: string }> = {
  connected: { dot: "bg-green-500", text: "text-green-700", label: "Connected" },
  syncing: { dot: "bg-medi animate-pulse", text: "text-medi", label: "Syncing" },
  disconnected: { dot: "bg-slate-400", text: "text-slate-500", label: "Disconnected" },
}

function timeAgo(iso: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (min < 1) return "just now"
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} hr ago`
  return `${Math.round(h / 24)} day ago`
}

function PairControl({
  deviceId,
  freePatients,
}: {
  deviceId: string
  freePatients: { id: string; name: string }[]
}) {
  const pair = usePairDevice()
  const [patientId, setPatientId] = useState("")

  if (freePatients.length === 0)
    return <p className="text-xs text-slate-400">Shob patient er device ache</p>

  return (
    <div className="flex gap-2">
      <select
        value={patientId}
        onChange={(e) => setPatientId(e.target.value)}
        className="min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-medi"
      >
        <option value="">Select patient</option>
        {freePatients.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <button
        disabled={!patientId || pair.isPending}
        onClick={() => pair.mutate({ deviceId, patientId })}
        className="flex items-center gap-1 rounded-full bg-medi px-4 py-1.5 text-sm text-white transition hover:bg-medi/85 disabled:opacity-50"
      >
        <Link2 size={14} /> Pair
      </button>
    </div>
  )
}

function LivePanel({
  patientId,
  patientName,
  deviceName,
}: {
  patientId: string
  patientName: string
  deviceName: string
}) {
  const points = useLiveVitals(patientId, true)
  const { thresholds: t } = useAlertSettings()
  const v = points[points.length - 1]

  const stats = v
    ? [
        { label: "Heart Rate", value: `${v.heartRate} bpm`, bad: v.heartRate > t.heartRateMax || v.heartRate < t.heartRateMin },
        { label: "SpO₂", value: `${v.spo2}%`, bad: v.spo2 < t.spo2Min },
        { label: "Blood Pressure", value: `${v.systolic}/${v.diastolic}`, bad: v.systolic > t.systolicMax },
        { label: "Temperature", value: `${v.temperature}°C`, bad: v.temperature > t.temperatureMax },
      ]
    : []

  const data = points.map((p) => ({
    time: new Date(p.timestamp).toLocaleTimeString([], {
      minute: "2-digit",
      second: "2-digit",
    }),
    heartRate: p.heartRate,
  }))

  return (
    <div className="rounded-lg bg-white p-6 shadow-[0_2px_15px_rgba(0,0,0,0.1)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">Live Monitor</h3>
          <p className="text-sm text-slate-500">
            {patientName} · {deviceName}
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> LIVE
        </span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg bg-medi-light p-3 text-center">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p
              className={`font-heading text-xl font-semibold ${
                s.bad ? "text-red-600" : "text-medi-dark"
              }`}
            >
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mb-1 text-xs text-slate-500">Heart rate (last 60 sec)</p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="time" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10 }} domain={["dataMin - 5", "dataMax + 5"]} width={35} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="heartRate"
              name="Heart rate"
              stroke="#1977cc"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default function Devices() {
  const { data: devices, isLoading } = useDevices()
  const { data: patients } = usePatients()
  const toggle = useToggleDevice()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const list = devices ?? []
  const nameOf = (id?: string) => patients?.find((p) => p.id === id)?.name
  const assigned = new Set(list.map((d) => d.patientId).filter(Boolean))
  const freePatients = (patients ?? []).filter((p) => !assigned.has(p.id))

  const eligible = list.filter((d) => d.status === "connected" && d.patientId)
  const active = eligible.find((d) => d.id === selectedId) ?? eligible[0]

  const online = list.filter((d) => d.status === "connected").length

  return (
    <section className="bg-medi-light py-[60px]">
      <Container>
        <SectionTitle
          title="Devices"
          subtitle={`${online} of ${list.length} wearable devices are online`}
        />

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Device list */}
          <div className="grid h-fit gap-4 sm:grid-cols-2 lg:col-span-3">
            {isLoading && <p className="text-slate-400">Loading...</p>}
            {list.map((d) => {
              const s = statusStyle[d.status]
              const low = d.battery < 20
              const monitored = active?.id === d.id
              return (
                <div
                  key={d.id}
                  className={`rounded-[10px] bg-white p-5 shadow-[0_2px_15px_rgba(0,0,0,0.1)] ${
                    monitored ? "ring-2 ring-medi" : ""
                  }`}
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-medi-light text-medi">
                        <Watch size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-medi-dark">{d.name}</p>
                        <p className="text-sm text-slate-500">
                          {nameOf(d.patientId) ?? "Unassigned"}
                        </p>
                      </div>
                    </div>
                    <span className={`flex items-center gap-1.5 text-xs font-medium ${s.text}`}>
                      <span className={`h-2 w-2 rounded-full ${s.dot}`} /> {s.label}
                    </span>
                  </div>

                  <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                    <span>Battery</span>
                    <span className={low ? "font-semibold text-red-600" : ""}>
                      {d.battery}%{low && " (low)"}
                    </span>
                  </div>
                  <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${low ? "bg-red-500" : "bg-green-500"}`}
                      style={{ width: `${d.battery}%` }}
                    />
                  </div>

                  <p className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock size={12} /> Last sync: {timeAgo(d.lastSync)}
                  </p>

                  {!d.patientId ? (
                    <PairControl deviceId={d.id} freePatients={freePatients} />
                  ) : (
                    <div className="flex gap-2">
                      {d.status === "connected" && (
                        <button
                          onClick={() => setSelectedId(d.id)}
                          className="flex items-center gap-1 rounded-full bg-medi px-4 py-1.5 text-sm text-white transition hover:bg-medi/85"
                        >
                          <Activity size={14} /> {monitored ? "Monitoring" : "Monitor"}
                        </button>
                      )}
                      <button
                        disabled={toggle.isPending || d.status === "syncing"}
                        onClick={() =>
                          toggle.mutate({
                            deviceId: d.id,
                            connected: d.status === "disconnected",
                          })
                        }
                        className="flex items-center gap-1 rounded-full bg-medi-light px-4 py-1.5 text-sm text-medi-dark transition hover:bg-slate-200 disabled:opacity-50"
                      >
                        {d.status === "disconnected" ? (
                          <>
                            <Plug size={14} /> Connect
                          </>
                        ) : (
                          <>
                            <Unplug size={14} /> Disconnect
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Live panel */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-24">
              {active && active.patientId ? (
                <LivePanel
                  key={active.id}
                  patientId={active.patientId}
                  patientName={nameOf(active.patientId) ?? ""}
                  deviceName={active.name}
                />
              ) : (
                <div className="rounded-lg bg-white p-8 text-center text-slate-400 shadow-[0_2px_15px_rgba(0,0,0,0.1)]">
                  Live data dekhte ekta connected device e Monitor click koro
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}