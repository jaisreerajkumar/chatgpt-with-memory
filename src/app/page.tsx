'use client'

import { useState, useEffect } from 'react'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { Onboarding } from '@/components/Onboarding'
import { ConversationSidebar } from '@/components/ConversationSidebar'
import { isConfigured } from '@/lib/config'
import { useChatStore } from '@/lib/store'
import axios from 'axios'

export default function Home() {
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  
  const { 
    currentConversationId, 
    setCurrentConversation, 
    setMessages,
    clearConversation,
    userId 
  } = useChatStore()

  useEffect(() => {
    // Check if app is configured on mount
    const configured = isConfigured()
    setShowOnboarding(!configured)
    setIsLoading(false)
  }, [])

  // Load conversation when selected
  const handleConversationSelect = async (conversationId: string | null) => {
    if (!conversationId) {
      // Start new conversation
      clearConversation()
      setCurrentConversation(null)
      return
    }

    try {
      const response = await axios.get(`/api/conversations/${conversationId}`)
      const { messages } = response.data
      
      // Convert database messages to app Message format
      const appMessages = messages.map((msg: {
        id: string
        role: string
        content: string
        timestamp: string
        memory_evidence?: unknown
      }) => ({
        id: msg.id,
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content,
        timestamp: new Date(msg.timestamp),
        memoryEvidence: msg.memory_evidence,
      }))
      
      setCurrentConversation(conversationId)
      setMessages(appMessages)
    } catch (error) {
      console.error('Error loading conversation:', error)
      alert('Failed to load conversation')
    }
  }

  const handleConversationDeleted = () => {
    clearConversation()
  }

  const handleOnboardingComplete = () => {
    setShowOnboarding(false)
  }

  // Show loading state while checking config
  if (isLoading) {
    return (
      <main className="h-screen overflow-hidden bg-[#343541] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </main>
    )
  }

  // Show onboarding if not configured
  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  // Show chat interface with sidebar if configured
  return (
    <main className="h-screen overflow-hidden bg-[#343541] flex">
      {/* Sidebar */}
      {sidebarOpen && (
        <div className="w-80 flex-shrink-0">
          <ConversationSidebar
            userId={userId}
            currentConversationId={currentConversationId}
            onConversationSelect={handleConversationSelect}
            onConversationDeleted={handleConversationDeleted}
          />
        </div>
      )}
      
      {/* Main Chat Area */}
      <div className="flex-1 overflow-hidden">
        <ChatInterface onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      </div>
    </main>
  )
}
