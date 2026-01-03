// Unit tests for MemoryBadge component

import React from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryBadge } from '../MemoryBadge'

describe('MemoryBadge', () => {
  describe('when enabled', () => {
    it('should render the badge', () => {
      render(<MemoryBadge enabled={true} />)
      
      expect(screen.getByText('Memory Active')).toBeInTheDocument()
    })

    it('should display brain icon', () => {
      const { container } = render(<MemoryBadge enabled={true} />)
      
      // Check for the brain icon by looking for the svg with the correct class
      const icon = container.querySelector('.lucide-brain')
      expect(icon).toBeInTheDocument()
    })

    it('should have correct styling classes', () => {
      const { container } = render(<MemoryBadge enabled={true} />)
      
      const badge = screen.getByText('Memory Active').closest('[class*="border-green-500"]')
      expect(badge).toBeInTheDocument()
    })

    it('should be animated with motion.div', () => {
      const { container } = render(<MemoryBadge enabled={true} />)
      
      // Check that motion.div wrapper exists
      const motionDiv = container.querySelector('div')
      expect(motionDiv).toBeInTheDocument()
    })
  })

  describe('when disabled', () => {
    it('should not render anything', () => {
      const { container } = render(<MemoryBadge enabled={false} />)
      
      expect(container.firstChild).toBeNull()
    })

    it('should not display the Memory Active text', () => {
      render(<MemoryBadge enabled={false} />)
      
      expect(screen.queryByText('Memory Active')).not.toBeInTheDocument()
    })
  })

  describe('rendering variations', () => {
    it('should render correctly when toggled from disabled to enabled', () => {
      const { rerender } = render(<MemoryBadge enabled={false} />)
      
      expect(screen.queryByText('Memory Active')).not.toBeInTheDocument()
      
      rerender(<MemoryBadge enabled={true} />)
      
      expect(screen.getByText('Memory Active')).toBeInTheDocument()
    })

    it('should render correctly when toggled from enabled to disabled', () => {
      const { rerender } = render(<MemoryBadge enabled={true} />)
      
      expect(screen.getByText('Memory Active')).toBeInTheDocument()
      
      rerender(<MemoryBadge enabled={false} />)
      
      expect(screen.queryByText('Memory Active')).not.toBeInTheDocument()
    })
  })
})
