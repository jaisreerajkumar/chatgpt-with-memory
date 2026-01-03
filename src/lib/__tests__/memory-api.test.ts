// Unit tests for MemoryApiClient

import axios from 'axios'
import { memoryApi } from '../memory-api'
import * as config from '../config'

// Mock axios
jest.mock('axios')
const mockedAxios = axios as jest.Mocked<typeof axios>

// Mock config module
jest.mock('../config', () => ({
  getApiConfig: jest.fn(),
}))

describe('MemoryApiClient', () => {
  const mockAxiosInstance = {
    post: jest.fn(),
    get: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockedAxios.create.mockReturnValue(mockAxiosInstance as any)
  })

  describe('initialization', () => {
    it('should be disabled when no API key is provided', () => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue(null)
      memoryApi.refreshClient()
      expect(memoryApi.isEnabled()).toBe(false)
    })

    it('should be enabled when API key is provided', () => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue({
        moaApiKey: 'test-api-key',
        openaiApiKey: 'openai-key',
      })
      memoryApi.refreshClient()
      expect(memoryApi.isEnabled()).toBe(true)
    })
  })

  describe('storeMemory', () => {
    beforeEach(() => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue({
        moaApiKey: 'test-api-key',
        openaiApiKey: 'openai-key',
      })
      memoryApi.refreshClient()
    })

    it('should store memory successfully', async () => {
      const mockResponse = { data: { id: 'memory-123', success: true } }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      const result = await memoryApi.storeMemory('user-123', 'Test memory content')

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/memory', {
        user_id: 'user-123',
        text: 'Test memory content',
        metadata: {},
      })
      expect(result).toEqual(mockResponse.data)
    })

    it('should store memory with metadata', async () => {
      const mockResponse = { data: { id: 'memory-123', success: true } }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      const metadata = { category: 'preference', importance: 'high' }
      await memoryApi.storeMemory('user-123', 'Test memory', metadata)

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/memory', {
        user_id: 'user-123',
        text: 'Test memory',
        metadata,
      })
    })

    it('should return null when memory feature is disabled', async () => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue(null)
      memoryApi.refreshClient()

      const result = await memoryApi.storeMemory('user-123', 'Test memory')

      expect(result).toBeNull()
      expect(mockAxiosInstance.post).not.toHaveBeenCalled()
    })

    it('should throw error when API call fails', async () => {
      const mockError = new Error('API Error')
      mockAxiosInstance.post.mockRejectedValue(mockError)

      await expect(
        memoryApi.storeMemory('user-123', 'Test memory')
      ).rejects.toThrow('API Error')
    })
  })

  describe('retrieveMemories', () => {
    beforeEach(() => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue({
        moaApiKey: 'test-api-key',
        openaiApiKey: 'openai-key',
      })
      memoryApi.refreshClient()
    })

    it('should retrieve memories successfully', async () => {
      const mockResponse = {
        data: {
          evidence: [
            {
              content: 'Memory 1',
              score: 0.95,
              created_at: '2024-01-01T00:00:00Z',
              memory_id: 1,
            },
            {
              content: 'Memory 2',
              score: 0.85,
              created_at: '2024-01-02T00:00:00Z',
              memory_id: 2,
            },
          ],
          answer: 'Generated answer',
        },
      }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      const result = await memoryApi.retrieveMemories('user-123', 'test query', 5, true)

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/retrieve', {
        user_id: 'user-123',
        query: 'test query',
        limit: 5,
        generate_answer: true,
      })

      expect(result).toEqual({
        results: [
          {
            content: 'Memory 1',
            score: 0.95,
            timestamp: '2024-01-01T00:00:00Z',
            memory_id: 1,
          },
          {
            content: 'Memory 2',
            score: 0.85,
            timestamp: '2024-01-02T00:00:00Z',
            memory_id: 2,
          },
        ],
        answer: 'Generated answer',
        evidence: ['Memory 1', 'Memory 2'],
      })
    })

    it('should handle empty evidence array', async () => {
      const mockResponse = {
        data: {
          evidence: [],
          answer: 'No memories found',
        },
      }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      const result = await memoryApi.retrieveMemories('user-123', 'test query')

      expect(result).toEqual({
        results: [],
        answer: 'No memories found',
        evidence: [],
      })
    })

    it('should use default parameters', async () => {
      const mockResponse = { data: { evidence: [] } }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      await memoryApi.retrieveMemories('user-123', 'test query')

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/retrieve', {
        user_id: 'user-123',
        query: 'test query',
        limit: 5,
        generate_answer: false,
      })
    })

    it('should return null when memory feature is disabled', async () => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue(null)
      memoryApi.refreshClient()

      const result = await memoryApi.retrieveMemories('user-123', 'test query')

      expect(result).toBeNull()
      expect(mockAxiosInstance.post).not.toHaveBeenCalled()
    })

    it('should throw error when API call fails', async () => {
      const mockError = new Error('Retrieve Error')
      mockAxiosInstance.post.mockRejectedValue(mockError)

      await expect(
        memoryApi.retrieveMemories('user-123', 'test query')
      ).rejects.toThrow('Retrieve Error')
    })
  })

  describe('healthCheck', () => {
    beforeEach(() => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue({
        moaApiKey: 'test-api-key',
        openaiApiKey: 'openai-key',
      })
      memoryApi.refreshClient()
    })

    it('should return true when health check passes', async () => {
      mockAxiosInstance.get.mockResolvedValue({ status: 200 })

      const result = await memoryApi.healthCheck()

      expect(result).toBe(true)
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/health')
    })

    it('should return false when health check fails', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Health check failed'))

      const result = await memoryApi.healthCheck()

      expect(result).toBe(false)
    })

    it('should return false when client is not initialized', async () => {
      ;(config.getApiConfig as jest.Mock).mockReturnValue(null)
      memoryApi.refreshClient()

      const result = await memoryApi.healthCheck()

      expect(result).toBe(false)
      expect(mockAxiosInstance.get).not.toHaveBeenCalled()
    })
  })
})
