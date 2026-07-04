'use client'

import { motion } from 'framer-motion'
import { useHandTracking } from '@/context/HandTrackingContext'

export function GestureStatus() {
  const { tracking, gesture, objectState } = useHandTracking()

  const statusItems = [
    { label: 'Tracking', value: tracking },
    { label: 'Gesture', value: gesture },
    { label: 'Object State', value: objectState },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      className="fixed bottom-8 right-8 pointer-events-none"
    >
      <div className="space-y-3 text-right">
        <p className="text-xs font-light text-secondary uppercase tracking-widest">Status</p>
        <div className="space-y-2">
          {statusItems.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
              className="flex flex-col items-end"
            >
              <p className="text-xs font-light text-primary">{item.label}</p>
              <p className="text-xs font-light text-secondary">{item.value}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
