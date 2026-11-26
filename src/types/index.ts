export type Severity = "normal" | "warning" | "critical"

export interface Patient {
  id: string
  name: string
  age: number
  gender: "male" | "female" | "other"
  condition: string
  status: Severity
}

export interface Vital {
  patientId: string
  timestamp: string // ISO
  heartRate: number // bpm
  spo2: number // %
  systolic: number
  diastolic: number
  temperature: number // °C
}

export interface Alert {
  id: string
  patientId: string
  type: "heartRate" | "spo2" | "bloodPressure" | "temperature"
  severity: Severity
  message: string
  createdAt: string
  acknowledged: boolean
}

export interface Device {
  id: string
  name: string
  patientId?: string
  status: "connected" | "disconnected" | "syncing"
  battery: number
  lastSync: string
}