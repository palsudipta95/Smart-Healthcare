import { useQuery } from "@tanstack/react-query"
import { fetchPatients, fetchPatient } from "./api"

export const usePatients = () =>
  useQuery({ queryKey: ["patients"], queryFn: fetchPatients })

export const usePatient = (id: string) =>
  useQuery({ queryKey: ["patients", id], queryFn: () => fetchPatient(id) })