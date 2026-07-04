'use client'

import { motion } from 'framer-motion'

export function Instructions() {
  const instructions = [
    'Move your hand',
    'Pinch to grab',
    'Release to drop',
    'Use two hands to scale',
    'Make a fist to transform',
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      className="fixed bottom-8 left-8 pointer-events-none"
    >
      <div className="space-y-2">
        <p className="text-xs font-light text-secondary uppercase tracking-widest">Instructions</p>
        <ul className="space-y-1.5">
          {instructions.map((instruction, index) => (
            <li key={index} className="text-xs font-light text-primary flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-secondary"></span>
              {instruction}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  )
}
