import { NextRequest, NextResponse } from 'next/server'
import { ChatOpenAI } from '@langchain/openai'
import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import axios from 'axios'
import { getModelFamily } from '@/lib/constants'
import { conversationDb, messageDb } from '@/lib/db'

const MEMORY_API_URL = 'http://localhost:8000/api/v1'

export async function POST(req: NextRequest) {
  try {
    const { message, userId, useMemory, config, conversationId } = await req.json()

    if (!message || !userId) {
      return NextResponse.json(
        { error: 'Message and userId are required' },
        { status: 400 }
      )
    }

    if (!config || !config.moaApiKey) {
      return NextResponse.json(
        { error: 'Configuration is required' },
        { status: 400 }
      )
    }

    // Get or create conversation
    let currentConversationId = conversationId
    let isNewConversation = false
    
    if (!currentConversationId) {
      // Create a temporary title, we'll update it later with AI-generated title
      const conversation = conversationDb.create(userId, 'New Chat')
      currentConversationId = conversation.id
      isNewConversation = true
    }

    // Determine which OpenAI key to use
    const openaiApiKey = config.mode === 'own-key' 
      ? config.openaiApiKey 
      : process.env.OPENAI_API_KEY

    if (!openaiApiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 400 }
      )
    }

    // Determine which model to use
    const modelName = config.mode === 'own-key' && config.openaiModel
      ? config.openaiModel
      : 'gpt-4o-mini'

    // Determine model family for parameter selection
    const modelFamily = getModelFamily(modelName)

    // Create chat instance with the appropriate key, model, and parameters
    const chatConfig: Record<string, unknown> = {
      modelName,
      openAIApiKey: openaiApiKey,
    }

    // GPT-5 models use reasoning_effort instead of temperature
    if (modelFamily === 'gpt-5') {
      chatConfig.modelKwargs = {
        reasoning_effort: 'medium', // Options: minimal, low, medium, high
        // verbosity: 'medium', // Optional: low, medium, high
      }
    } else {
      // GPT-4 models use temperature
      chatConfig.temperature = 0.5
    }

    const chat = new ChatOpenAI(chatConfig)

    let memoryContext = ''
    let memoryEvidence: Array<{
      content: string
      score: number
      timestamp: string
      memory_id: number
    }> = []
    let memoryRetrieved = false
    const generateAnswer = config.mode === 'memof-ai' // Only generate answer when using memof.ai

    // Step 1: Retrieve relevant memories if enabled
    if (useMemory && config.moaApiKey) {
      try {
        const memoryClient = axios.create({
          baseURL: MEMORY_API_URL,
          timeout: 30000,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.moaApiKey}`,
          },
        })

        const response = await memoryClient.post('/retrieve', {
          user_id: userId,
          query: message,
          limit: 3,
          generate_answer: generateAnswer,
        })
        
        if (response.data?.evidence && response.data.evidence.length > 0) {
          memoryRetrieved = true
          memoryEvidence = response.data.evidence.map((e: {
            content: string
            score: number
            created_at: string
            memory_id: number
          }) => ({
            content: e.content,
            score: e.score,
            timestamp: e.created_at,
            memory_id: e.memory_id,
          }))
          
          // Build context from memories
          memoryContext = '\n\nRelevant information from user\'s memory:\n'
          memoryEvidence.forEach((mem, idx) => {
            memoryContext += `${idx + 1}. ${mem.content} (from ${new Date(mem.timestamp).toLocaleDateString()})\n`
          })
        }
      } catch (error) {
        console.error('Error retrieving memories:', error)

        // Check if it's an authentication error
        if (axios.isAxiosError(error) && error.response?.status === 403) {
          console.error('Invalid MOA API Key - Please check your API key in settings')
          return NextResponse.json(
            { 
              error: 'Invalid MOA API Key. Please update your memof.ai API key in settings.',
              errorType: 'authentication'
            },
            { status: 401 }
          )
        }

      }
    }

    // Step 2: Build prompt with memory context
    const systemPrompt = `You are a helpful AI assistant with access to the user's conversation history and preferences. 
    
When answering:
1. Use information from the user's memory to provide personalized responses
2. Reference specific memories when relevant
3. Be concise but informative
4. If you don't have relevant memory, say so honestly${memoryContext ? memoryContext : ''}`

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(message),
    ]

    // Step 3: Get response from OpenAI
    const response = await chat.invoke(messages)
    const assistantMessage = response.content.toString()

    // Step 4: Store the conversation in memory if enabled
    let memoryStored = false
    let shouldStoreMemory = false
    
    if (useMemory && config.moaApiKey) {
      // For own-key mode, ask OpenAI to determine if conversation should be stored
      if (config.mode === 'own-key') {
        try {
          const evaluationChat = new ChatOpenAI({
            modelName: 'gpt-4o-mini', // Use cheaper model for evaluation
            openAIApiKey: openaiApiKey,
            temperature: 0.3,
          })

          const evaluationPrompt = new SystemMessage(`You are an AI assistant that determines whether a conversation should be stored in the user's memory system.

Analyze the following conversation and determine if it contains information worth remembering for future interactions.

Store the conversation if:
- It contains personal preferences, facts about the user, or important context
- The user shares meaningful information about themselves, their work, or their life
- The conversation includes decisions, plans, or commitments
- It contains learning points, insights, or reference information
- The user explicitly asks to remember something

Do NOT store if:
- It's a simple greeting or small talk
- It's a one-off question that doesn't need context
- It contains only transient information (like current time/date)
- The conversation is purely procedural or navigational
- It's a test message or debugging interaction

Respond with ONLY "YES" if the conversation should be stored, or "NO" if it should not be stored. No explanation needed.

User Message: ${message}
Assistant Response: ${assistantMessage}`)

          const evaluationMessages = [evaluationPrompt]
          const evaluationResponse = await evaluationChat.invoke(evaluationMessages)
          const decision = evaluationResponse.content.toString().trim().toUpperCase()
          
          shouldStoreMemory = decision.includes('YES')
          console.log(`[own-key mode] Memory storage decision: ${decision} -> ${shouldStoreMemory ? 'STORING' : 'SKIPPING'}`)
        } catch (error) {
          console.error('Error evaluating memory storage:', error)
          // Default to not storing if evaluation fails
          shouldStoreMemory = false
        }
      } else {
        // For memof-ai mode, always store
        shouldStoreMemory = true
      }

      // Store if decision was made to do so
      if (shouldStoreMemory) {
        try {
          const memoryClient = axios.create({
            baseURL: MEMORY_API_URL,
            timeout: 30000,
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${config.moaApiKey}`,
            },
          })

          // Store user message
          await memoryClient.post('/memory', {
            user_id: userId,
            text: message,
            metadata: {
              type: 'user_message',
              timestamp: new Date().toISOString(),
            },
          })
          
          // Store assistant response
          await memoryClient.post('/memory', {
            user_id: userId,
            text: assistantMessage,
            metadata: {
              type: 'assistant_message',
              timestamp: new Date().toISOString(),
            },
          })
          
          memoryStored = true
        } catch (error) {
          console.error('Error storing memories:', error)
          
          // Check if it's an authentication error
          if (axios.isAxiosError(error) && error.response?.status === 403) {
            console.error('Invalid MOA API Key - Cannot store memories')
            // Don't fail the whole request, but log the issue
          }
          
          // Continue even if storage fails
        }
      }
    }

    // Step 5: Save messages to local database
    try {
      // Save user message
      messageDb.create(currentConversationId, 'user', message)
      
      // Save assistant message with memory evidence if available
      messageDb.create(
        currentConversationId,
        'assistant',
        assistantMessage,
        memoryRetrieved ? memoryEvidence : undefined
      )

      // Generate conversation title if this is the first message
      if (isNewConversation) {
        try {
          const titleChat = new ChatOpenAI({
            modelName: 'gpt-4o-mini',
            openAIApiKey: openaiApiKey,
            temperature: 0.5,
          })

          const titlePrompt = new SystemMessage(`Generate a short, descriptive title (max 6 words) for a conversation that starts with this user message. 
Respond with ONLY the title, no quotes or extra text.

User message: ${message}`)

          const titleResponse = await titleChat.invoke([titlePrompt])
          const generatedTitle = titleResponse.content.toString().trim()
          
          conversationDb.updateTitle(currentConversationId, generatedTitle)
        } catch (error) {
          console.error('Error generating title:', error)
          // Keep "New Chat" as title if generation fails
        }
      }
    } catch (error) {
      console.error('Error saving messages to database:', error)
      // Continue even if database save fails
    }

    // Step 6: Return response with memory metadata
    return NextResponse.json({
      message: {
        id: 'msg_' + Date.now(),
        role: 'assistant',
        content: assistantMessage,
        timestamp: new Date().toISOString(),
        memoryEvidence: memoryRetrieved ? memoryEvidence : undefined,
      },
      conversationId: currentConversationId,
      memoryStored,
      memoryRetrieved,
    })
  } catch (error: unknown) {
    console.error('Chat API error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}
