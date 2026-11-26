import { getLatestVital } from "./patients"
import type { Vital } from "@/types"

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (s: string) =>
  [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)

export const HISTORY_DAYS = 30

export function getHistory(patientId: string): Vital[] {
  const base = getLatestVital(patientId)
  const rand = seeded(hash(patientId))
  const end = new Date()
  end.setMinutes(0, 0, 0)

  const out: Vital[] = []
  for (let i = HISTORY_DAYS * 24 - 1; i >= 0; i--) {
    const ts = new Date(end.getTime() - i * 3600_000)
    const daily = Math.sin(((ts.getHours() - 4) / 24) * 2 * Math.PI)
    const n = () => rand() - 0.5

    out.push({
      patientId,
      timestamp: ts.toISOString(),
      heartRate: Math.round(base.heartRate + daily * 6 + n() * 12),
      spo2: Math.min(100, Math.round(base.spo2 + n() * 3)),
      systolic: Math.round(base.systolic + daily * 4 + n() * 10),
      diastolic: Math.round(base.diastolic + daily * 3 + n() * 6),
      temperature: Math.round((base.temperature + daily * 0.2 + n() * 0.4) * 10) / 10,
    })
  }
  return out
}