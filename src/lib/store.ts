// Zustand store for managing application state

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Message } from '@/types'
import { getUserId } from './config'

interface ChatStore {
  // Current conversation
  currentConversationId: string | null
  messages: Message[]
  
  // UI state
  isLoading: boolean
  useMemory: boolean
  userId: string
  
  // Actions
  setCurrentConversation: (id: string | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  clearConversation: () => void
  toggleMemory: () => void
  setUserId: (id: string) => void
  setLoading: (loading: boolean) => void
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      // Initial state
      currentConversationId: null,
      messages: [],
      isLoading: false,
      useMemory: true,
      userId: getUserId(), // Get user ID from config

      // Set current conversation
      setCurrentConversation: (id: string | null) => {
        set({ currentConversationId: id })
      },

      // Set messages (when loading a conversation)
      setMessages: (messages: Message[]) => {
        set({ messages })
      },

      // Add message to current conversation
      addMessage: (message: Message) => {
        set((state) => ({ messages: [...state.messages, message] }))
      },

      // Clear current conversation
      clearConversation: () => {
        set({ messages: [], currentConversationId: null })
      },

      // Toggle memory feature
      toggleMemory: () => {
        set((state) => ({ useMemory: !state.useMemory }))
      },

      // Set user ID
      setUserId: (id: string) => {
        set({ userId: id })
      },

      // Set loading state
      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      },
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({
        userId: state.userId,
        useMemory: state.useMemory,
        currentConversationId: state.currentConversationId,
      }),
    }
  )
)
