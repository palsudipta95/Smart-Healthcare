import { patients, getLatestVital, addMockPatient } from "@/mocks/patients"
import type { Patient, Vital } from "@/types"

export type PatientWithVital = Patient & { vital: Vital }

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// Pore ei function gulo real API call diye replace korbo
export async function fetchPatients(): Promise<PatientWithVital[]> {
  await delay()
  return patients.map((p) => ({ ...p, vital: getLatestVital(p.id) }))
}

export async function fetchPatient(id: string): Promise<PatientWithVital | null> {
  await delay()
  const p = patients.find((x) => x.id === id)
  return p ? { ...p, vital: getLatestVital(p.id) } : null
}
export type NewPatient = Omit<Patient, "id" | "status">

export async function createPatient(input: NewPatient): Promise<Patient> {
  await delay()
  return addMockPatient(input)
}