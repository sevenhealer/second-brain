import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import apiClient from "@/lib/axios"
import type { ShareResponse, SharedBrainResponse } from "@/lib/types"

export const useShareBrain = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (share: boolean) => {
      const { data } = await apiClient.post<ShareResponse>("/api/v1/brain/share", { share })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shareLink"] })
    },
  })
}

export const useSharedBrain = (shareLink: string | null) => {
  return useQuery({
    queryKey: ["shared-brain", shareLink],
    queryFn: async () => {
      const { data } = await apiClient.get<SharedBrainResponse>(`/api/v1/brain/${shareLink}`)
      return data.data
    },
    enabled: !!shareLink,
  })
}
