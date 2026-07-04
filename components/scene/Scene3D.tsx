'use client'

import { Canvas } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import { FloatingSphere } from './FloatingSphere'

/**
 * Isolated Three.js/R3F canvas. Kept separate from the camera feed so
 * hand-tracking logic (added in later steps) can update the sphere via
 * refs/state without this file needing to know about MediaPipe at all.
 */
export function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 40 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <directionalLight position={[-3, -2, -4]} intensity={0.3} />
      <Environment preset="studio" />
      <FloatingSphere />
    </Canvas>
  )
}
