'use client'

import { motion } from 'framer-motion'
import { CameraFeed } from '@/components/CameraFeed'
import { HandLandmarksOverlay } from '@/components/HandLandmarksOverlay'
import { Scene3D } from '@/components/scene/Scene3D'
import { useCameraStream } from '@/hooks/useCameraStream'
import { HandControlProvider } from '@/context/HandControlContext'

export function CameraViewport() {
  const { videoRef, status, error } = useCameraStream()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay: 0.3 }}
      className="flex-1 flex items-center justify-center"
    >
      <div className="relative w-full max-w-3xl aspect-square rounded-lg border border-accent bg-white/40 backdrop-blur-sm shadow-lg overflow-hidden">
        <HandControlProvider>
          <CameraFeed videoRef={videoRef} status={status} error={error} />

          <HandLandmarksOverlay videoRef={videoRef} active={status === 'ready'} />

          {/* 3D sphere overlay */}
          <div className="absolute inset-0">
            <Scene3D />
          </div>
        </HandControlProvider>
      </div>
    </motion.div>
  )
}
