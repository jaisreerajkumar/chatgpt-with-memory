'use client'

// Settings Modal Component - Manage configuration after onboarding

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Settings as SettingsIcon, Eye, EyeOff, Loader2, AlertCircle, Check } from 'lucide-react'
import { loadConfig, saveConfig, clearConfig } from '@/lib/config'
import { OPENAI_MODELS, DEFAULT_MODEL } from '@/lib/constants'
import type { AppConfig, OpenAIModel } from '@/types'

interface SettingsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfigUpdate?: () => void
}

export function Settings({ open, onOpenChange, onConfigUpdate }: SettingsProps) {
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [moaApiKey, setMoaApiKey] = useState('')
  const [openaiApiKey, setOpenaiApiKey] = useState('')
  const [selectedModel, setSelectedModel] = useState<OpenAIModel>(DEFAULT_MODEL)
  const [showMoaKey, setShowMoaKey] = useState(false)
  const [showOpenAiKey, setShowOpenAiKey] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      const currentConfig = loadConfig()
      if (currentConfig) {
        setConfig(currentConfig)
        setMoaApiKey(currentConfig.moaApiKey)
        setOpenaiApiKey(currentConfig.openaiApiKey || '')
        setSelectedModel(currentConfig.openaiModel || DEFAULT_MODEL)
      }
    }
  }, [open])

  const handleSave = async () => {
    setError(null)
    setIsLoading(true)

    try {
      if (!config) {
        throw new Error('Configuration not found')
      }

      // Validate MOA API Key
      const trimmedMoaKey = moaApiKey.trim()
      if (!trimmedMoaKey) {
        throw new Error('MOA API Key is required')
      }

      // Check if MOA API key looks valid (should start with 'moa_' or be a long hash)
      if (trimmedMoaKey.length < 20) {
        throw new Error('MOA API Key appears to be too short. Please enter a valid API key from memof.ai')
      }

      // Check for common mistakes
      if (trimmedMoaKey.toLowerCase().includes('tell me') || 
          trimmedMoaKey.toLowerCase().includes('preferences') ||
          trimmedMoaKey === 'test' ||
          trimmedMoaKey === 'your-api-key-here') {
        throw new Error('Please enter your actual MOA API key from memof.ai, not a placeholder or message')
      }

      // Validate OpenAI key if in own-key mode
      if (config.mode === 'own-key') {
        const trimmedOpenAiKey = openaiApiKey.trim()
        if (!trimmedOpenAiKey) {
          throw new Error('OpenAI API Key is required when using your own key')
        }
        if (!trimmedOpenAiKey.startsWith('sk-')) {
          throw new Error('OpenAI API Key should start with "sk-"')
        }
      }

      const updatedConfig: AppConfig = {
        ...config,
        moaApiKey: trimmedMoaKey,
        openaiApiKey: config.mode === 'own-key' ? openaiApiKey.trim() : undefined,
        openaiModel: config.mode === 'own-key' ? selectedModel : undefined,
      }

      saveConfig(updatedConfig)
      
      setTimeout(() => {
        setIsLoading(false)
        onOpenChange(false)
        onConfigUpdate?.()
      }, 300)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to save configuration')
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings? This will log you out and you\'ll need to complete onboarding again.')) {
      clearConfig()
      window.location.reload()
    }
  }

  if (!config) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#2A2B32] border-gray-700 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <SettingsIcon className="w-5 h-5" />
            Settings
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Manage your API keys and configuration
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Mode Display */}
          <div className="bg-[#1E1F25] rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">Current Mode</p>
            <p className="text-sm font-medium">
              {config.mode === 'memof-ai' ? '🧠 Using memof.ai' : '🔑 Using Your Own Key'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              To change modes, reset settings and complete onboarding again
            </p>
          </div>

          {/* MOA API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              MOA API Key <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Input
                type={showMoaKey ? 'text' : 'password'}
                value={moaApiKey}
                onChange={(e) => setMoaApiKey(e.target.value)}
                placeholder="Enter your MOA API key"
                className="bg-[#1E1F25] border-gray-600 text-white placeholder:text-gray-500 focus:border-purple-500 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowMoaKey(!showMoaKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
              >
                {showMoaKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* OpenAI API Key (only for own-key mode) */}
          {config.mode === 'own-key' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  OpenAI API Key <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Input
                    type={showOpenAiKey ? 'text' : 'password'}
                    value={openaiApiKey}
                    onChange={(e) => setOpenaiApiKey(e.target.value)}
                    placeholder="sk-..."
                    className="bg-[#1E1F25] border-gray-600 text-white placeholder:text-gray-500 focus:border-blue-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOpenAiKey(!showOpenAiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  >
                    {showOpenAiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Model Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  OpenAI Model <span className="text-red-400">*</span>
                </label>
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {/* GPT-5 Models */}
                  <div>
                    <h4 className="text-xs font-semibold text-purple-400 mb-2 flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-purple-500/20 rounded text-purple-300">NEW</span>
                      GPT-5 (Advanced Reasoning)
                    </h4>
                    <div className="space-y-2">
                      {OPENAI_MODELS.filter(m => m.family === 'gpt-5').map((model) => (
                        <div
                          key={model.id}
                          onClick={() => setSelectedModel(model.id)}
                          className={`p-2 rounded-lg border cursor-pointer transition-all ${
                            selectedModel === model.id
                              ? 'border-purple-500 bg-purple-500/10'
                              : 'border-gray-600 bg-[#1E1F25] hover:border-gray-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-medium text-white">{model.name}</h4>
                                {selectedModel === model.id && (
                                  <Check className="w-3 h-3 text-purple-400" />
                                )}
                              </div>
                              <p className="text-xs text-gray-400 mt-0.5">{model.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* GPT-4 Models */}
                  <div>
                    <h4 className="text-xs font-semibold text-blue-400 mb-2">GPT-4 (Production Ready)</h4>
                    <div className="space-y-2">
                      {OPENAI_MODELS.filter(m => m.family === 'gpt-4').map((model) => (
                        <div
                          key={model.id}
                          onClick={() => setSelectedModel(model.id)}
                          className={`p-2 rounded-lg border cursor-pointer transition-all ${
                            selectedModel === model.id
                              ? 'border-blue-500 bg-blue-500/10'
                              : 'border-gray-600 bg-[#1E1F25] hover:border-gray-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-medium text-white">{model.name}</h4>
                                {selectedModel === model.id && (
                                  <Check className="w-3 h-3 text-blue-400" />
                                )}
                              </div>
                              <p className="text-xs text-gray-400 mt-0.5">{model.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* User ID Display */}
          <div className="bg-[#1E1F25] rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">User ID</p>
            <p className="text-sm font-mono">{config.userId}</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 pt-2">
            <Button
              onClick={handleSave}
              disabled={isLoading || !moaApiKey.trim()}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={isLoading}
              className="w-full bg-transparent border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300"
            >
              Reset All Settings
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function SettingsButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="text-gray-400 hover:text-gray-300 hover:bg-gray-400/10"
      >
        <SettingsIcon className="w-4 h-4" />
      </Button>
      <Settings open={open} onOpenChange={setOpen} />
    </>
  )
}
