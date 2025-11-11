"use client"

import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import apiClient from "@/lib/axios"
import type { AuthResponse, ShareResponse } from "@/lib/types"

export const useSignup = () => {
  const router = useRouter()

  return useMutation({
    mutationFn: async (credentials: { username: string; email: string; password: string }) => {
      const { data } = await apiClient.post<AuthResponse>("/api/v1/signup", credentials)
      return data
    },
    onSuccess: () => {
      router.push("/auth/sign-in")
    },
  })
}

export const useSignin = () => {
  const router = useRouter()

  return useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      const { data } = await apiClient.post<AuthResponse>("/api/v1/signin", credentials)
      return data
    },
    onSuccess: (data) => {
      localStorage.setItem("auth-token", data.data.token)
      localStorage.setItem("user-data", JSON.stringify(data.data.user))
      router.push("/dashboard")
    },
  })
}

export const useLogout = () => {
  const router = useRouter()

  return () => {
    localStorage.removeItem("auth-token")
    localStorage.removeItem("user-data")
    router.push("/auth/sign-in")
  }
}

export const useShareBrain = () => {
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<ShareResponse>("/api/v1/share", { share: true })
      return data
    },
  })
}
