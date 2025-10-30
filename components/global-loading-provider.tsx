"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { VelinLoader } from "./velin-loader"

type LoadingContextType = {
  setLoading: (loading: boolean) => void
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined)

export function useGlobalLoading() {
  const context = useContext(LoadingContext)
  if (!context) {
    throw new Error("useGlobalLoading must be used within GlobalLoadingProvider")
  }
  return context
}

export function GlobalLoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const loadingState = sessionStorage.getItem("velin-loading")
    if (loadingState === "true") {
      setIsLoading(true)
    }

    // Hide the instant loader once React has hydrated
    const instantLoader = document.getElementById("velin-instant-loader")
    if (instantLoader) {
      instantLoader.style.display = "none"
    }
  }, [])

  const setLoading = (loading: boolean) => {
    setIsLoading(loading)
    if (loading) {
      sessionStorage.setItem("velin-loading", "true")
      // Show instant loader immediately
      const instantLoader = document.getElementById("velin-instant-loader")
      if (instantLoader) {
        instantLoader.style.display = "flex"
      }
    } else {
      sessionStorage.removeItem("velin-loading")
      // Hide instant loader
      const instantLoader = document.getElementById("velin-instant-loader")
      if (instantLoader) {
        instantLoader.style.display = "none"
      }
    }
  }

  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setLoading(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [isLoading])

  return (
    <LoadingContext.Provider value={{ setLoading }}>
      <VelinLoader show={isLoading} />
      {children}
    </LoadingContext.Provider>
  )
}
