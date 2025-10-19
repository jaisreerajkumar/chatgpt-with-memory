// Sidebar component for conversation list

'use client'

import { useState, useEffect, useCallback } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { 
  MessageSquare, 
  Search, 
  Plus, 
  Trash2, 
  MoreVertical,
  Edit2,
  Check,
  X
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import axios from 'axios'

interface Conversation {
  id: string
  user_id: string
  title: string
  created_at: string
  updated_at: string
  message_count: number
}

interface ConversationSidebarProps {
  userId: string
  currentConversationId: string | null
  onConversationSelect: (conversationId: string | null) => void
  onConversationDeleted?: () => void
}

export function ConversationSidebar({
  userId,
  currentConversationId,
  onConversationSelect,
  onConversationDeleted,
}: ConversationSidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')

  // Load conversations
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({ userId })
      if (searchQuery) {
        params.append('query', searchQuery)
      }

      const response = await axios.get(`/api/conversations?${params}`)
      setConversations(response.data.conversations)
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }, [userId, searchQuery])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  // Create new conversation
  const handleNewChat = () => {
    onConversationSelect(null)
  }

  // Delete conversation
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    
    if (!confirm('Are you sure you want to delete this conversation?')) {
      return
    }

    try {
      await axios.delete(`/api/conversations/${id}`)
      
      // Remove from list
      setConversations(prev => prev.filter(c => c.id !== id))
      
      // If deleted current conversation, clear selection
      if (id === currentConversationId) {
        onConversationSelect(null)
        onConversationDeleted?.()
      }
    } catch (error) {
      console.error('Error deleting conversation:', error)
      alert('Failed to delete conversation')
    }
  }

  // Start editing title
  const handleStartEdit = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingId(conv.id)
    setEditTitle(conv.title)
  }

  // Save edited title
  const handleSaveEdit = async (id: string) => {
    if (!editTitle.trim()) {
      setEditingId(null)
      return
    }

    try {
      await axios.patch(`/api/conversations/${id}`, { title: editTitle })
      
      // Update in list
      setConversations(prev =>
        prev.map(c => (c.id === id ? { ...c, title: editTitle } : c))
      )
      
      setEditingId(null)
    } catch (error) {
      console.error('Error updating title:', error)
      alert('Failed to update title')
    }
  }

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
  }

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return 'Today'
    } else if (diffInHours < 48) {
      return 'Yesterday'
    } else if (diffInHours < 168) {
      return `${Math.floor(diffInHours / 24)} days ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  return (
    <div className="flex h-full flex-col border-r bg-muted/10">
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Conversations</h2>
          <Button
            size="sm"
            onClick={handleNewChat}
            className="h-8 w-8 p-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Conversation List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
              Loading...
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-sm text-muted-foreground">
              <MessageSquare className="mb-2 h-8 w-8 opacity-50" />
              {searchQuery ? 'No conversations found' : 'No conversations yet'}
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => onConversationSelect(conv.id)}
                className={cn(
                  'group relative mb-1 flex items-start rounded-lg p-3 cursor-pointer transition-colors',
                  'hover:bg-muted',
                  currentConversationId === conv.id && 'bg-muted'
                )}
              >
                <MessageSquare className="mr-3 mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                
                <div className="flex-1 min-w-0">
                  {editingId === conv.id ? (
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(conv.id)
                          if (e.key === 'Escape') handleCancelEdit()
                        }}
                        className="h-7 text-sm"
                        autoFocus
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => handleSaveEdit(conv.id)}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={handleCancelEdit}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="font-medium text-sm truncate pr-8">
                        {conv.title}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{formatDate(conv.updated_at)}</span>
                        <span>•</span>
                        <span>{conv.message_count} messages</span>
                      </div>
                    </>
                  )}
                </div>

                {editingId !== conv.id && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute right-2 top-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => handleStartEdit(conv, e)}>
                        <Edit2 className="mr-2 h-3 w-3" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => handleDelete(conv.id, e)}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-3 w-3" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
