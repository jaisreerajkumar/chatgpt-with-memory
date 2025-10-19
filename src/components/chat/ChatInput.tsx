'use client'

// Chat Input Component - Handles message input and sending

import React, { useState, useRef, KeyboardEvent } from 'react'
import { useChatStore } from '@/lib/store'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Send, Loader2 } from 'lucide-react'
import { Message } from '@/types'
import { getApiConfig } from '@/lib/config'
import { toast } from 'sonner'

interface ChatInputProps {
  disabled?: boolean
}

export function ChatInput({ disabled = false }: ChatInputProps) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { 
    addMessage, 
    userId, 
    useMemory, 
    setLoading, 
    isLoading, 
    currentConversationId, 
    setCurrentConversation 
  } = useChatStore()

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return

    // Save the message content before clearing input
    const messageContent = input.trim()

    const userMessage: Message = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: messageContent,
      timestamp: new Date(),
    }

    // Clear input and add user message to chat immediately
    setInput('')
    addMessage(userMessage)
    setLoading(true)

    try {
      // Get API config
      const apiConfig = getApiConfig()
      if (!apiConfig) {
        throw new Error('Configuration not found. Please configure the app first.')
      }

      // Call chat API with the saved message content and current conversation ID
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageContent,
          userId,
          useMemory,
          config: apiConfig,
          conversationId: currentConversationId,
        }),
      })

      if (!response.ok) {
        // Try to get error details from response
        let errorMessage = 'Failed to get response'
        try {
          const errorData = await response.json()
          if (errorData.error) {
            errorMessage = errorData.error
          }
        } catch {
          // If can't parse error, use status text
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()

      // Update conversation ID if it's a new conversation
      if (data.conversationId && !currentConversationId) {
        setCurrentConversation(data.conversationId)
      }

      // Add assistant message to chat
      const assistantMessage: Message = {
        ...data.message,
        timestamp: new Date(data.message.timestamp),
      }

      addMessage(assistantMessage)
    } catch (error) {
      console.error('Error sending message:', error)
      
      // Extract error message
      let errorContent = 'Sorry, I encountered an error. Please try again.'
      
      if (error instanceof Error) {
        // Check for specific error types
        if (error.message.includes('Invalid MOA API Key') || error.message.includes('authentication')) {
          errorContent = '🔑 Invalid API Key: Please update your memof.ai API key in Settings (⚙️ icon in top-right).'
          toast.error('Invalid API Key', {
            description: 'Please update your memof.ai API key in Settings',
            duration: 5000,
          })
        } else if (error.message.includes('Configuration not found')) {
          errorContent = '⚙️ Configuration Error: Please configure the app in Settings.'
          toast.error('Configuration Error', {
            description: 'Please configure the app in Settings',
          })
        } else {
          errorContent = `❌ Error: ${error.message}`
          toast.error('Error', {
            description: error.message,
          })
        }
      }
      
      // Show error message
      const errorMessage: Message = {
        id: 'msg_error_' + Date.now(),
        role: 'assistant',
        content: errorContent,
        timestamp: new Date(),
      }
      addMessage(errorMessage)
    } finally {
      setLoading(false)
      // Focus back on input
      textareaRef.current?.focus()
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="relative flex items-end gap-2">
      <Textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message ChatGPT..."
        disabled={disabled || isLoading}
        rows={1}
        className="min-h-[52px] max-h-[200px] resize-none bg-[#40414F] border-none text-white placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-gray-500 pr-12"
      />
      
      <Button
        onClick={handleSubmit}
        disabled={!input.trim() || isLoading}
        size="icon"
        className="absolute right-2 bottom-2 h-8 w-8 bg-white text-black hover:bg-gray-200 disabled:bg-gray-700 disabled:text-gray-500"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
      </Button>
    </div>
  )
}
