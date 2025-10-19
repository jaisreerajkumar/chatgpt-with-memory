import { NextRequest, NextResponse } from 'next/server'
import { conversationDb } from '@/lib/db'

// GET /api/conversations - List conversations or search
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    const query = searchParams.get('query')
    const limit = parseInt(searchParams.get('limit') || '50')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    const conversations = query
      ? conversationDb.search(userId, query, limit)
      : conversationDb.listByUser(userId, limit)

    return NextResponse.json({ conversations })
  } catch (error) {
    console.error('Error listing conversations:', error)
    return NextResponse.json(
      { error: 'Failed to list conversations' },
      { status: 500 }
    )
  }
}

// POST /api/conversations - Create a new conversation
export async function POST(req: NextRequest) {
  try {
    const { userId, title } = await req.json()

    if (!userId || !title) {
      return NextResponse.json(
        { error: 'userId and title are required' },
        { status: 400 }
      )
    }

    const conversation = conversationDb.create(userId, title)
    return NextResponse.json({ conversation })
  } catch (error) {
    console.error('Error creating conversation:', error)
    return NextResponse.json(
      { error: 'Failed to create conversation' },
      { status: 500 }
    )
  }
}
