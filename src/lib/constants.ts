// Constants for OpenAI models and configurations

import type { OpenAIModel, ModelFamily } from '@/types'

export const OPENAI_MODELS: Array<{
  id: OpenAIModel
  name: string
  description: string
  family: ModelFamily
  contextWindow: string
  costPer1kTokens: string
  supportsTemperature: boolean
}> = [
  // GPT-5 Models
  {
    id: 'gpt-5',
    name: 'GPT-5',
    description: 'Latest model with advanced reasoning',
    family: 'gpt-5',
    contextWindow: '128K+',
    costPer1kTokens: 'Pricing TBA',
    supportsTemperature: false,
  },
  {
    id: 'gpt-5-mini',
    name: 'GPT-5 Mini',
    description: 'Faster GPT-5 for most tasks',
    family: 'gpt-5',
    contextWindow: '128K',
    costPer1kTokens: 'Pricing TBA',
    supportsTemperature: false,
  },
  {
    id: 'gpt-5-nano',
    name: 'GPT-5 Nano',
    description: 'Fastest GPT-5, great for simple tasks',
    family: 'gpt-5',
    contextWindow: '128K',
    costPer1kTokens: 'Pricing TBA',
    supportsTemperature: false,
  },
  // GPT-4 Models
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    description: 'Most capable GPT-4, best for complex tasks',
    family: 'gpt-4',
    contextWindow: '128K',
    costPer1kTokens: '$5.00 / $15.00',
    supportsTemperature: true,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    description: 'Fast and affordable, great for most tasks',
    family: 'gpt-4',
    contextWindow: '128K',
    costPer1kTokens: '$0.15 / $0.60',
    supportsTemperature: true,
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    description: 'High performance with lower cost',
    family: 'gpt-4',
    contextWindow: '128K',
    costPer1kTokens: '$10.00 / $30.00',
    supportsTemperature: true,
  },
  {
    id: 'gpt-4',
    name: 'GPT-4',
    description: 'Previous generation flagship model',
    family: 'gpt-4',
    contextWindow: '8K',
    costPer1kTokens: '$30.00 / $60.00',
    supportsTemperature: true,
  },
]

export const DEFAULT_MODEL: OpenAIModel = 'gpt-4o-mini'

/**
 * Get the model family for a given model
 */
export function getModelFamily(model: OpenAIModel): ModelFamily {
  const modelInfo = OPENAI_MODELS.find(m => m.id === model)
  return modelInfo?.family || 'gpt-4'
}

/**
 * Check if a model supports temperature parameter
 */
export function supportsTemperature(model: OpenAIModel): boolean {
  const modelInfo = OPENAI_MODELS.find(m => m.id === model)
  return modelInfo?.supportsTemperature ?? true
}

