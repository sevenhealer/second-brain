"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import apiClient from "@/lib/axios"
import type { SearchResponse, SearchFilters } from "@/lib/types"

export const useAdvancedSearch = (initialFilters?: Partial<SearchFilters>) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: initialFilters?.query || "",
    type: initialFilters?.type,
    tags: initialFilters?.tags || [],
    priority: initialFilters?.priority || [],
    status: initialFilters?.status || [],
    platform: initialFilters?.platform || [],
    dateFrom: initialFilters?.dateFrom,
    dateTo: initialFilters?.dateTo,
    sortBy: initialFilters?.sortBy || "relevance",
    order: initialFilters?.order || "desc",
  })

  const [page, setPage] = useState(1)

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["search", filters, page],
    queryFn: async () => {
      const params = new URLSearchParams()

      if (filters.query) params.append("q", filters.query)
      if (filters.type) params.append("type", filters.type)
      if (filters.tags.length) params.append("tags", filters.tags.join(","))
      if (filters.priority.length) params.append("priority", filters.priority.join(","))
      if (filters.status.length) params.append("status", filters.status.join(","))
      if (filters.platform.length) params.append("platform", filters.platform.join(","))
      if (filters.dateFrom) params.append("dateFrom", filters.dateFrom.toISOString().split("T")[0])
      if (filters.dateTo) params.append("dateTo", filters.dateTo.toISOString().split("T")[0])
      params.append("sortBy", filters.sortBy)
      params.append("order", filters.order)
      params.append("page", page.toString())
      params.append("limit", "20")

      const { data } = await apiClient.get<SearchResponse>(`/api/v1/content/search?${params.toString()}`)
      return data.data
    },
    keepPreviousData: true,
  })

  const updateFilters = (newFilters: Partial<SearchFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
    setPage(1)
  }

  const clearFilters = () => {
    setFilters({
      query: "",
      type: undefined,
      tags: [],
      priority: [],
      status: [],
      platform: [],
      dateFrom: undefined,
      dateTo: undefined,
      sortBy: "relevance",
      order: "desc",
    })
    setPage(1)
  }

  const activeFilterCount =
    (filters.type ? 1 : 0) +
    filters.tags.length +
    filters.priority.length +
    filters.status.length +
    filters.platform.length +
    (filters.dateFrom || filters.dateTo ? 1 : 0)

  return {
    data,
    isLoading,
    isFetching,
    error,
    filters,
    updateFilters,
    clearFilters,
    page,
    setPage,
    activeFilterCount,
  }
}

export const useSearchSuggestions = (query: string) => {
  return useQuery({
    queryKey: ["searchSuggestions", query],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/v1/content/search/suggestions?q=${encodeURIComponent(query)}`)
      return data.data.suggestions
    },
    enabled: query.length >= 2,
    staleTime: 60000,
  })
}

export const usePopularTags = () => {
  return useQuery({
    queryKey: ["popularTags"],
    queryFn: async () => {
      const { data } = await apiClient.get("/api/v1/content/tags/popular?limit=20")
      return data.data.tags
    },
    staleTime: 300000,
  })
}
