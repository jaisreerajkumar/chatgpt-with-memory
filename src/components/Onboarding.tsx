'use client'

// Onboarding Screen Component - First-time setup for users

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Brain, Key, ExternalLink, Loader2, Check } from 'lucide-react'
import { saveConfig, getDefaultConfig, validateConfig } from '@/lib/config'
import { OPENAI_MODELS, DEFAULT_MODEL } from '@/lib/constants'
import type { AppConfig, ConfigMode, OpenAIModel } from '@/types'

interface OnboardingProps {
  onComplete: () => void
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<'mode' | 'configure'>('mode')
  const [mode, setMode] = useState<ConfigMode | null>(null)
  const [moaApiKey, setMoaApiKey] = useState('')
  const [openaiApiKey, setOpenaiApiKey] = useState('')
  const [selectedModel, setSelectedModel] = useState<OpenAIModel>(DEFAULT_MODEL)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleModeSelect = (selectedMode: ConfigMode) => {
    setMode(selectedMode)
    setStep('configure')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const config: AppConfig = {
        ...getDefaultConfig(),
        mode: mode!,
        moaApiKey: moaApiKey.trim(),
        openaiApiKey: mode === 'own-key' ? openaiApiKey.trim() : undefined,
        openaiModel: mode === 'own-key' ? selectedModel : undefined,
        isConfigured: true,
      }

      const validation = validateConfig(config)
      if (!validation.valid) {
        setError(validation.errors.join(', '))
        setIsLoading(false)
        return
      }

      saveConfig(config)
      
      // Small delay for better UX
      setTimeout(() => {
        onComplete()
      }, 500)
    } catch {
      setError('Failed to save configuration. Please try again.')
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    setStep('mode')
    setMode(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#343541] via-[#2A2B32] to-[#1E1F25] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br rounded-2xl mb-4">
            <Brain className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Welcome to ChatGPT with Memory</h1>
          <p className="text-gray-400 text-lg">AI that never forgets</p>
        </div>

        {/* Mode Selection Step */}
        {step === 'mode' && (
          <div className="space-y-4">
            <p className="text-center text-gray-300 mb-6">
              Choose how you want to use ChatGPT with Memory:
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Option 1: Use memof.ai */}
              <Card
                className="bg-[#2A2B32] border-2 border-purple-500/50 hover:border-purple-500 cursor-pointer transition-all hover:scale-105"
                onClick={() => handleModeSelect('memof-ai')}
              >
                <CardHeader>
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-3">
                    <Brain className="w-6 h-6 text-purple-400" />
                  </div>
                  <CardTitle className="text-white text-xl">Use memof.ai</CardTitle>
                  <CardDescription className="text-gray-400">
                    Powered by memof.ai&apos;s AI infrastructure
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>No OpenAI API key needed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Managed infrastructure</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Built-in AI responses</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Just need MOA API key</span>
                    </li>
                  </ul>
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <p className="text-xs text-gray-400 mb-2">Don&apos;t have an account?</p>
                    <a
                      href="https://dashboard.memof.ai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-purple-400 hover:text-purple-300"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Sign up at dashboard.memof.ai
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Option 2: Bring Your Own Key */}
              <Card
                className="bg-[#2A2B32] border-2 border-blue-500/50 hover:border-blue-500 cursor-pointer transition-all hover:scale-105"
                onClick={() => handleModeSelect('own-key')}
              >
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3">
                    <Key className="w-6 h-6 text-blue-400" />
                  </div>
                  <CardTitle className="text-white text-xl">Bring Your Own Key</CardTitle>
                  <CardDescription className="text-gray-400">
                    Use your own OpenAI API key
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Full control over costs</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Use your OpenAI credits</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Direct OpenAI access</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>Still need MOA API key</span>
                    </li>
                  </ul>
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <p className="text-xs text-gray-400 mb-2">Need an OpenAI key?</p>
                    <a
                      href="https://platform.openai.com/api-keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Get one from OpenAI
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Configuration Step */}
        {step === 'configure' && mode && (
          <Card className="bg-[#2A2B32] border-gray-700">
            <CardHeader>
              <CardTitle className="text-white text-2xl">
                {mode === 'memof-ai' ? 'Configure memof.ai' : 'Configure Your Keys'}
              </CardTitle>
              <CardDescription className="text-gray-400">
                {mode === 'memof-ai'
                  ? 'Enter your MOA API key to get started'
                  : 'Enter your OpenAI and MOA API keys'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* MOA API Key */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    MOA API Key <span className="text-red-400">*</span>
                  </label>
                  <Input
                    type="password"
                    value={moaApiKey}
                    onChange={(e) => setMoaApiKey(e.target.value)}
                    placeholder="Enter your MOA API key"
                    className="bg-[#1E1F25] border-gray-600 text-white placeholder:text-gray-500 focus:border-purple-500"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-2">
                    Get your API key from{' '}
                    <a
                      href="https://dashboard.memof.ai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:text-purple-300 inline-flex items-center gap-1"
                    >
                      dashboard.memof.ai
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </p>
                </div>

                {/* OpenAI API Key (only for own-key mode) */}
                {mode === 'own-key' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        OpenAI API Key <span className="text-red-400">*</span>
                      </label>
                      <Input
                        type="password"
                        value={openaiApiKey}
                        onChange={(e) => setOpenaiApiKey(e.target.value)}
                        placeholder="sk-..."
                        className="bg-[#1E1F25] border-gray-600 text-white placeholder:text-gray-500 focus:border-blue-500"
                        required
                      />
                      <p className="text-xs text-gray-400 mt-2">
                        Your OpenAI key is stored locally and never sent to our servers
                      </p>
                    </div>

                    {/* Model Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        Select OpenAI Model <span className="text-red-400">*</span>
                      </label>
                      <div className="space-y-3">
                        {/* GPT-5 Models */}
                        <div>
                          <h4 className="text-xs font-semibold text-purple-400 mb-2 flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-purple-500/20 rounded text-purple-300">NEW</span>
                            GPT-5 Models (Advanced Reasoning)
                          </h4>
                          <div className="space-y-2">
                            {OPENAI_MODELS.filter(m => m.family === 'gpt-5').map((model) => (
                              <div
                                key={model.id}
                                onClick={() => setSelectedModel(model.id)}
                                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                  selectedModel === model.id
                                    ? 'border-purple-500 bg-purple-500/10'
                                    : 'border-gray-600 bg-[#1E1F25] hover:border-gray-500'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <h4 className="font-medium text-white">{model.name}</h4>
                                      {selectedModel === model.id && (
                                        <Check className="w-4 h-4 text-purple-400" />
                                      )}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">{model.description}</p>
                                    <div className="flex gap-3 mt-2 text-xs text-gray-500">
                                      <span>Context: {model.contextWindow}</span>
                                      <span>•</span>
                                      <span>Cost: {model.costPer1kTokens}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <p className="text-xs text-amber-400 mt-2 flex items-start gap-1">
                            <span>⚠️</span>
                            <span>GPT-5 uses reasoning effort instead of temperature control</span>
                          </p>
                        </div>

                        {/* GPT-4 Models */}
                        <div>
                          <h4 className="text-xs font-semibold text-blue-400 mb-2">GPT-4 Models (Production Ready)</h4>
                          <div className="space-y-2">
                            {OPENAI_MODELS.filter(m => m.family === 'gpt-4').map((model) => (
                              <div
                                key={model.id}
                                onClick={() => setSelectedModel(model.id)}
                                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                  selectedModel === model.id
                                    ? 'border-blue-500 bg-blue-500/10'
                                    : 'border-gray-600 bg-[#1E1F25] hover:border-gray-500'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <h4 className="font-medium text-white">{model.name}</h4>
                                      {selectedModel === model.id && (
                                        <Check className="w-4 h-4 text-blue-400" />
                                      )}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">{model.description}</p>
                                    <div className="flex gap-3 mt-2 text-xs text-gray-500">
                                      <span>Context: {model.contextWindow}</span>
                                      <span>•</span>
                                      <span>Cost: {model.costPer1kTokens}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Costs shown are input/output per 1K tokens. Learn more at{' '}
                        <a
                          href="https://openai.com/pricing"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300"
                        >
                          openai.com/pricing
                        </a>
                      </p>
                    </div>
                  </>
                )}

                {/* Error Message */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                {/* Info Box */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-400 mb-2">ℹ️ About memof.ai</h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    memof.ai (MOA) is the memory service that powers this app. It stores and retrieves
                    your conversation context, enabling the AI to remember past interactions. Your MOA API
                    key is required to access the memory features at{' '}
                    <a 
                      href="https://dashboard.memof.ai" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:text-purple-300 cursor-pointer"
                    >
                      https://dashboard.memof.ai
                    </a>
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    disabled={isLoading}
                    className="flex-1 bg-transparent border-gray-600 text-white hover:bg-gray-700"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Complete Setup'
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
