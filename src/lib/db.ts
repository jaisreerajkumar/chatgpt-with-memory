// SQLite database utilities for conversation storage

import Database from 'better-sqlite3'
import path from 'path'

// Database will be stored in the project root
const DB_PATH = path.join(process.cwd(), 'conversations.db')

let db: Database.Database | null = null

/**
 * Get or create database instance
 */
export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL') // Better performance
    initializeDatabase(db)
  }
  return db
}

/**
 * Initialize database schema
 */
function initializeDatabase(database: Database.Database): void {
  // Create conversations table
  database.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      message_count INTEGER DEFAULT 0
    )
  `)

  // Create messages table
  database.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      memory_evidence TEXT,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    )
  `)

  // Create indexes for better performance
  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_conversations_user_id 
    ON conversations(user_id)
  `)

  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_conversations_updated_at 
    ON conversations(updated_at DESC)
  `)

  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_messages_conversation_id 
    ON messages(conversation_id)
  `)

  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_messages_timestamp 
    ON messages(timestamp)
  `)
}

/**
 * Close database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.close()
    db = null
  }
}

// Types for database operations
export interface DbConversation {
  id: string
  user_id: string
  title: string
  created_at: string
  updated_at: string
  message_count: number
}

export interface DbMessage {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
  memory_evidence?: string
}

// Conversation operations
export const conversationDb = {
  /**
   * Create a new conversation
   */
  create(userId: string, title: string): DbConversation {
    const db = getDatabase()
    const id = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const now = new Date().toISOString()

    const stmt = db.prepare(`
      INSERT INTO conversations (id, user_id, title, created_at, updated_at, message_count)
      VALUES (?, ?, ?, ?, ?, 0)
    `)

    stmt.run(id, userId, title, now, now)

    return {
      id,
      user_id: userId,
      title,
      created_at: now,
      updated_at: now,
      message_count: 0,
    }
  },

  /**
   * Get a conversation by ID
   */
  getById(id: string): DbConversation | null {
    const db = getDatabase()
    const stmt = db.prepare('SELECT * FROM conversations WHERE id = ?')
    return stmt.get(id) as DbConversation | null
  },

  /**
   * List conversations for a user
   */
  listByUser(userId: string, limit: number = 50): DbConversation[] {
    const db = getDatabase()
    const stmt = db.prepare(`
      SELECT * FROM conversations 
      WHERE user_id = ? 
      ORDER BY updated_at DESC 
      LIMIT ?
    `)
    return stmt.all(userId, limit) as DbConversation[]
  },

  /**
   * Search conversations by title
   */
  search(userId: string, query: string, limit: number = 50): DbConversation[] {
    const db = getDatabase()
    const stmt = db.prepare(`
      SELECT * FROM conversations 
      WHERE user_id = ? AND title LIKE ? 
      ORDER BY updated_at DESC 
      LIMIT ?
    `)
    return stmt.all(userId, `%${query}%`, limit) as DbConversation[]
  },

  /**
   * Update conversation title
   */
  updateTitle(id: string, title: string): void {
    const db = getDatabase()
    const stmt = db.prepare(`
      UPDATE conversations 
      SET title = ?, updated_at = ? 
      WHERE id = ?
    `)
    stmt.run(title, new Date().toISOString(), id)
  },

  /**
   * Update conversation's updated_at timestamp
   */
  touch(id: string): void {
    const db = getDatabase()
    const stmt = db.prepare(`
      UPDATE conversations 
      SET updated_at = ? 
      WHERE id = ?
    `)
    stmt.run(new Date().toISOString(), id)
  },

  /**
   * Increment message count
   */
  incrementMessageCount(id: string): void {
    const db = getDatabase()
    const stmt = db.prepare(`
      UPDATE conversations 
      SET message_count = message_count + 1, updated_at = ? 
      WHERE id = ?
    `)
    stmt.run(new Date().toISOString(), id)
  },

  /**
   * Delete a conversation and all its messages
   */
  delete(id: string): void {
    const db = getDatabase()
    const stmt = db.prepare('DELETE FROM conversations WHERE id = ?')
    stmt.run(id)
  },
}

// Message operations
export const messageDb = {
  /**
   * Create a new message
   */
  create(
    conversationId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    memoryEvidence?: unknown
  ): DbMessage {
    const db = getDatabase()
    const id = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const timestamp = new Date().toISOString()

    const stmt = db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, timestamp, memory_evidence)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    const evidenceJson = memoryEvidence ? JSON.stringify(memoryEvidence) : null

    stmt.run(id, conversationId, role, content, timestamp, evidenceJson)

    // Update conversation's message count and updated_at
    conversationDb.incrementMessageCount(conversationId)

    return {
      id,
      conversation_id: conversationId,
      role,
      content,
      timestamp,
      memory_evidence: evidenceJson || undefined,
    }
  },

  /**
   * Get all messages for a conversation
   */
  listByConversation(conversationId: string): DbMessage[] {
    const db = getDatabase()
    const stmt = db.prepare(`
      SELECT * FROM messages 
      WHERE conversation_id = ? 
      ORDER BY timestamp ASC
    `)
    return stmt.all(conversationId) as DbMessage[]
  },

  /**
   * Delete a message
   */
  delete(id: string): void {
    const db = getDatabase()
    const stmt = db.prepare('DELETE FROM messages WHERE id = ?')
    stmt.run(id)
  },
}
