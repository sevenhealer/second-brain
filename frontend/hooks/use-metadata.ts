import { useQuery } from "@tanstack/react-query"
import apiClient from "@/lib/axios"
import type { MetadataResponse } from "@/lib/types"

export const useURLMetadata = (url: string) => {
  return useQuery({
    queryKey: ["metadata", url],
    queryFn: async () => {
      const { data } = await apiClient.get<MetadataResponse>(`/api/v1/content/metadata?url=${encodeURIComponent(url)}`)
      return data.data
    },
    enabled: !!url && url.length > 10,
    staleTime: 60000 * 5, // Cache for 5 minutes
  })
}
