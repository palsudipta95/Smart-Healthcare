import { getHistory } from "@/mocks/history"
import type { Vital } from "@/types"

export type Range = "24h" | "7d" | "30d"

export interface Point {
  label: string
  heartRate: number
  spo2: number
  systolic: number
  diastolic: number
  temperature: number
}

export interface Stat {
  avg: number
  min: number
  max: number
}

const KEYS = ["heartRate", "spo2", "systolic", "diastolic", "temperature"] as const
export type Key = (typeof KEYS)[number]
export type Stats = Record<Key, Stat>

export interface AnalyticsResult {
  points: Point[]
  stats: Stats
}

const HOURS: Record<Range, number> = { "24h": 24, "7d": 168, "30d": 720 }
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const round1 = (n: number) => Math.round(n * 10) / 10

function average(list: Vital[]): Omit<Point, "label"> {
  const mean = (k: Key) => round1(list.reduce((s, v) => s + v[k], 0) / list.length)
  return {
    heartRate: mean("heartRate"),
    spo2: mean("spo2"),
    systolic: mean("systolic"),
    diastolic: mean("diastolic"),
    temperature: mean("temperature"),
  }
}

// Pore ei function Django API call diye replace hobe
export async function fetchAnalytics(
  patientId: string,
  range: Range
): Promise<AnalyticsResult> {
  await delay()
  const raw = getHistory(patientId).slice(-HOURS[range])

  let points: Point[]
  if (range === "24h") {
    points = raw.map((v) => ({
      label: new Date(v.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      ...average([v]),
    }))
  } else {
    const days = new Map<string, Vital[]>()
    for (const v of raw) {
      const day = new Date(v.timestamp).toLocaleDateString([], {
        month: "short",
        day: "numeric",
      })
      days.set(day, [...(days.get(day) ?? []), v])
    }
    points = [...days].map(([label, list]) => ({ label, ...average(list) }))
  }

  const stats = {} as Stats
  for (const k of KEYS) {
    const values = raw.map((v) => v[k])
    stats[k] = {
      avg: round1(values.reduce((a, b) => a + b, 0) / values.length),
      min: Math.min(...values),
      max: Math.max(...values),
    }
  }

  return { points, stats }
}