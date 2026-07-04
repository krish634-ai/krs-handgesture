import type { NormalizedLandmark } from '@mediapipe/tasks-vision'

// Pinch distance (thumb tip <-> index tip), normalized by palm size so
// detection stays consistent whether the hand is close to or far from
// the camera. Lower = fingers closer together.
const PINCH_THRESHOLD = 0.55

export function distance3D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  const dz = (a.z ?? 0) - (b.z ?? 0)
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

/**
 * Ratio of thumb-tip-to-index-tip distance over palm size (wrist to
 * middle-knuckle distance). Scale-invariant, so it doesn't matter how
 * far the hand is from the camera.
 */
export function getPinchRatio(landmarks: NormalizedLandmark[]): number {
  const thumbTip = landmarks[4]
  const indexTip = landmarks[8]
  const wrist = landmarks[0]
  const middleMcp = landmarks[9]

  const palmSize = distance3D(wrist, middleMcp) || 1
  return distance3D(thumbTip, indexTip) / palmSize
}

export function isPinching(landmarks: NormalizedLandmark[]): boolean {
  return getPinchRatio(landmarks) < PINCH_THRESHOLD
}

// --- Two-hand resize ---

const HAND_DISTANCE_MIN = 0.15 // hands close together -> smallest sphere
const HAND_DISTANCE_MAX = 0.85 // hands spread wide -> largest sphere
const SPHERE_SCALE_MIN = 0.5
const SPHERE_SCALE_MAX = 2.2

export interface Point2D {
  x: number
  y: number
}

/** Stable hand-center point (wrist + middle-knuckle midpoint). */
export function palmCenter(landmarks: NormalizedLandmark[]): Point2D {
  const wrist = landmarks[0]
  const middleMcp = landmarks[9]
  return { x: (wrist.x + middleMcp.x) / 2, y: (wrist.y + middleMcp.y) / 2 }
}

export function distance2D(a: Point2D, b: Point2D): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}

/** Maps normalized inter-hand distance to a sphere scale multiplier, clamped. */
export function twoHandDistanceToScale(distance: number): number {
  const clamped = Math.min(Math.max(distance, HAND_DISTANCE_MIN), HAND_DISTANCE_MAX)
  const t = (clamped - HAND_DISTANCE_MIN) / (HAND_DISTANCE_MAX - HAND_DISTANCE_MIN)
  return SPHERE_SCALE_MIN + t * (SPHERE_SCALE_MAX - SPHERE_SCALE_MIN)
}

// --- Fist detection ---

// Average fingertip-to-wrist distance, normalized by palm size. Curled
// fingers (fist) pull the tips much closer to the wrist than an open hand.
const FIST_THRESHOLD = 1.3
const FINGERTIPS = [4, 8, 12, 16, 20] // thumb, index, middle, ring, pinky tips

export function isFist(landmarks: NormalizedLandmark[]): boolean {
  const wrist = landmarks[0]
  const middleMcp = landmarks[9]
  const palmSize = distance3D(wrist, middleMcp) || 1

  const avgTipDistance =
    FINGERTIPS.reduce((sum, i) => sum + distance3D(landmarks[i], wrist), 0) / FINGERTIPS.length

  return avgTipDistance / palmSize < FIST_THRESHOLD
}
