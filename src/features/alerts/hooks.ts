import { useMemo } from "react"
import { usePatients } from "@/features/patients/hooks"
import { useAlertSettings } from "./store"
import { generateAlerts } from "./generate"

export function useAlerts() {
  const { data, isLoading } = usePatients()
  const { thresholds, acknowledged } = useAlertSettings()

  const alerts = useMemo(
    () => generateAlerts(data ?? [], thresholds, acknowledged),
    [data, thresholds, acknowledged]
  )
  const unreadCount = alerts.filter((a) => !a.acknowledged).length

  return { alerts, unreadCount, isLoading }
}