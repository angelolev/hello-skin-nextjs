'use client'

import { motion } from 'framer-motion'
import { ReactNode, useState, useEffect } from 'react'

interface AnimatedRouteProps {
  children: ReactNode
}

const pageVariants = {
  initial: {
    opacity: 0,
    x: 100,
  },
  animate: {
    opacity: 1,
    x: 0,
  },
  exit: {
    opacity: 0,
    x: -100,
  },
}

const AnimatedRoute = ({ children }: AnimatedRouteProps) => {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // Small delay to let content start rendering
    const timer = setTimeout(() => {
      setIsReady(true)
    }, 50)
    return () => clearTimeout(timer)
  }, [])

  return (
    <motion.div
      initial="initial"
      animate={isReady ? 'animate' : 'initial'}
      exit="exit"
      variants={pageVariants}
      transition={{
        type: 'tween',
        ease: 'anticipate',
        duration: 0.25,
      }}
      style={{
        width: '100%',
        minHeight: '200px', // Prevent layout shift
      }}
    >
      {children}
    </motion.div>
  )
}

export default AnimatedRoute
