import { useSyncExternalStore } from "react"

export interface Thresholds {
  heartRateMin: number
  heartRateMax: number
  spo2Min: number
  systolicMax: number
  temperatureMax: number
}

export const defaultThresholds: Thresholds = {
  heartRateMin: 50,
  heartRateMax: 100,
  spo2Min: 94,
  systolicMax: 140,
  temperatureMax: 37.5,
}

interface State {
  thresholds: Thresholds
  acknowledged: string[]
}

const KEY = "smarthealth-alert-settings"

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw)
      return {
        thresholds: { ...defaultThresholds, ...p.thresholds },
        acknowledged: p.acknowledged ?? [],
      }
    }
  } catch {
    // ignore
  }
  return { thresholds: defaultThresholds, acknowledged: [] }
}

let state = load()
const listeners = new Set<() => void>()

function set(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

const getSnapshot = () => state

export function useAlertSettings() {
  const s = useSyncExternalStore(subscribe, getSnapshot)
  return {
    thresholds: s.thresholds,
    acknowledged: s.acknowledged,
    setThreshold: (key: keyof Thresholds, value: number) =>
      set({ ...state, thresholds: { ...state.thresholds, [key]: value } }),
    resetThresholds: () => set({ ...state, thresholds: defaultThresholds }),
    acknowledge: (ids: string[]) =>
      set({ ...state, acknowledged: [...new Set([...state.acknowledged, ...ids])] }),
  }
}