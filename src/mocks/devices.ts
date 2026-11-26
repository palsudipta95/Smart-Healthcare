import type { Device } from "@/types"

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString()

// Mutable rakhchi jate pair/disconnect mock API te kaj kore
export const devices: Device[] = [
  { id: "d1", name: "FitBand Pro #1", patientId: "p1", status: "connected", battery: 82, lastSync: ago(1) },
  { id: "d2", name: "FitBand Pro #2", patientId: "p2", status: "connected", battery: 64, lastSync: ago(2) },
  { id: "d3", name: "CardioWatch #3", patientId: "p3", status: "connected", battery: 45, lastSync: ago(1) },
  { id: "d4", name: "FitBand Pro #4", patientId: "p4", status: "syncing", battery: 71, lastSync: ago(9) },
  { id: "d5", name: "CardioWatch #5", patientId: "p5", status: "connected", battery: 58, lastSync: ago(3) },
  { id: "d6", name: "CardioWatch #6", patientId: "p6", status: "connected", battery: 17, lastSync: ago(1) },
  { id: "d7", name: "FitBand Pro #7", patientId: "p7", status: "disconnected", battery: 9, lastSync: ago(240) },
  { id: "d8", name: "FitBand Pro #8", patientId: "p8", status: "connected", battery: 90, lastSync: ago(4) },
  { id: "d9", name: "FitBand Pro #9", status: "disconnected", battery: 100, lastSync: ago(1440) },
  { id: "d10", name: "CardioWatch #10", status: "disconnected", battery: 96, lastSync: ago(2880) },
]