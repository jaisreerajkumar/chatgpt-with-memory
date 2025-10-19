'use client'

// Chat Message Component - Displays individual messages

import React from 'react'
import { Message } from '@/types'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { User, Bot, FileText } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { format } from 'date-fns'

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className={`flex gap-4 p-4 rounded-lg ${
        isUser ? 'bg-transparent' : 'bg-[#444654]'
      }`}
    >
      {/* Avatar */}
      <Avatar className={`${isUser ? 'bg-blue-500' : 'bg-green-500'} flex-shrink-0`}>
        <AvatarFallback>
          {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
        </AvatarFallback>
      </Avatar>

      {/* Message Content */}
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{isUser ? 'You' : 'Assistant'}</span>
          <span className="text-xs text-gray-400">
            {format(new Date(message.timestamp), 'h:mm a')}
          </span>
        </div>

        {/* Message Text */}
        <div className="prose prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Memory Evidence */}
        {message.memoryEvidence && message.memoryEvidence.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm text-green-400">
              <FileText className="w-4 h-4" />
              <span className="font-medium">Evidence from Memory</span>
            </div>
            <div className="space-y-2">
              {message.memoryEvidence.map((evidence, idx) => (
                <Card
                  key={idx}
                  className="bg-green-500/10 border-green-500/20 p-3 text-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-gray-300 flex-1">{evidence.content}</p>
                    <Badge variant="outline" className="text-xs border-green-500/30 text-green-400">
                      {Math.round(evidence.score * 100)}%
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {format(new Date(evidence.timestamp), 'MMM d, yyyy')}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
