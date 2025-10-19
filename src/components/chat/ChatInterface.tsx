'use client'

// Main Chat Interface Component

import React, { useEffect, useRef } from 'react'
import { useChatStore } from '@/lib/store'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { MemoryBadge } from './MemoryBadge'
import { LoadingSkeleton } from './LoadingSkeleton'
import { SettingsButton } from '@/components/Settings'
import { Button } from '@/components/ui/button'
import { Brain, BrainCircuit, Menu } from 'lucide-react'

interface ChatInterfaceProps {
  onToggleSidebar?: () => void
}

export function ChatInterface({ onToggleSidebar }: ChatInterfaceProps) {
  const { messages, isLoading, useMemory, toggleMemory } = useChatStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current && messagesContainerRef.current) {
      // Use setTimeout to ensure DOM has updated
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
      }, 100)
    }
  }, [messages, isLoading])

  return (
    <div className="flex h-screen bg-[#343541] text-white">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-white/10 bg-[#2A2B32] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onToggleSidebar && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleSidebar}
                className="text-white hover:bg-white/10"
              >
                <Menu className="w-4 h-4" />
              </Button>
            )}
            
            <h1 className="text-lg font-semibold">ChatGPT with Memory</h1>
          </div>

          <div className="flex items-center gap-3">
            <SettingsButton />
            <MemoryBadge enabled={useMemory} />

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMemory}
              className={`${
                useMemory
                  ? 'text-green-400 hover:text-green-300 hover:bg-green-400/10'
                  : 'text-gray-400 hover:text-gray-300 hover:bg-gray-400/10'
              }`}
            >
              {useMemory ? (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Memory ON
                </>
              ) : (
                <>
                  <BrainCircuit className="w-4 h-4 mr-2" />
                  Memory OFF
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-4 scroll-smooth">
          <div className="max-w-3xl mx-auto py-6 space-y-6">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <Brain className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h2 className="text-2xl font-semibold mb-2">ChatGPT with Memory</h2>
                <p className="text-gray-400 mb-6">
                  {useMemory
                    ? 'AI that remembers your conversations and preferences'
                    : 'Memory is disabled. Enable it to persist context across sessions'}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto mt-8">
                  <div className="bg-[#2A2B32] rounded-lg p-4 text-left">
                    <p className="text-sm text-gray-300">
                      Tell me about your preferences
                    </p>
                  </div>
                  <div className="bg-[#2A2B32] rounded-lg p-4 text-left">
                    <p className="text-sm text-gray-300">
                      What projects are you working on?
                    </p>
                  </div>
                  <div className="bg-[#2A2B32] rounded-lg p-4 text-left">
                    <p className="text-sm text-gray-300">
                      Help me with my daily routine
                    </p>
                  </div>
                  <div className="bg-[#2A2B32] rounded-lg p-4 text-left">
                    <p className="text-sm text-gray-300">
                      Remember my favorite tools
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {isLoading && <LoadingSkeleton />}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-white/10 bg-[#343541] p-4">
          <div className="max-w-3xl mx-auto">
            <ChatInput disabled={isLoading} />
            
            <p className="text-xs text-center text-gray-500 mt-3">
              {useMemory ? (
                <span className="text-green-400">
                  🧠 Memory enabled - Your conversations are being saved
                </span>
              ) : (
                'Memory disabled - Conversations will not be saved'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
