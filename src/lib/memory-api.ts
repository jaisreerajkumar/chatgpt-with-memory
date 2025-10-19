// Memory API Client for interacting with the RAG service

import axios, { AxiosInstance } from 'axios'
import type { MemoryApiResponse } from '@/types'
import { getApiConfig } from './config'

const MEMORY_API_URL = 'https://api.memof.ai/api/v1'

class MemoryApiClient {
  private client: AxiosInstance | null = null
  private enabled: boolean

  constructor() {
    this.enabled = false
    this.initializeClient()
  }

  /**
   * Initialize or reinitialize the client with current config
   */
  private initializeClient(): void {
    const config = getApiConfig()
    
    if (!config || !config.moaApiKey) {
      this.enabled = false
      this.client = null
      return
    }

    this.enabled = true
    this.client = axios.create({
      baseURL: MEMORY_API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.moaApiKey}`,
      },
    })
  }

  /**
   * Refresh client configuration (call after config changes)
   */
  refreshClient(): void {
    this.initializeClient()
  }

  /**
   * Check if memory feature is enabled
   */
  isEnabled(): boolean {
    return this.enabled && this.client !== null
  }

  /**
   * Store a memory
   */
  async storeMemory(userId: string, content: string, metadata?: Record<string, unknown>): Promise<unknown> {
    if (!this.enabled || !this.client) {
      console.log('Memory feature disabled or not configured')
      return null
    }

    try {
      const response = await this.client.post('/memory', {
        user_id: userId,
        text: content,
        metadata: metadata || {},
      })
      return response.data
    } catch (error) {
      console.error('Error storing memory:', error)
      throw error
    }
  }

  /**
   * Retrieve memories based on query
   */
  async retrieveMemories(
    userId: string,
    query: string,
    maxResults: number = 5,
    generateAnswer: boolean = false
  ): Promise<MemoryApiResponse | null> {
    if (!this.enabled || !this.client) {
      console.log('Memory feature disabled or not configured')
      return null
    }

    try {
      const response = await this.client.post<{
        evidence?: Array<{
          content: string
          score: number
          created_at: string
          memory_id: number
        }>
        answer?: string
      }>('/retrieve', {
        user_id: userId,
        query,
        limit: maxResults,
        generate_answer: generateAnswer,
      })
      
      // Transform response to match our MemoryApiResponse interface
      const data = response.data
      return {
        results: data.evidence?.map((e) => ({
          content: e.content,
          score: e.score,
          timestamp: e.created_at,
          memory_id: e.memory_id,
        })) || [],
        answer: data.answer,
        evidence: data.evidence?.map((e) => e.content) || [],
      }
    } catch (error) {
      console.error('Error retrieving memories:', error)
      throw error
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    if (!this.client) {
      return false
    }

    try {
      const response = await this.client.get('/health')
      return response.status === 200
    } catch {
      return false
    }
  }
}

// Singleton instance
export const memoryApi = new MemoryApiClient()
