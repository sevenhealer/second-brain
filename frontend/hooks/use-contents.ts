import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import apiClient from "@/lib/axios"
import type { ContentResponse, ContentsResponse, DeleteContentResponse, TagsResponse } from "@/lib/types"

export const useContents = (filters?: {
  type?: string
  tag?: string
  priority?: string
  status?: string
  platform?: string
  search?: string
}) => {
  return useQuery({
    queryKey: ["contents", filters],
    queryFn: async () => {
      const { data } = await apiClient.get<ContentsResponse>("/api/v1/content", { params: filters })
      return data.data.contents
    },
  })
}

export const useTags = () => {
  return useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const { data } = await apiClient.get<TagsResponse>("/api/v1/content/tags/all")
      return data.data || []
    },
  })
}

export const useCreateContent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (content: any) => {
      const { data } = await apiClient.post<ContentResponse>("/api/v1/content", content)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contents"] })
      queryClient.invalidateQueries({ queryKey: ["tags"] })
    },
  })
}

export const useDeleteContent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (contentId: string) => {
      const { data } = await apiClient.delete<DeleteContentResponse>(`/api/v1/content/${contentId}`)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contents"] })
      queryClient.invalidateQueries({ queryKey: ["tags"] })
    },
  })
}

export const useUpdateContent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: { contentId: string; updates: any }) => {
      const { data } = await apiClient.put<ContentResponse>("/api/v1/content", {
        _id: payload.contentId,
        ...payload.updates,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contents"] })
      queryClient.invalidateQueries({ queryKey: ["tags"] })
    },
  })
}

export const useAllTags = () => {
  return useQuery({
    queryKey: ["allTags"],
    queryFn: async () => {
      const { data } = await apiClient.get<TagsResponse>("/api/v1/content/tags/all")
      return data.data || []
    },
  })
}

export const useContentsByTag = (tag: string) => {
  return useQuery({
    queryKey: ["contentsByTag", tag],
    queryFn: async () => {
      const { data } = await apiClient.get<ContentsResponse>(`/api/v1/content/tags/${tag}`)
      return data.data.contents
    },
    enabled: !!tag,
  })
}
