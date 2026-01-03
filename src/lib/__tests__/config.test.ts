// Unit tests for configuration utilities

import { 
  getDefaultConfig, 
  loadConfig, 
  saveConfig, 
  clearConfig, 
  isConfigured, 
  validateConfig,
  getApiConfig,
  getUserId 
} from '../config'
import { AppConfig } from '@/types'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('Config utilities', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  describe('getDefaultConfig', () => {
    it('should return default configuration', () => {
      const config = getDefaultConfig()

      expect(config.mode).toBe('memof-ai')
      expect(config.moaApiKey).toBe('')
      expect(config.userId).toMatch(/^user_\d+$/)
      expect(config.isConfigured).toBe(false)
    })
  })

  describe('loadConfig', () => {
    it('should return null when no config is stored', () => {
      const config = loadConfig()
      expect(config).toBeNull()
    })

    it('should load stored configuration', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'test-moa-key',
        userId: 'user-123',
        isConfigured: true,
      }
      localStorageMock.setItem('memof-ai-config', JSON.stringify(testConfig))

      const config = loadConfig()
      expect(config).toEqual(testConfig)
    })

    it('should return null on parse error', () => {
      localStorageMock.setItem('memof-ai-config', 'invalid-json')

      const config = loadConfig()
      expect(config).toBeNull()
    })
  })

  describe('saveConfig', () => {
    it('should save configuration to localStorage', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'test-key',
        userId: 'user-123',
        isConfigured: true,
      }

      saveConfig(testConfig)

      const stored = localStorageMock.getItem('memof-ai-config')
      expect(stored).toBeTruthy()
      expect(JSON.parse(stored!)).toEqual(testConfig)
    })

    it('should overwrite existing configuration', () => {
      const config1: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'key-1',
        userId: 'user-1',
        isConfigured: true,
      }
      const config2: AppConfig = {
        mode: 'own-key',
        moaApiKey: 'key-2',
        openaiApiKey: 'sk-test',
        userId: 'user-2',
        isConfigured: true,
      }

      saveConfig(config1)
      saveConfig(config2)

      const stored = loadConfig()
      expect(stored).toEqual(config2)
    })
  })

  describe('clearConfig', () => {
    it('should remove configuration from localStorage', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'test-key',
        userId: 'user-123',
        isConfigured: true,
      }
      saveConfig(testConfig)

      clearConfig()

      const config = loadConfig()
      expect(config).toBeNull()
    })
  })

  describe('isConfigured', () => {
    it('should return false when no config exists', () => {
      expect(isConfigured()).toBe(false)
    })

    it('should return false when isConfigured is false', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'test-key',
        userId: 'user-123',
        isConfigured: false,
      }
      saveConfig(testConfig)

      expect(isConfigured()).toBe(false)
    })

    it('should return false when API key is empty', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: '',
        userId: 'user-123',
        isConfigured: true,
      }
      saveConfig(testConfig)

      expect(isConfigured()).toBe(false)
    })

    it('should return true when properly configured', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'valid-api-key-with-length',
        userId: 'user-123',
        isConfigured: true,
      }
      saveConfig(testConfig)

      expect(isConfigured()).toBe(true)
    })
  })

  describe('validateConfig', () => {
    it('should validate correct memof-ai mode configuration', () => {
      const config: Partial<AppConfig> = {
        mode: 'memof-ai',
        moaApiKey: 'valid-api-key-123456789',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should require mode', () => {
      const config: Partial<AppConfig> = {
        moaApiKey: 'valid-key-123456789',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Mode is required')
    })

    it('should require MOA API key', () => {
      const config: Partial<AppConfig> = {
        mode: 'memof-ai',
        moaApiKey: '',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('MOA API Key is required')
    })

    it('should reject short API keys', () => {
      const config: Partial<AppConfig> = {
        mode: 'memof-ai',
        moaApiKey: 'short',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('too short'))).toBe(true)
    })

    it('should reject placeholder API keys', () => {
      const config: Partial<AppConfig> = {
        mode: 'memof-ai',
        moaApiKey: 'your-api-key-here',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('placeholder'))).toBe(true)
    })

    it('should require OpenAI API key in own-key mode', () => {
      const config: Partial<AppConfig> = {
        mode: 'own-key',
        moaApiKey: 'valid-moa-key-123456789',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('OpenAI API Key is required when using your own key')
    })

    it('should validate OpenAI API key format', () => {
      const config: Partial<AppConfig> = {
        mode: 'own-key',
        moaApiKey: 'valid-moa-key-123456789',
        openaiApiKey: 'invalid-key',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('OpenAI API Key should start with "sk-"')
    })

    it('should accept valid own-key configuration', () => {
      const config: Partial<AppConfig> = {
        mode: 'own-key',
        moaApiKey: 'valid-moa-key-123456789',
        openaiApiKey: 'sk-validopenaikey123',
        userId: 'user-123',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should require user ID', () => {
      const config: Partial<AppConfig> = {
        mode: 'memof-ai',
        moaApiKey: 'valid-key-123456789',
        userId: '',
      }

      const result = validateConfig(config)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('User ID is required')
    })
  })

  describe('getApiConfig', () => {
    it('should return null when not configured', () => {
      const apiConfig = getApiConfig()
      expect(apiConfig).toBeNull()
    })

    it('should return API config when configured', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'test-moa-key',
        userId: 'user-123',
        isConfigured: true,
      }
      saveConfig(testConfig)

      const apiConfig = getApiConfig()
      expect(apiConfig).toEqual({
        moaApiKey: 'test-moa-key',
        mode: 'memof-ai',
        openaiApiKey: undefined,
      })
    })

    it('should include OpenAI key in own-key mode', () => {
      const testConfig: AppConfig = {
        mode: 'own-key',
        moaApiKey: 'test-moa-key',
        openaiApiKey: 'sk-test',
        userId: 'user-123',
        isConfigured: true,
      }
      saveConfig(testConfig)

      const apiConfig = getApiConfig()
      expect(apiConfig).toEqual({
        moaApiKey: 'test-moa-key',
        openaiApiKey: 'sk-test',
        mode: 'own-key',
      })
    })
  })

  describe('getUserId', () => {
    it('should return user ID from config', () => {
      const testConfig: AppConfig = {
        mode: 'memof-ai',
        moaApiKey: 'test-key',
        userId: 'user-123',
        isConfigured: true,
      }
      saveConfig(testConfig)

      const userId = getUserId()
      expect(userId).toBe('user-123')
    })

    it('should return default user ID when no config exists', () => {
      const userId = getUserId()
      expect(userId).toMatch(/^user_\d+$/)
    })
  })
})
