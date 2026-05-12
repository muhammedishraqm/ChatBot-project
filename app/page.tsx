'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Plus, MessageSquare, User, Bot, Trash2, Sparkles, Layout, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Session {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export default function ChatPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize sessions from localStorage
  useEffect(() => {
    const savedSessions = localStorage.getItem('chat-sessions');
    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      if (parsed.length > 0) {
        setCurrentSessionId(parsed[0].id);
        setMessages(parsed[0].messages);
      } else {
        createNewSession();
      }
    } else {
      createNewSession();
    }
  }, []);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('chat-sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  // Update messages in current session
  useEffect(() => {
    if (currentSessionId) {
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId ? { ...s, messages } : s
      ));
    }
  }, [messages, currentSessionId]);

  const createNewSession = () => {
    const newSession: Session = {
      id: Date.now().toString(),
      title: 'New Session',
      messages: [{ role: 'assistant', content: "A new session has been initialized. How may I assist you?" }],
      createdAt: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setMessages(newSession.messages);
  };

  const switchSession = (id: string) => {
    const session = sessions.find(s => s.id === id);
    if (session) {
      setCurrentSessionId(id);
      setMessages(session.messages);
    }
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updatedSessions = sessions.filter(s => s.id !== id);
    setSessions(updatedSessions);
    if (currentSessionId === id) {
      if (updatedSessions.length > 0) {
        switchSession(updatedSessions[0].id);
      } else {
        createNewSession();
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    
    // Update title if it's the first user message
    if (messages.length === 1 && messages[0].role === 'assistant') {
      const newTitle = input.slice(0, 30) + (input.length > 30 ? '...' : '');
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId ? { ...s, title: newTitle } : s
      ));
    }

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content }))
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      if (reader) {
        let isFirstChunk = true;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value, { stream: true });
          assistantContent += chunk;
          
          if (isFirstChunk) {
            setMessages(prev => [...prev, { role: 'assistant', content: assistantContent }]);
            isFirstChunk = false;
          } else {
            setMessages(prev => {
              const updated = [...prev];
              updated[updated.length - 1].content = assistantContent;
              return updated;
            });
          }
        }
      }

    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: "The service is temporarily unavailable. Please verify your connection or try again shortly." }]);
    } finally {
      setIsLoading(false);
    }

  };


  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="main-container">
      {/* Sidebar - Premium Design */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
          <div style={{ background: '#1e293b', padding: '8px', borderRadius: '10px', color: 'white' }}>
            <Sparkles size={20} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.25rem', color: '#1e293b' }}>Infinity</span>
        </div>

        <button className="new-chat-btn" onClick={createNewSession}>
          <Plus size={18} />
          <span>New Session</span>
        </button>

        <div style={{ flex: 1, overflowY: 'auto', marginTop: '2rem' }}>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', paddingLeft: '0.5rem', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1rem' }}>HISTORY</div>
          {sessions.map(session => (
            <div 
              key={session.id} 
              className={`sidebar-item ${currentSessionId === session.id ? 'active' : ''}`}
              onClick={() => switchSession(session.id)}
            >
              <MessageSquare size={16} />
              <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{session.title}</span>
              {sessions.length > 1 && (
                <Trash2 
                  size={14} 
                  className="delete-icon" 
                  onClick={(e) => deleteSession(e, session.id)}
                  style={{ opacity: 0.5 }}
                />
              )}
            </div>
          ))}
        </div>


        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="sidebar-item">
            <Settings size={16} />
            <span>Preferences</span>
          </div>
          <div className="sidebar-item" style={{ color: '#ef4444' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0.75rem', marginTop: '0.5rem' }}>
            <div className="avatar user" style={{ width: '32px', height: '32px', borderRadius: '8px' }}>
              <User size={18} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>Premium User</span>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Pro Plan</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-area">
        <header className="header">
          <div className="logo">Anti-Chat <span style={{ fontWeight: 300 }}>Pro</span></div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div style={{ background: '#f3f4f6', padding: '8px', borderRadius: '10px', color: '#6b7280', cursor: 'pointer' }}>
              <Layout size={18} />
            </div>
            <div
              style={{ background: '#fef2f2', padding: '8px', borderRadius: '10px', color: '#ef4444', cursor: 'pointer' }}
              onClick={() => setMessages([{ role: 'assistant', content: "A new session has been initialized. How may I assist you?" }])}
            >
              <Trash2 size={18} />
            </div>
          </div>
        </header>

        <section className="messages-container">
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                className={`message-wrapper ${msg.role === 'assistant' ? 'bot-message' : ''}`}
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="message-content">
                  <div className={`avatar ${msg.role === 'user' ? 'user' : 'bot'}`}>
                    {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                  </div>
                  <div className="text-wrapper">
                    <div style={{ fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {msg.role === 'user' ? 'Client' : 'Intelligence'}
                    </div>
                    <div className="text">{msg.content}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && messages[messages.length - 1]?.role === 'user' && (
            <motion.div
              className="message-wrapper bot-message"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="message-content">
                <div className="avatar bot">
                  <Bot size={20} />
                </div>
                <div className="text-wrapper">
                  <div style={{ fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Intelligence
                  </div>
                  <div className="text" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, times: [0, 0.5, 1] }} style={{ width: 4, height: 4, borderRadius: '50%', background: '#6366f1' }} />
                    <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2, times: [0, 0.5, 1] }} style={{ width: 4, height: 4, borderRadius: '50%', background: '#6366f1' }} />
                    <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4, times: [0, 0.5, 1] }} style={{ width: 4, height: 4, borderRadius: '50%', background: '#6366f1' }} />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </section>

        <footer className="input-container">
          <form className="input-wrapper" onSubmit={handleSubmit}>
            <textarea
              placeholder="Ask anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            <button
              type="submit"
              className="send-btn"
              disabled={!input.trim() || isLoading}
            >
              <Send size={18} />
            </button>
          </form>
        </footer>
      </main>

      <style jsx>{`
        .text-wrapper {
          flex: 1;
        }
      `}</style>
    </div>
  );
}
