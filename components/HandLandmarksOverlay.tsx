'use client'

import { useEffect, useRef } from 'react'
import { useHandLandmarker } from '@/hooks/useHandLandmarker'
import { useHandTracking } from '@/context/HandTrackingContext'
import { useHandControlRef } from '@/context/HandControlContext'
import { mapCoverCoordinate } from '@/lib/videoCoords'
import { isPinching, isFist, palmCenter, distance2D, twoHandDistanceToScale } from '@/lib/gestures'

// Index pairs for MediaPipe's 21-point hand skeleton.
const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], // thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // index
  [0, 9], [9, 10], [10, 11], [11, 12], // middle
  [0, 13], [13, 14], [14, 15], [15, 16], // ring
  [0, 17], [17, 18], [18, 19], [19, 20], // pinky
  [5, 9], [9, 13], [13, 17], // palm
]

const STATUS_THROTTLE_MS = 150

interface HandLandmarksOverlayProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  active: boolean
}

/**
 * Runs MediaPipe HandLandmarker against the live video feed and draws the
 * detected skeleton on a canvas. Also pushes throttled status updates into
 * HandTrackingContext so GestureStatus can reflect real detection state.
 *
 * This step only visualizes tracking — no sphere interaction yet.
 */
export function HandLandmarksOverlay({ videoRef, active }: HandLandmarksOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { landmarkerRef, isLoading, error } = useHandLandmarker()
  const { setState } = useHandTracking()
  const handControlRef = useHandControlRef()
  const rafRef = useRef<number | null>(null)
  const lastStatusUpdateRef = useRef(0)

  useEffect(() => {
    if (error) setState({ tracking: 'Error' })
    else if (isLoading) setState({ tracking: 'Loading' })
  }, [isLoading, error, setState])

  useEffect(() => {
    if (!active || isLoading || error) return

    let lastVideoTime = -1

    const loop = () => {
      const video = videoRef.current
      const landmarker = landmarkerRef.current
      const canvas = canvasRef.current

      if (video && landmarker && canvas && video.readyState >= 2 && video.videoWidth) {
        const dpr = window.devicePixelRatio || 1
        const cw = canvas.clientWidth
        const ch = canvas.clientHeight

        if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
          canvas.width = cw * dpr
          canvas.height = ch * dpr
        }

        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime
          const result = landmarker.detectForVideo(video, performance.now())
          const hands = result.landmarks ?? []
          let primaryPinching = false
          let primaryFist = false

          const ctx = canvas.getContext('2d')
          if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, cw, ch)
            // Mirror to match the mirrored video feed underneath.
            ctx.save()
            ctx.translate(cw, 0)
            ctx.scale(-1, 1)

            for (const landmarks of hands) {
              const points = landmarks.map((p) =>
                mapCoverCoordinate(
                  p.x,
                  p.y,
                  { width: video.videoWidth, height: video.videoHeight },
                  { width: cw, height: ch },
                ),
              )

              const pinching = isPinching(landmarks)
              const fisted = isFist(landmarks)
              if (landmarks === hands[0]) {
                primaryPinching = pinching
                primaryFist = fisted
              }

              ctx.strokeStyle = pinching || fisted ? 'rgba(17, 17, 17, 0.75)' : 'rgba(17, 17, 17, 0.45)'
              ctx.lineWidth = 2
              for (const [a, b] of HAND_CONNECTIONS) {
                ctx.beginPath()
                ctx.moveTo(points[a].x, points[a].y)
                ctx.lineTo(points[b].x, points[b].y)
                ctx.stroke()
              }

              ctx.fillStyle = pinching || fisted ? 'rgba(17, 17, 17, 0.9)' : 'rgba(17, 17, 17, 0.75)'
              for (const point of points) {
                ctx.beginPath()
                ctx.arc(point.x, point.y, 3, 0, Math.PI * 2)
                ctx.fill()
              }
            }
            ctx.restore()
          }

          if (hands.length > 0) {
            const primary = hands[0]
            const wrist = primary[0]
            const middleMcp = primary[9]
            handControlRef.current.target = {
              x: (wrist.x + middleMcp.x) / 2,
              y: (wrist.y + middleMcp.y) / 2,
            }
            handControlRef.current.isPinching = primaryPinching
            handControlRef.current.isFist = primaryFist
          } else {
            handControlRef.current.target = null
            handControlRef.current.isPinching = false
            handControlRef.current.isFist = false
          }

          // Two-hand resize: only updates while both hands are visible,
          // otherwise the sphere holds its last size (like releasing a pinch-zoom).
          if (hands.length >= 2) {
            const centerA = palmCenter(hands[0])
            const centerB = palmCenter(hands[1])
            handControlRef.current.scale = twoHandDistanceToScale(distance2D(centerA, centerB))
          }

          const now = performance.now()
          if (now - lastStatusUpdateRef.current > STATUS_THROTTLE_MS) {
            lastStatusUpdateRef.current = now
            setState({
              tracking: 'Detecting',
              handsDetected: hands.length,
              gesture:
                hands.length === 0 ? 'None' : primaryPinching ? 'Pinch' : primaryFist ? 'Fist' : 'Open',
              objectState: hands.length === 0 ? 'Idle' : primaryPinching ? 'Grabbed' : 'Hovering',
            })
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [active, isLoading, error, videoRef, landmarkerRef, setState])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}
