import { useQuery } from "@tanstack/react-query"
import { fetchAnalytics, type Range } from "./api"

export const useAnalytics = (patientId: string, range: Range) =>
  useQuery({
    queryKey: ["analytics", patientId, range],
    queryFn: () => fetchAnalytics(patientId, range),
    enabled: !!patientId,
  })