'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Plus, MessageSquare, User, Bot, Trash2, Sparkles, Layout, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Welcome to Anti-Chat AI. I'm your premium assistant powered by Meta Llama 3.1. How can I facilitate your tasks today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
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

        <button className="new-chat-btn" onClick={() => setMessages([{ role: 'assistant', content: "A new session has been initialized. How may I assist you?" }])}>
          <Plus size={18} />
          <span>New Session</span>
        </button>

        <div style={{ flex: 1, overflowY: 'auto', marginTop: '2rem' }}>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', paddingLeft: '0.5rem', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1rem' }}>HISTORY</div>
          <div className="sidebar-item active">
            <MessageSquare size={16} />
            <span>Active Inquiry</span>
          </div>
          <div className="sidebar-item">
            <MessageSquare size={16} />
            <span>Product Strategy</span>
          </div>
          <div className="sidebar-item">
            <MessageSquare size={16} />
            <span>Code Review</span>
          </div>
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
              onClick={() => setMessages([{ role: 'assistant', content: "History cleared." }])}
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

          {isLoading && (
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
