// Unit tests for TypeScript types and interfaces

import { Message, Conversation, MemoryEvidence, ChatRequest, ChatResponse, AppConfig } from '../index'

describe('Type definitions', () => {
  describe('Message interface', () => {
    it('should allow valid user message', () => {
      const message: Message = {
        id: 'msg-1',
        role: 'user',
        content: 'Hello',
        timestamp: new Date(),
      }

      expect(message.role).toBe('user')
      expect(message.memoryEvidence).toBeUndefined()
    })

    it('should allow valid assistant message with memory evidence', () => {
      const message: Message = {
        id: 'msg-2',
        role: 'assistant',
        content: 'Hello! How can I help you?',
        timestamp: new Date(),
        memoryEvidence: [
          {
            content: 'Previous context',
            score: 0.95,
            timestamp: '2024-01-01T00:00:00Z',
            memory_id: 1,
          },
        ],
      }

      expect(message.role).toBe('assistant')
      expect(message.memoryEvidence).toHaveLength(1)
    })

    it('should allow system message', () => {
      const message: Message = {
        id: 'msg-3',
        role: 'system',
        content: 'System message',
        timestamp: new Date(),
      }

      expect(message.role).toBe('system')
    })
  })

  describe('MemoryEvidence interface', () => {
    it('should structure memory evidence correctly', () => {
      const evidence: MemoryEvidence = {
        content: 'User prefers dark mode',
        score: 0.92,
        timestamp: '2024-01-15T10:30:00Z',
        memory_id: 42,
      }

      expect(evidence.score).toBeGreaterThan(0)
      expect(evidence.score).toBeLessThanOrEqual(1)
      expect(evidence.memory_id).toBeGreaterThan(0)
    })
  })

  describe('Conversation interface', () => {
    it('should structure conversation correctly', () => {
      const conversation: Conversation = {
        id: 'conv-1',
        title: 'Test Conversation',
        messages: [
          {
            id: 'msg-1',
            role: 'user',
            content: 'Hello',
            timestamp: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(conversation.messages).toHaveLength(1)
      expect(conversation.title).toBe('Test Conversation')
    })

    it('should allow empty messages array', () => {
      const conversation: Conversation = {
        id: 'conv-2',
        title: 'New Conversation',
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(conversation.messages).toHaveLength(0)
    })
  })

  describe('ChatRequest interface', () => {
    it('should structure chat request correctly', () => {
      const request: ChatRequest = {
        message: 'Hello, AI!',
        conversationId: 'conv-1',
        useMemory: true,
        userId: 'user-123',
      }

      expect(request.useMemory).toBe(true)
      expect(request.conversationId).toBe('conv-1')
    })

    it('should allow optional conversationId', () => {
      const request: ChatRequest = {
        message: 'Start new conversation',
        useMemory: false,
        userId: 'user-456',
      }

      expect(request.conversationId).toBeUndefined()
    })
  })

  describe('ChatResponse interface', () => {
    it('should structure chat response correctly', () => {
      const response: ChatResponse = {
        message: {
          id: 'msg-1',
          role: 'assistant',
          content: 'Response text',
          timestamp: new Date(),
        },
        memoryStored: true,
        memoryRetrieved: true,
        conversationId: 'conv-1',
      }

      expect(response.memoryStored).toBe(true)
      expect(response.memoryRetrieved).toBe(true)
    })

    it('should handle responses without memory operations', () => {
      const response: ChatResponse = {
        message: {
          id: 'msg-2',
          role: 'assistant',
          content: 'No memory used',
          timestamp: new Date(),
        },
        memoryStored: false,
        memoryRetrieved: false,
        conversationId: 'conv-2',
      }

      expect(response.memoryStored).toBe(false)
      expect(response.memoryRetrieved).toBe(false)
    })
  })

  describe('AppConfig interface', () => {
    it('should structure memof-ai mode config', () => {
      const config: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'test-api-key',
        userId: 'user-123',
        isConfigured: true,
      }

      expect(config.mode).toBe('memof-ai')
      expect(config.openaiApiKey).toBeUndefined()
    })

    it('should structure own-key mode config', () => {
      const config: AppConfig = {
        mode: 'own-key',
        moaApiKey: 'moa-key',
        openaiApiKey: 'sk-openai-key',
        openaiModel: 'gpt-4o',
        userId: 'user-456',
        isConfigured: true,
      }

      expect(config.mode).toBe('own-key')
      expect(config.openaiApiKey).toBe('sk-openai-key')
      expect(config.openaiModel).toBe('gpt-4o')
    })
  })
})
