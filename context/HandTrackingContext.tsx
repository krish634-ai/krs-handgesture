'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type TrackingStatus = 'Idle' | 'Loading' | 'Ready' | 'Detecting' | 'Error'

interface HandTrackingState {
  tracking: TrackingStatus
  handsDetected: number
  gesture: string
  objectState: 'Idle' | 'Hovering' | 'Grabbed'
}

interface HandTrackingContextValue extends HandTrackingState {
  setState: (partial: Partial<HandTrackingState>) => void
}

const defaultState: HandTrackingState = {
  tracking: 'Idle',
  handsDetected: 0,
  gesture: 'None',
  objectState: 'Idle',
}

const HandTrackingContext = createContext<HandTrackingContextValue | null>(null)

export function HandTrackingProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<HandTrackingState>(defaultState)

  const value = useMemo<HandTrackingContextValue>(
    () => ({
      ...state,
      setState: (partial) => setStateRaw((prev) => ({ ...prev, ...partial })),
    }),
    [state],
  )

  return <HandTrackingContext.Provider value={value}>{children}</HandTrackingContext.Provider>
}

export function useHandTracking() {
  const ctx = useContext(HandTrackingContext)
  if (!ctx) {
    throw new Error('useHandTracking must be used within a HandTrackingProvider')
  }
  return ctx
}
