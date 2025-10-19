'use client'

// Loading Skeleton Component - Shows thinking animation while AI responds

import React from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bot } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

export function LoadingSkeleton() {
  return (
    <div className="flex gap-4 p-4 rounded-lg bg-[#444654]">
      {/* Avatar */}
      <Avatar className="bg-green-500 flex-shrink-0">
        <AvatarFallback>
          <Bot className="w-5 h-5" />
        </AvatarFallback>
      </Avatar>

      {/* Loading Content */}
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold">Assistant</span>
          <div className="flex gap-1 ml-2">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
          </div>
        </div>

        {/* Skeleton Lines */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full bg-gray-600" />
          <Skeleton className="h-4 w-5/6 bg-gray-600" />
          <Skeleton className="h-4 w-4/6 bg-gray-600" />
        </div>
      </div>
    </div>
  )
}
