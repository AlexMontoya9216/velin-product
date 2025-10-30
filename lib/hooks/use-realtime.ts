// Real-time updates hook using Supabase Realtime

"use client"

import { useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE'

export interface RealtimeSubscription {
  table: string
  event?: RealtimeEvent | '*'
  schema?: string
  filter?: string
  callback: (payload: RealtimePostgresChangesPayload<any>) => void
}

export interface UseRealtimeOptions {
  subscriptions: RealtimeSubscription[]
  enabled?: boolean
  channelName?: string
}

export function useRealtime({ subscriptions, enabled = true, channelName = 'workspace-updates' }: UseRealtimeOptions) {
  const supabase = createClient()
  const channelRef = useRef<RealtimeChannel | null>(null)
  const subscriptionsRef = useRef(subscriptions)

  // Update subscriptions ref when they change
  useEffect(() => {
    subscriptionsRef.current = subscriptions
  }, [subscriptions])

  const setupSubscriptions = useCallback(() => {
    if (!enabled || subscriptionsRef.current.length === 0) return

    // Create channel
    const channel = supabase.channel(channelName)

    // Add subscriptions
    subscriptionsRef.current.forEach(({ table, event = '*', schema = 'public', filter, callback }) => {
      const config: any = {
        event,
        schema,
        table,
      }

      if (filter) {
        config.filter = filter
      }

      channel.on('postgres_changes', config, callback)
    })

    // Subscribe to channel
    channel.subscribe((status) => {
      console.log(`Realtime subscription status: ${status}`)
    })

    channelRef.current = channel
  }, [supabase, channelName, enabled])

  const cleanup = useCallback(() => {
    if (channelRef.current) {
      channelRef.current.unsubscribe()
      channelRef.current = null
    }
  }, [])

  // Setup subscriptions when enabled
  useEffect(() => {
    if (enabled) {
      setupSubscriptions()
    } else {
      cleanup()
    }

    return cleanup
  }, [enabled, setupSubscriptions, cleanup])

  // Cleanup on unmount
  useEffect(() => {
    return cleanup
  }, [cleanup])

  return {
    isConnected: channelRef.current?.state === 'joined',
    reconnect: setupSubscriptions,
    disconnect: cleanup,
  }
}

// Specific hooks for different data types
export function useInitiativesRealtime(
  onInitiativeChange: (payload: RealtimePostgresChangesPayload<any>) => void,
  enabled = true
) {
  return useRealtime({
    subscriptions: [
      {
        table: 'initiatives',
        callback: onInitiativeChange,
      },
    ],
    enabled,
    channelName: 'initiatives-updates',
  })
}

export function useProjectsRealtime(
  onProjectChange: (payload: RealtimePostgresChangesPayload<any>) => void,
  enabled = true
) {
  return useRealtime({
    subscriptions: [
      {
        table: 'projects',
        callback: onProjectChange,
      },
    ],
    enabled,
    channelName: 'projects-updates',
  })
}

export function useVariablesRealtime(
  onVariableChange: (payload: RealtimePostgresChangesPayload<any>) => void,
  enabled = true
) {
  return useRealtime({
    subscriptions: [
      {
        table: 'variables',
        callback: onVariableChange,
      },
    ],
    enabled,
    channelName: 'variables-updates',
  })
}

export function useMetricsRealtime(
  onMetricChange: (payload: RealtimePostgresChangesPayload<any>) => void,
  enabled = true
) {
  return useRealtime({
    subscriptions: [
      {
        table: 'metrics',
        callback: onMetricChange,
      },
      {
        table: 'metric_snapshots',
        callback: onMetricChange,
      },
    ],
    enabled,
    channelName: 'metrics-updates',
  })
}

// Combined workspace realtime hook
export function useWorkspaceRealtime(callbacks: {
  onInitiativeChange?: (payload: RealtimePostgresChangesPayload<any>) => void
  onProjectChange?: (payload: RealtimePostgresChangesPayload<any>) => void
  onVariableChange?: (payload: RealtimePostgresChangesPayload<any>) => void
  onMetricChange?: (payload: RealtimePostgresChangesPayload<any>) => void
}, enabled = true) {
  const subscriptions: RealtimeSubscription[] = []

  if (callbacks.onInitiativeChange) {
    subscriptions.push({
      table: 'initiatives',
      callback: callbacks.onInitiativeChange,
    })
  }

  if (callbacks.onProjectChange) {
    subscriptions.push({
      table: 'projects',
      callback: callbacks.onProjectChange,
    })
  }

  if (callbacks.onVariableChange) {
    subscriptions.push({
      table: 'variables',
      callback: callbacks.onVariableChange,
    })
  }

  if (callbacks.onMetricChange) {
    subscriptions.push(
      {
        table: 'metrics',
        callback: callbacks.onMetricChange,
      },
      {
        table: 'metric_snapshots',
        callback: callbacks.onMetricChange,
      }
    )
  }

  return useRealtime({
    subscriptions,
    enabled,
    channelName: 'workspace-realtime',
  })
}

// Real-time status indicator component
export function RealtimeStatus({ isConnected }: { isConnected: boolean }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <div
        className={`w-2 h-2 rounded-full ${
          isConnected ? 'bg-green-500' : 'bg-red-500'
        }`}
      />
      <span className="text-[#8B8B8B]">
        {isConnected ? 'Live' : 'Disconnected'}
      </span>
    </div>
  )
}