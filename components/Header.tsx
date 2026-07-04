'use client'

import { motion } from 'framer-motion'

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 p-8 flex justify-between items-start pointer-events-none z-10">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="pointer-events-auto"
      >
        <h1 className="text-sm font-light tracking-widest text-primary">Hand Portal</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="pointer-events-auto text-right"
      >
        <p className="text-xs font-light text-secondary tracking-wide">Camera • Ready</p>
      </motion.div>
    </header>
  )
}
