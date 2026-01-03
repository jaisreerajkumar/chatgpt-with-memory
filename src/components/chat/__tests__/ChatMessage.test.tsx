// Unit tests for ChatMessage component

import React from 'react'
import { render, screen } from '@testing-library/react'
import { ChatMessage } from '../ChatMessage'
import { Message } from '@/types'

describe('ChatMessage', () => {
  const mockTimestamp = new Date('2024-01-15T10:30:00Z')

  const createMockMessage = (overrides?: Partial<Message>): Message => ({
    id: 'msg-1',
    role: 'user',
    content: 'Test message content',
    timestamp: mockTimestamp,
    ...overrides,
  })

  describe('User messages', () => {
    it('should render user message correctly', () => {
      const message = createMockMessage()
      render(<ChatMessage message={message} />)

      expect(screen.getByText('You')).toBeInTheDocument()
      expect(screen.getByText('Test message content')).toBeInTheDocument()
    })

    it('should display user avatar', () => {
      const message = createMockMessage()
      const { container } = render(<ChatMessage message={message} />)

      const avatar = container.querySelector('.bg-blue-500')
      expect(avatar).toBeInTheDocument()
    })

    it('should have transparent background for user messages', () => {
      const message = createMockMessage()
      const { container } = render(<ChatMessage message={message} />)

      const messageDiv = container.querySelector('.bg-transparent')
      expect(messageDiv).toBeInTheDocument()
    })
  })

  describe('Assistant messages', () => {
    it('should render assistant message correctly', () => {
      const message = createMockMessage({
        role: 'assistant',
        content: 'Assistant response',
      })
      render(<ChatMessage message={message} />)

      expect(screen.getByText('Assistant')).toBeInTheDocument()
      expect(screen.getByText('Assistant response')).toBeInTheDocument()
    })

    it('should display assistant avatar', () => {
      const message = createMockMessage({ role: 'assistant' })
      const { container } = render(<ChatMessage message={message} />)

      const avatar = container.querySelector('.bg-green-500')
      expect(avatar).toBeInTheDocument()
    })

    it('should have colored background for assistant messages', () => {
      const message = createMockMessage({ role: 'assistant' })
      const { container } = render(<ChatMessage message={message} />)

      const messageDiv = container.querySelector('.bg-\\[\\#444654\\]')
      expect(messageDiv).toBeInTheDocument()
    })
  })

  describe('Markdown rendering', () => {
    it('should render markdown content', () => {
      const message = createMockMessage({
        content: '**Bold text** and *italic text*',
      })
      render(<ChatMessage message={message} />)

      const content = screen.getByText(/Bold text/)
      expect(content).toBeInTheDocument()
    })

    it('should render code blocks', () => {
      const message = createMockMessage({
        content: '```javascript\nconst x = 1;\n```',
      })
      render(<ChatMessage message={message} />)

      expect(screen.getByText(/const x = 1/)).toBeInTheDocument()
    })

    it('should render links', () => {
      const message = createMockMessage({
        content: '[Link text](https://example.com)',
      })
      render(<ChatMessage message={message} />)

      const link = screen.getByText('Link text')
      expect(link).toBeInTheDocument()
      expect(link.closest('a')).toHaveAttribute('href', 'https://example.com')
    })
  })

  describe('Memory evidence', () => {
    it('should render memory evidence when present', () => {
      const message = createMockMessage({
        role: 'assistant',
        memoryEvidence: [
          {
            content: 'Previous conversation context',
            score: 0.95,
            timestamp: '2024-01-10T00:00:00Z',
            memory_id: 1,
          },
        ],
      })
      render(<ChatMessage message={message} />)

      expect(screen.getByText('Evidence from Memory')).toBeInTheDocument()
      expect(screen.getByText('Previous conversation context')).toBeInTheDocument()
      expect(screen.getByText('95%')).toBeInTheDocument()
    })

    it('should render multiple memory evidence items', () => {
      const message = createMockMessage({
        role: 'assistant',
        memoryEvidence: [
          {
            content: 'First evidence',
            score: 0.95,
            timestamp: '2024-01-10T00:00:00Z',
            memory_id: 1,
          },
          {
            content: 'Second evidence',
            score: 0.85,
            timestamp: '2024-01-11T00:00:00Z',
            memory_id: 2,
          },
        ],
      })
      render(<ChatMessage message={message} />)

      expect(screen.getByText('First evidence')).toBeInTheDocument()
      expect(screen.getByText('Second evidence')).toBeInTheDocument()
      expect(screen.getByText('95%')).toBeInTheDocument()
      expect(screen.getByText('85%')).toBeInTheDocument()
    })

    it('should not render memory section when no evidence', () => {
      const message = createMockMessage({
        role: 'assistant',
      })
      render(<ChatMessage message={message} />)

      expect(screen.queryByText('Evidence from Memory')).not.toBeInTheDocument()
    })

    it('should not render memory section for empty evidence array', () => {
      const message = createMockMessage({
        role: 'assistant',
        memoryEvidence: [],
      })
      render(<ChatMessage message={message} />)

      expect(screen.queryByText('Evidence from Memory')).not.toBeInTheDocument()
    })

    it('should round memory scores to nearest integer', () => {
      const message = createMockMessage({
        role: 'assistant',
        memoryEvidence: [
          {
            content: 'Test evidence',
            score: 0.876,
            timestamp: '2024-01-10T00:00:00Z',
            memory_id: 1,
          },
        ],
      })
      render(<ChatMessage message={message} />)

      expect(screen.getByText('88%')).toBeInTheDocument()
    })
  })

  describe('Timestamp formatting', () => {
    it('should display formatted timestamp', () => {
      const message = createMockMessage()
      render(<ChatMessage message={message} />)

      // The timestamp should be formatted as time (e.g., "10:30 AM")
      const timestamp = screen.getByText(/\d{1,2}:\d{2}\s?(AM|PM)/i)
      expect(timestamp).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper semantic structure', () => {
      const message = createMockMessage()
      const { container } = render(<ChatMessage message={message} />)

      // Check that content is wrapped in prose for better typography
      const proseElement = container.querySelector('.prose')
      expect(proseElement).toBeInTheDocument()
    })
  })
})
