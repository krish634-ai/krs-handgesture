'use client'

import type { CameraStatus } from '@/hooks/useCameraStream'

interface CameraFeedProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  status: CameraStatus
  error: string | null
}

/**
 * Renders the raw camera feed. Presentational only — CameraViewport owns
 * the actual stream (via useCameraStream) so the same videoRef can also be
 * handed to the hand-tracking overlay.
 */
export function CameraFeed({ videoRef, status, error }: CameraFeedProps) {
  return (
    <>
      <video
        ref={videoRef}
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          transform: 'scaleX(-1)', // mirror, so hand movement feels natural
          opacity: status === 'ready' ? 1 : 0,
          transition: 'opacity 0.6s ease',
        }}
      />

      {status !== 'ready' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center">
              <div className="text-3xl">📷</div>
            </div>
            <p className="text-secondary text-sm font-light">
              {status === 'loading' && 'Requesting camera access…'}
              {status === 'idle' && 'Camera Feed Ready'}
              {status === 'error' && (error ?? 'Camera unavailable')}
            </p>
          </div>
        </div>
      )}
    </>
  )
}
