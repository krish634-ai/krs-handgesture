'use client'

import { useEffect, useRef, useState } from 'react'
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'

// Pinned to the installed package version so the wasm build always matches.
const WASM_BASE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

interface UseHandLandmarkerResult {
  landmarkerRef: React.RefObject<HandLandmarker | null>
  isLoading: boolean
  error: string | null
}

/**
 * Loads the MediaPipe HandLandmarker once and exposes it via a ref (not
 * state) since it's used inside a requestAnimationFrame loop, not React
 * render output.
 */
export function useHandLandmarker(): UseHandLandmarkerResult {
  const landmarkerRef = useRef<HandLandmarker | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_BASE_URL)
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
        })

        if (cancelled) {
          landmarker.close()
          return
        }

        landmarkerRef.current = landmarker
        setIsLoading(false)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load hand tracking model.')
        setIsLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
      landmarkerRef.current?.close()
      landmarkerRef.current = null
    }
  }, [])

  return { landmarkerRef, isLoading, error }
}
