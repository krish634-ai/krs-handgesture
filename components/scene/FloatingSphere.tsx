'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import type { Mesh, MeshPhysicalMaterial } from 'three'
import { Color } from 'three'
import { useHandControlRef } from '@/context/HandControlContext'
import { mapHandToWorld } from '@/lib/handToWorld'

// Half-extents (world units) the sphere can travel from center.
const CONTROL_RANGE = { x: 1.8, y: 1.3 }

// Higher = snappier follow, lower = more inertia/lag. Frame-rate independent.
const FOLLOW_SPEED = 6
const GRABBED_FOLLOW_SPEED = 14 // locks tighter to the hand while pinched
const IDLE_RETURN_SPEED = 1.5

const BASE_COLOR = new Color('#111111')
const GRABBED_COLOR = new Color('#3a3a3a')
const FIST_COLOR = new Color('#f2f2f2')
const GRAB_SCALE_BUMP = 1.12 // relative bump on top of the two-hand size

// Glass <-> solid-metal material targets, swapped by the fist gesture.
const GLASS = { transmission: 0.85, metalness: 0.1, roughness: 0.15 }
const SOLID = { transmission: 0, metalness: 0.9, roughness: 0.25 }

// One-shot "pulse" burst triggered the moment a fist forms.
const PULSE_DURATION = 0.5
const PULSE_AMPLITUDE = 0.18

/**
 * The central interactive object. Follows the tracked hand's position
 * with smoothing (inertia) via exponential decay. While the hand pinches,
 * the sphere is "grabbed": it follows more tightly with a subtle scale +
 * tint change. A fist swaps its material from glass-like to solid metal
 * and fires a one-shot pulse animation. Falls back to a gentle idle bob
 * when no hand is detected.
 */
export function FloatingSphere() {
  const meshRef = useRef<Mesh>(null)
  const materialRef = useRef<MeshPhysicalMaterial>(null)
  const handControlRef = useHandControlRef()
  const scaleRef = useRef(1)
  const wasFistRef = useRef(false)
  const pulseElapsedRef = useRef(Infinity) // Infinity = not currently pulsing

  useFrame((state, delta) => {
    const mesh = meshRef.current
    if (!mesh) return

    const t = state.clock.getElapsedTime()
    const { target, isPinching, isFist, scale } = handControlRef.current

    if (target) {
      const world = mapHandToWorld(target.x, target.y, CONTROL_RANGE)
      const followFactor = 1 - Math.exp(-delta * (isPinching ? GRABBED_FOLLOW_SPEED : FOLLOW_SPEED))
      mesh.position.x += (world.x - mesh.position.x) * followFactor
      mesh.position.y += (world.y - mesh.position.y) * followFactor
    } else {
      const idleY = Math.sin(t * 1.1) * 0.15
      const returnFactor = 1 - Math.exp(-delta * IDLE_RETURN_SPEED)
      mesh.position.x += (0 - mesh.position.x) * returnFactor
      mesh.position.y += (idleY - mesh.position.y) * returnFactor
    }

    // Rising edge: fist just formed -> kick off a pulse.
    if (isFist && !wasFistRef.current) {
      pulseElapsedRef.current = 0
    }
    wasFistRef.current = isFist

    let pulse = 0
    if (pulseElapsedRef.current <= PULSE_DURATION) {
      pulse = Math.sin((pulseElapsedRef.current / PULSE_DURATION) * Math.PI) * PULSE_AMPLITUDE
      pulseElapsedRef.current += delta
    }

    // Combine two-hand size, grab bump, and pulse burst, smoothed either direction.
    const targetScale = scale * (isPinching ? GRAB_SCALE_BUMP : 1)
    const scaleFactor = 1 - Math.exp(-delta * 8)
    scaleRef.current += (targetScale - scaleRef.current) * scaleFactor
    mesh.scale.setScalar(scaleRef.current * (1 + pulse))

    if (materialRef.current) {
      const mat = materialRef.current
      const targetColor = isFist ? FIST_COLOR : isPinching ? GRABBED_COLOR : BASE_COLOR
      mat.color.lerp(targetColor, scaleFactor)

      const materialTarget = isFist ? SOLID : GLASS
      mat.transmission = MathUtils.lerp(mat.transmission, materialTarget.transmission, scaleFactor)
      mat.metalness = MathUtils.lerp(mat.metalness, materialTarget.metalness, scaleFactor)
      mat.roughness = MathUtils.lerp(mat.roughness, materialTarget.roughness, scaleFactor)
    }

    mesh.rotation.y = t * 0.15
    mesh.rotation.x = t * 0.08
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshPhysicalMaterial
        ref={materialRef}
        color="#111111"
        roughness={0.15}
        metalness={0.1}
        transmission={0.85}
        thickness={1.2}
        ior={1.3}
        clearcoat={0.4}
        clearcoatRoughness={0.2}
        attenuationColor="#E5E5E5"
        attenuationDistance={1.5}
      />
    </mesh>
  )
}
