import type { Alert, Severity } from "@/types"
import type { PatientWithVital } from "@/features/patients/api"
import type { Thresholds } from "./store"

type Result = { severity: Severity; message: string } | null

export function generateAlerts(
  patients: PatientWithVital[],
  t: Thresholds,
  acknowledged: string[]
): Alert[] {
  const out: Alert[] = []

  const push = (
    p: PatientWithVital,
    type: Alert["type"],
    r: Result
  ) => {
    if (!r) return
    const id = `${p.id}-${type}-${r.severity}`
    out.push({
      id,
      patientId: p.id,
      type,
      severity: r.severity,
      message: `${p.name}: ${r.message}`,
      createdAt: p.vital.timestamp,
      acknowledged: acknowledged.includes(id),
    })
  }

  for (const p of patients) {
    const v = p.vital

    // Heart rate
    let hr: Result = null
    if (v.heartRate > t.heartRateMax + 20)
      hr = { severity: "critical", message: `Heart rate very high (${v.heartRate} bpm)` }
    else if (v.heartRate > t.heartRateMax)
      hr = { severity: "warning", message: `Heart rate high (${v.heartRate} bpm)` }
    else if (v.heartRate < t.heartRateMin)
      hr = { severity: "warning", message: `Heart rate low (${v.heartRate} bpm)` }
    push(p, "heartRate", hr)

    // SpO2
    let sp: Result = null
    if (v.spo2 < t.spo2Min - 5)
      sp = { severity: "critical", message: `SpO₂ critically low (${v.spo2}%)` }
    else if (v.spo2 < t.spo2Min)
      sp = { severity: "warning", message: `SpO₂ low (${v.spo2}%)` }
    push(p, "spo2", sp)

    // Blood pressure
    let bp: Result = null
    if (v.systolic > t.systolicMax + 30)
      bp = { severity: "critical", message: `Blood pressure very high (${v.systolic}/${v.diastolic})` }
    else if (v.systolic > t.systolicMax)
      bp = { severity: "warning", message: `Blood pressure high (${v.systolic}/${v.diastolic})` }
    push(p, "bloodPressure", bp)

    // Temperature
    let tp: Result = null
    if (v.temperature > t.temperatureMax + 1)
      tp = { severity: "critical", message: `High fever (${v.temperature}°C)` }
    else if (v.temperature > t.temperatureMax)
      tp = { severity: "warning", message: `Temperature high (${v.temperature}°C)` }
    push(p, "temperature", tp)
  }

  const rank: Record<Severity, number> = { critical: 0, warning: 1, normal: 2 }
  return out.sort((a, b) => rank[a.severity] - rank[b.severity])
}