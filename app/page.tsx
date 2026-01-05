'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  Send,
  MessageSquare,
  Trash2,
  History,
  Minimize2,
  X,
  Loader2,
  Search,
  Plus,
  AlertTriangle,
  CheckCircle,
  MessageCircle,
} from 'lucide-react'

// Types
interface ChatMessage {
  id: string
  type: 'user' | 'agent'
  content: string
  sources?: string[]
  escalationNeeded?: boolean
  contextMaintained?: boolean
  timestamp: Date
}

interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

interface AgentResponse {
  status: 'success' | 'error'
  result: {
    message: string
    sources?: string[]
    context_maintained?: boolean
    escalation_needed?: boolean
  }
  metadata: {
    agent_name: string
    timestamp: string
    message_id: string
    sender: string
  }
}

const AGENT_ID = '695bad506363be71980ee5ed'
const SUGGESTED_TOPICS = ['Pricing', 'Features', 'Account Help', 'Billing']

// Component: Typing Indicator
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <div className="flex gap-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}

// Component: Chat Bubble
function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.type === 'user'

  return (
    <div className={cn('flex gap-3 mb-4', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
          <MessageCircle className="w-4 h-4 text-blue-600" />
        </div>
      )}

      <div className={cn('flex flex-col gap-1 max-w-xs lg:max-w-md', isUser && 'items-end')}>
        <div
          className={cn(
            'rounded-lg px-4 py-2.5 break-words',
            isUser ? 'bg-blue-500 text-white rounded-br-none' : 'bg-gray-100 text-gray-900 rounded-bl-none'
          )}
        >
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>

        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {message.sources.map((source, idx) => (
              <Badge key={idx} variant="outline" className="text-xs">
                {source}
              </Badge>
            ))}
          </div>
        )}

        {/* Escalation Alert */}
        {message.escalationNeeded && (
          <div className="flex items-center gap-1 mt-1 text-amber-600 text-xs">
            <AlertTriangle className="w-3 h-3" />
            <span>Escalation recommended</span>
          </div>
        )}

        {/* Context Maintained */}
        {!isUser && message.contextMaintained && (
          <div className="flex items-center gap-1 mt-1 text-green-600 text-xs">
            <CheckCircle className="w-3 h-3" />
            <span>Context maintained</span>
          </div>
        )}

        <span className="text-xs text-gray-500 mt-0.5">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  )
}

