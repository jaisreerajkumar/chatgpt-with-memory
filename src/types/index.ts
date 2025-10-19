// Type definitions for the ChatGPT with Memory app

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  memoryEvidence?: MemoryEvidence[]
}

export interface MemoryEvidence {
  content: string
  score: number
  timestamp: string
  memory_id: number
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export interface MemoryApiResponse {
  results: Array<{
    content: string
    score: number
    timestamp: string
    memory_id: number
  }>
  answer?: string
  evidence?: string[]
}

export interface ChatRequest {
  message: string
  conversationId?: string
  useMemory: boolean
  userId: string
}

export interface ChatResponse {
  message: Message
  memoryStored: boolean
  memoryRetrieved: boolean
  conversationId: string
}

export type ConfigMode = 'own-key' | 'memof-ai'

export type OpenAIModel = 
  | 'gpt-5'
  | 'gpt-5-mini'
  | 'gpt-5-nano'
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'gpt-4-turbo'
  | 'gpt-4'

export type ModelFamily = 'gpt-5' | 'gpt-4'

export interface AppConfig {
  mode: ConfigMode
  openaiApiKey?: string // Only used when mode is 'own-key'
  openaiModel?: OpenAIModel // Only used when mode is 'own-key'
  moaApiKey: string // Always required for memof.ai API access
  userId: string
  isConfigured: boolean
}
