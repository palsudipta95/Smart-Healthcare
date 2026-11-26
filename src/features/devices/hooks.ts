import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchDevices, pairDevice, setDeviceConnection } from "./api"

export const useDevices = () =>
  useQuery({ queryKey: ["devices"], queryFn: fetchDevices })

export function usePairDevice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ deviceId, patientId }: { deviceId: string; patientId: string }) =>
      pairDevice(deviceId, patientId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["devices"] }),
  })
}

export function useToggleDevice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ deviceId, connected }: { deviceId: string; connected: boolean }) =>
      setDeviceConnection(deviceId, connected),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["devices"] }),
  })
}