// Component: Welcome Message
function WelcomeMessage({ onTopicClick }: { onTopicClick: (topic: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-4">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
          <MessageSquare className="w-8 h-8 text-blue-600" />
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Support Chat</h1>
        <p className="text-gray-600 text-sm lg:text-base max-w-md mx-auto">
          Hello! How can we help you today? Click on a topic below or type your question.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-2xl">
        {SUGGESTED_TOPICS.map((topic) => (
          <Button
            key={topic}
            variant="outline"
            className="text-sm h-auto py-3 px-2 text-center hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-colors"
            onClick={() => onTopicClick(topic)}
          >
            {topic}
          </Button>
        ))}
      </div>
    </div>
  )
}

// Component: Chat History Sidebar
function ChatHistorySidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
}: {
  sessions: ChatSession[]
  activeSessionId: string | null
  onSelectSession: (id: string) => void
  onNewChat: () => void
  onDeleteSession: (id: string) => void
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const filteredSessions = sessions.filter((session) =>
    session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    session.messages.some((msg) => msg.content.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-20 left-4 z-40 bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700"
      >
        <History className="w-5 h-5" />
      </button>

      {/* Sidebar */}
      <div
        className={cn(
          'fixed lg:static top-0 left-0 h-screen w-64 bg-gray-50 border-r border-gray-200 flex flex-col z-50 transition-transform duration-300 lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Chat History</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <Button
            onClick={onNewChat}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm gap-2"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search conversations..."
              className="pl-8 h-9 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Sessions List */}
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {filteredSessions.length === 0 ? (
              <p className="text-sm text-gray-500 px-2 py-4 text-center">No conversations yet</p>
            ) : (
              filteredSessions.map((session) => (
                <div key={session.id} className="group flex items-stretch rounded-lg overflow-hidden">
                  <button
                    onClick={() => {
                      onSelectSession(session.id)
                      setIsOpen(false)
                    }}
                    className={cn(
                      'flex-1 text-left px-3 py-2 text-xs hover:bg-gray-200 transition-colors',
                      activeSessionId === session.id ? 'bg-blue-100' : ''
                    )}
                  >
                    <div className="font-medium text-gray-900 truncate">{session.title}</div>
                    <div className="text-gray-600 truncate">
                      {session.messages[session.messages.length - 1]?.content.substring(0, 40)}...
                    </div>
                    <div className="text-gray-500 text-xs mt-1">
                      {session.messages.length} messages
                    </div>
                  </button>
                  <button
                    onClick={() => onDeleteSession(session.id)}
                    className="opacity-0 group-hover:opacity-100 px-2 py-2 text-gray-400 hover:text-red-600 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

// Main Chat Application
export default function ChatApp() {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Load sessions from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('chatSessions')
    if (saved) {
      const parsedSessions = JSON.parse(saved).map((s: any) => ({
        ...s,
        createdAt: new Date(s.createdAt),
        updatedAt: new Date(s.updatedAt),
        messages: s.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })),
      }))
      setSessions(parsedSessions)
    }
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isLoading])

  // Load messages from active session
  useEffect(() => {
    if (activeSessionId) {
      const session = sessions.find((s) => s.id === activeSessionId)
      if (session) {
        setMessages(session.messages)
      }
    } else {
      setMessages([])
    }
  }, [activeSessionId, sessions])

  // Save sessions to localStorage
  useEffect(() => {
    localStorage.setItem('chatSessions', JSON.stringify(sessions))
  }, [sessions])

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setSessions([newSession, ...sessions])
    setActiveSessionId(newSession.id)
    setMessages([])
  }

  const deleteSession = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id))
    if (activeSessionId === id) {
      setActiveSessionId(null)
      setMessages([])
    }
  }

  const sendMessage = async (text: string) => {
    if (!text.trim()) return

    // Create new session if none exists
    if (!activeSessionId) {
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title: text.substring(0, 50),
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      setSessions([newSession, ...sessions])
      setActiveSessionId(newSession.id)
    }

    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: text,
      timestamp: new Date(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInputValue('')
    setIsLoading(true)

    try {
      // Call agent API
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          agent_id: AGENT_ID,
          user_id: 'user-123',
          session_id: activeSessionId,
        }),
      })

      const data = await response.json()

      let agentMessage: ChatMessage

      if (data.success && data.response) {
        // Handle structured JSON response
        const agentResponse = data.response as AgentResponse
        agentMessage = {
          id: `agent-${Date.now()}`,
          type: 'agent',
          content: agentResponse.result?.message || 'I apologize, but I was unable to process your request. Please try again.',
          sources: agentResponse.result?.sources,
          contextMaintained: agentResponse.result?.context_maintained,
          escalationNeeded: agentResponse.result?.escalation_needed,
          timestamp: new Date(),
        }
      } else if (data.raw_response) {
        // Fallback to raw text response
        agentMessage = {
          id: `agent-${Date.now()}`,
          type: 'agent',
          content: data.raw_response,
          timestamp: new Date(),
        }
      } else {
        agentMessage = {
          id: `agent-${Date.now()}`,
          type: 'agent',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
        }
      }

      const finalMessages = [...updatedMessages, agentMessage]
      setMessages(finalMessages)

      // Update session
      setSessions(
        sessions.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: finalMessages,
              updatedAt: new Date(),
              title: s.title === 'New Chat' ? text.substring(0, 50) : s.title,
            }
          }
          return s
        })
      )
    } catch (error) {
      console.error('Error calling agent:', error)
      const errorMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        type: 'agent',
        content: 'Sorry, I encountered a network error. Please try again.',
        timestamp: new Date(),
      }
      const finalMessages = [...updatedMessages, errorMessage]
      setMessages(finalMessages)
    } finally {
      setIsLoading(false)
    }
  }

  const clearChat = () => {
    if (activeSessionId) {
      setSessions(sessions.map((s) => (s.id === activeSessionId ? { ...s, messages: [] } : s)))
      setMessages([])
    }
  }

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-4 right-4 z-30 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        title="Open Chat"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    )
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Chat History Sidebar */}
      <ChatHistorySidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewChat={createNewSession}
        onDeleteSession={deleteSession}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-screen">
        {/* Header */}
        <div className="border-b border-gray-200 bg-white px-4 lg:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Support Chat</h1>
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearChat}
                className="text-gray-600 hover:text-gray-900 gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Clear</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(true)}
              className="text-gray-600 hover:text-gray-900"
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={createNewSession}
              className="text-gray-600 hover:text-gray-900"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 bg-white">
          <div className="max-w-4xl mx-auto w-full p-4 lg:p-6">
            {messages.length === 0 ? (
              <WelcomeMessage onTopicClick={sendMessage} />
            ) : (
              <div className="space-y-2">
                {messages.map((message) => (
                  <ChatBubble key={message.id} message={message} />
                ))}
                {isLoading && <TypingIndicator />}
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-gray-200 bg-white px-4 lg:px-6 py-4">
          <div className="max-w-4xl mx-auto flex gap-3">
            <Input
              placeholder="Type your message... (max 500 characters)"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value.substring(0, 500))}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage(inputValue)
                }
              }}
              disabled={isLoading}
              className="text-sm h-10"
            />
            <Button
              onClick={() => sendMessage(inputValue)}
              disabled={isLoading || !inputValue.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2 px-4"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Send</span>
            </Button>
          </div>
          <div className="text-xs text-gray-500 mt-2">
            {inputValue.length}/500
          </div>
        </div>
      </div>
    </div>
  )
}
