import { useEffect, useState } from "react"
import { getLatestVital } from "@/mocks/patients"
import type { Vital } from "@/types"

const noise = (amp: number) => (Math.random() - 0.5) * amp

// base er dike ektu ektu kore tene rakhe, jate value ulta-palta na hoye ghure
const drift = (cur: number, base: number, amp: number) =>
  base + (cur - base) * 0.8 + noise(amp)

export function useLiveVitals(patientId: string | undefined, enabled: boolean, max = 30) {
  const [points, setPoints] = useState<Vital[]>([])

  useEffect(() => {
    if (!patientId || !enabled) {
      setPoints([])
      return
    }

    const base = getLatestVital(patientId)
    let cur = base
    setPoints([])

    const tick = () => {
      cur = {
        ...cur,
        timestamp: new Date().toISOString(),
        heartRate: Math.round(drift(cur.heartRate, base.heartRate, 6)),
        spo2: Math.min(100, Math.round(drift(cur.spo2, base.spo2, 2))),
        systolic: Math.round(drift(cur.systolic, base.systolic, 6)),
        diastolic: Math.round(drift(cur.diastolic, base.diastolic, 4)),
        temperature: Math.round(drift(cur.temperature, base.temperature, 0.2) * 10) / 10,
      }
      setPoints((prev) => [...prev, cur].slice(-max))
    }

    tick()
    const id = setInterval(tick, 2000)
    return () => clearInterval(id)
  }, [patientId, enabled, max])

  return points
}