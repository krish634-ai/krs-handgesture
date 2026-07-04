'use client'

import { createContext, useContext, useRef, type ReactNode, type MutableRefObject } from 'react'

export interface HandControlState {
  /** Normalized (0-1) position in the raw video frame, or null if no hand is tracked. */
  target: { x: number; y: number } | null
  /** True while the primary hand is pinching (thumb + index close together). */
  isPinching: boolean
  /** True while the primary hand is a closed fist. */
  isFist: boolean
  /** Multiplier derived from two-hand distance; 1 = neutral/no second hand. */
  scale: number
}

type HandControlRef = MutableRefObject<HandControlState>

const HandControlContext = createContext<HandControlRef | null>(null)

/**
 * Hand position needs to update every animation frame, which is far too
 * fast for React state. This context instead shares a mutable ref: the
 * tracking overlay writes to it imperatively, and the R3F scene reads it
 * inside useFrame. No re-renders involved on either side.
 */
export function HandControlProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HandControlState>({ target: null, isPinching: false, isFist: false, scale: 1 })
  return <HandControlContext.Provider value={ref}>{children}</HandControlContext.Provider>
}

export function useHandControlRef() {
  const ctx = useContext(HandControlContext)
  if (!ctx) {
    throw new Error('useHandControlRef must be used within a HandControlProvider')
  }
  return ctx
}
