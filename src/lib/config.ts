// Configuration management utilities for localStorage and config persistence

import type { AppConfig, ConfigMode } from '@/types'
import { DEFAULT_MODEL } from './constants'

const CONFIG_STORAGE_KEY = 'memof-ai-config'
const DEFAULT_USER_ID = 'user_' + Date.now()

/**
 * Get the default configuration
 */
export function getDefaultConfig(): AppConfig {
  return {
    mode: 'memof-ai',
    moaApiKey: '',
    openaiModel: DEFAULT_MODEL,
    userId: DEFAULT_USER_ID,
    isConfigured: false,
  }
}

/**
 * Load configuration from localStorage
 */
export function loadConfig(): AppConfig | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY)
    if (!stored) {
      return null
    }

    const config = JSON.parse(stored) as AppConfig
    return config
  } catch (error) {
    console.error('Error loading config:', error)
    return null
  }
}

/**
 * Save configuration to localStorage
 */
export function saveConfig(config: AppConfig): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config))
  } catch (error) {
    console.error('Error saving config:', error)
    throw error
  }
}

/**
 * Clear configuration from localStorage
 */
export function clearConfig(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing config:', error)
  }
}

/**
 * Check if app is configured
 */
export function isConfigured(): boolean {
  const config = loadConfig()
  return config?.isConfigured === true && config.moaApiKey.length > 0
}

/**
 * Validate configuration
 */
export function validateConfig(config: Partial<AppConfig>): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!config.mode) {
    errors.push('Mode is required')
  }

  if (!config.moaApiKey || config.moaApiKey.trim().length === 0) {
    errors.push('MOA API Key is required')
  } else {
    const trimmedKey = config.moaApiKey.trim()
    
    // Check if MOA API key looks valid
    if (trimmedKey.length < 20) {
      errors.push('MOA API Key appears to be too short. Please enter a valid API key from memof.ai')
    }
    
    // Check for common mistakes
    if (trimmedKey.toLowerCase().includes('tell me') || 
        trimmedKey.toLowerCase().includes('preferences') ||
        trimmedKey.toLowerCase().includes('your-api-key') ||
        trimmedKey === 'test' ||
        trimmedKey === 'demo') {
      errors.push('Please enter your actual MOA API key from memof.ai, not a placeholder or message')
    }
  }

  if (config.mode === 'own-key') {
    if (!config.openaiApiKey || config.openaiApiKey.trim().length === 0) {
      errors.push('OpenAI API Key is required when using your own key')
    } else if (!config.openaiApiKey.trim().startsWith('sk-')) {
      errors.push('OpenAI API Key should start with "sk-"')
    }
  }

  if (!config.userId || config.userId.trim().length === 0) {
    errors.push('User ID is required')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Get configuration for API requests
 */
export function getApiConfig(): { moaApiKey: string; openaiApiKey?: string; mode: ConfigMode } | null {
  const config = loadConfig()
  if (!config || !config.isConfigured) {
    return null
  }

  return {
    moaApiKey: config.moaApiKey,
    openaiApiKey: config.openaiApiKey,
    mode: config.mode,
  }
}

/**
 * Get user ID from configuration
 */
export function getUserId(): string {
  const config = loadConfig()
  return config?.userId || DEFAULT_USER_ID
}
