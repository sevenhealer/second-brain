import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import apiClient from "@/lib/axios"
import type {
  SummaryResponse,
  TagsResponse,
  SemanticSearchResponse,
  AskAIResponse,
  SuggestionsResponse,
  BatchEmbeddingsResponse,
} from "@/lib/types"

export const useGenerateSummary = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (contentId: string) => {
      const { data } = await apiClient.post<SummaryResponse>("/api/v1/ai/summary", {
        contentId,
      })
      return data.data.summary
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contents"] })
    },
  })
}

export const useExtractTags = () => {
  return useMutation({
    mutationFn: async (contentId: string) => {
      const { data } = await apiClient.post<TagsResponse>("/api/v1/ai/extract-tags", {
        contentId,
      })
      return data.data.suggestedTags
    },
  })
}

export const useSemanticSearch = () => {
  return useMutation({
    mutationFn: async (query: string) => {
      const { data } = await apiClient.post<SemanticSearchResponse>("/api/v1/ai/search", {
        query,
      })
      return data.data.results
    },
  })
}

export const useAskAI = () => {
  return useMutation({
    mutationFn: async (question: string) => {
      const { data } = await apiClient.post<AskAIResponse>("/api/v1/ai/ask", {
        question,
      })
      return data.data.answer
    },
  })
}

export const useContentSuggestions = (url: string, title: string) => {
  return useQuery({
    queryKey: ["suggestions", url, title],
    queryFn: async () => {
      const { data } = await apiClient.get<SuggestionsResponse>(
        `/api/v1/ai/suggestions?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      )
      return data.data
    },
    enabled: !!url && !!title && url.length > 10 && title.length > 3,
    staleTime: 60000,
  })
}

export const useBatchEmbeddings = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<BatchEmbeddingsResponse>("/api/v1/ai/embeddings/batch")
      return data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contents"] })
    },
  })
}
