import { devices } from "@/mocks/devices"
import type { Device } from "@/types"

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

function find(id: string) {
  const d = devices.find((x) => x.id === id)
  if (!d) throw new Error("Device not found")
  return d
}

// Pore ei function gulo Django API call diye replace hobe
export async function fetchDevices(): Promise<Device[]> {
  await delay()
  return devices.map((d) => ({ ...d }))
}

export async function pairDevice(deviceId: string, patientId: string): Promise<Device> {
  await delay()
  const d = find(deviceId)
  d.patientId = patientId
  d.status = "connected"
  d.lastSync = new Date().toISOString()
  return { ...d }
}

export async function setDeviceConnection(
  deviceId: string,
  connected: boolean
): Promise<Device> {
  await delay()
  const d = find(deviceId)
  d.status = connected ? "connected" : "disconnected"
  if (connected) d.lastSync = new Date().toISOString()
  return { ...d }
}