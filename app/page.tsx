'use client'

import { Header } from '@/components/Header'
import { CameraViewport } from '@/components/CameraViewport'
import { Instructions } from '@/components/Instructions'
import { GestureStatus } from '@/components/GestureStatus'
import { HandTrackingProvider } from '@/context/HandTrackingContext'

export default function Page() {
  return (
    <HandTrackingProvider>
      <main className="min-h-screen w-full bg-background flex flex-col overflow-hidden">
        <Header />
        <CameraViewport />
        <Instructions />
        <GestureStatus />
      </main>
    </HandTrackingProvider>
  )
}
