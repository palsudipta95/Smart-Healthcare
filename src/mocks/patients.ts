import type { Patient, Vital } from "@/types"

export const patients: Patient[] = [
  { id: "p1", name: "Rahim Uddin", age: 58, gender: "male", condition: "Hypertension", status: "normal" },
  { id: "p2", name: "Fatema Begum", age: 64, gender: "female", condition: "Type 2 Diabetes", status: "warning" },
  { id: "p3", name: "Kamal Hossain", age: 71, gender: "male", condition: "Heart Failure", status: "critical" },
  { id: "p4", name: "Nusrat Jahan", age: 34, gender: "female", condition: "Asthma", status: "normal" },
  { id: "p5", name: "Sabbir Ahmed", age: 45, gender: "male", condition: "Arrhythmia", status: "warning" },
  { id: "p6", name: "Shirin Akter", age: 52, gender: "female", condition: "COPD", status: "critical" },
  { id: "p7", name: "Imran Khan", age: 29, gender: "male", condition: "Post-surgery Recovery", status: "normal" },
  { id: "p8", name: "Rokeya Khatun", age: 67, gender: "female", condition: "Hypertension", status: "warning" },
  { id: "p9", name: "Tanvir Alam", age: 39, gender: "male", condition: "Sleep Apnea", status: "normal" },
  { id: "p10", name: "Mahmuda Sultana", age: 59, gender: "female", condition: "Coronary Artery Disease", status: "normal" },
]

// [heartRate, spo2, systolic, diastolic, temperature]
const latest: Record<string, [number, number, number, number, number]> = {
  p1: [74, 97, 128, 82, 36.7],
  p2: [98, 94, 142, 90, 37.4],
  p3: [128, 88, 168, 102, 37.9],
  p4: [80, 98, 118, 76, 36.6],
  p5: [112, 95, 135, 86, 36.8],
  p6: [118, 86, 150, 95, 38.4],
  p7: [72, 99, 120, 78, 36.9],
  p8: [92, 95, 148, 94, 36.7],
  p9: [68, 96, 124, 80, 36.5],
  p10: [76, 97, 130, 84, 36.6],
}

export function getLatestVital(patientId: string): Vital {
  const [heartRate, spo2, systolic, diastolic, temperature] =
    latest[patientId] ?? [75, 98, 120, 80, 36.7]
  return {
    patientId,
    timestamp: new Date().toISOString(),
    heartRate,
    spo2,
    systolic,
    diastolic,
    temperature,
  }
}
export function addMockPatient(input: Omit<Patient, "id" | "status">): Patient {
  const p: Patient = { ...input, id: `p${patients.length + 1}`, status: "normal" }
  patients.push(p)
  return p
}