'use client'

// Memory Badge Component - Shows memory status

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Brain } from 'lucide-react'
import { motion } from 'framer-motion'

interface MemoryBadgeProps {
  enabled: boolean
}

export function MemoryBadge({ enabled }: MemoryBadgeProps) {
  if (!enabled) return null

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <Badge
        variant="outline"
        className="bg-green-500/10 border-green-500/30 text-green-400 gap-1.5"
      >
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: 'loop',
          }}
        >
          <Brain className="w-3 h-3" />
        </motion.div>
        Memory Active
      </Badge>
    </motion.div>
  )
}
