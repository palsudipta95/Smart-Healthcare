import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchPatients, fetchPatient, createPatient } from "./api"

export const usePatients = () =>
  useQuery({ queryKey: ["patients"], queryFn: fetchPatients })

export const usePatient = (id: string) =>
  useQuery({ queryKey: ["patients", id], queryFn: () => fetchPatient(id) })

export function useAddPatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createPatient,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["patients"] }),
  })
}