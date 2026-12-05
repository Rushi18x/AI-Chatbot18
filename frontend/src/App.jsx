import ReactMarkdown from 'react-markdown'
import { Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Bot, Plus, Send, LogOut, MessageSquare, Sparkles, Menu, X, Sun, Moon, User, LoaderCircle } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const getToken = () => localStorage.getItem('nova_token')

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}), ...options.headers }
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || data.error || 'Something went wrong. Please try again.')
  return data
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nova_user')
    return saved ? JSON.parse(saved) : null
  })
  const [authMode, setAuthMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [messages, setMessages] = useState([])
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dark, setDark] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  useEffect(() => {
    if (user && getToken()) refreshConversations()
  }, [user])

  async function refreshConversations() {
    try { setConversations(await api('/api/chat/conversations')) } catch (e) { setError(e.message) }
  }

  async function submitAuth(e) {
    e.preventDefault(); setAuthError('')
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const result = await api(endpoint, { method: 'POST', body: JSON.stringify(form) })
      localStorage.setItem('nova_token', result.token)
      localStorage.setItem('nova_user', JSON.stringify({ name: result.name, email: result.email }))
      setUser({ name: result.name, email: result.email })
      setMessages([]); setActiveId(null)
    } catch (err) { setAuthError(err.message) }
  }

  function logout() {
    if (loading) return
    localStorage.removeItem('nova_token'); localStorage.removeItem('nova_user')
    setUser(null); setMessages([]); setConversations([]); setActiveId(null)
  }

  function newChat() {
    if (loading) return
    setMessages([]); setActiveId(null); setError('')
    if (window.innerWidth < 760) setSidebarOpen(false)
  }

  async function openConversation(id) {
    if (loading) return
    setError(''); setActiveId(id)
    try {
      const history = await api(`/api/chat/${id}`)
      setMessages(history)
      if (window.innerWidth < 760) setSidebarOpen(false)
    } catch (e) { setError(e.message) }
  }

  async function deleteConversation() {
    if (!activeId || loading) return
    if (!window.confirm('Delete this conversation permanently?')) return

    setLoading(true)
    setError('')

    try {
      await api(`/api/chat/${activeId}/delete`, {
        method: 'POST'
      })
      setActiveId(null)
      setMessages([])
      await refreshConversations()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function sendMessage(e) {
    e?.preventDefault()
    const text = input.trim()
    if (!text || loading) return
    setError('')
    setInput('')
    setMessages(prev => [...prev, { id: `temp-${Date.now()}`, role: 'user', content: text }, { id: 'typing', role: 'assistant', content: '', pending: true }])
    setLoading(true)
    try {
      const result = await api('/api/chat', { method: 'POST', body: JSON.stringify({ conversationId: activeId, message: text }) })
      setActiveId(result.conversationId)
      setMessages(prev => [...prev.filter(m => !m.pending && !String(m.id).startsWith('temp-')), result.userMessage, result.assistantMessage])
      await refreshConversations()
    } catch (err) {
      setMessages(prev => prev.filter(m => !m.pending && !String(m.id).startsWith('temp-')))
      setError(err.message)
      setInput(text)
    } finally { setLoading(false) }
  }

  if (!user || !getToken()) return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="brand-mark"><Bot size={25} /></div>
        <div className="eyebrow">YOUR PERSONAL AI</div>
        <h1>Meet <span>Nova.</span></h1>
        <p className="auth-sub">A simpler way to think, create and get things done.</p>
        <div className="auth-tabs">
          <button className={authMode === 'login' ? 'selected' : ''} onClick={() => { setAuthMode('login'); setAuthError('') }}>Log in</button>
          <button className={authMode === 'register' ? 'selected' : ''} onClick={() => { setAuthMode('register'); setAuthError('') }}>Create account</button>
        </div>
        <form onSubmit={submitAuth} className="auth-form">
          {authMode === 'register' && <label>Your name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Alex Morgan" /></label>}
          <label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input required minLength="6" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" /></label>
          {authError && <div className="error-box">{authError}</div>}
          <button className="primary-btn" type="submit">{authMode === 'login' ? 'Continue' : 'Create account'} <span>→</span></button>
        </form>
        <div className="auth-foot"><span className="status-dot" /> Secure sign-in powered by JWT</div>
      </div>
    </div>
  )

  return (
    <div className={`app-shell ${dark ? 'dark' : 'light'}`}>
      {sidebarOpen && <aside className="sidebar">
        <div className="side-top">
          <div className="brand"><div className="brand-mark small"><Bot size={19} /></div><span>nova<span className="brand-dot">.</span></span></div>
          <button className="icon-btn mobile-close" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>
        <button className="new-chat" onClick={newChat}><Plus size={17} /> New conversation</button>
        <div className="side-label">RECENT</div>
        <div className="conversation-list">
          {conversations.map(c => <button key={c.conversationId} className={`conversation ${activeId === c.conversationId ? 'active' : ''}`} onClick={() => openConversation(c.conversationId)}><MessageSquare size={15} /><span>{c.title}</span></button>)}
          {conversations.length === 0 && <div className="empty-history">Your conversations will appear here.</div>}
        </div>
        <div className="sidebar-bottom">
          <div className="profile"><div className="avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</div><div className="profile-info"><strong>{user.name}</strong><span>{user.email}</span></div><button className="icon-btn" title="Log out" onClick={logout}><LogOut size={16} /></button></div>
        </div>
      </aside>}
      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            {!sidebarOpen && <button className="icon-btn" onClick={() => setSidebarOpen(true)}><Menu size={19} /></button>}
            <span className="mobile-brand">nova<span className="brand-dot">.</span></span>
            <div className="model-pill"><span className="status-dot" /> AI Assistant</div>
          </div>
          <div className="top-actions">
            {activeId && <button
              className="icon-btn delete-chat"
              title="Delete conversation"
              disabled={loading}
              onClick={deleteConversation}>
              <Trash2 size={18} />
            </button>}<span className="top-greeting">A little clarity goes a long way.</span><button className="icon-btn" onClick={() => setDark(!dark)} title="Toggle theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button></div>
        </header>
        <section className="chat-area">
          {messages.length === 0 ? <div className="welcome">
            <div className="welcome-icon"><Sparkles size={24} /></div>
            <div className="eyebrow">A NEW WAY TO GET THINGS DONE</div>
            <h1>What can I help<br />you <span>figure out?</span></h1>
            <p>Ask anything. Explore ideas, solve problems, or just get started.</p>
            <div className="suggestions">
              {['Explain Java OOP concepts', 'Help me plan my day', 'Write a professional email', 'Give me creative project ideas'].map((s, i) => <button key={s} onClick={() => setInput(s)}><span>{['⌘', '◷', '✎', '✧'][i]}</span>{s}<b>↗</b></button>)}
            </div>
          </div> : <div className="messages">
            {messages.map((m, i) => <div className={`message-row ${m.role === 'user' ? 'user-row' : ''}`} key={m.id || i}>
              {m.role !== 'user' && <div className="message-avatar"><Bot size={17} /></div>}
              <div className={`message-bubble ${m.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                {m.pending ? <span className="typing"><i></i><i></i><i></i></span> : m.role === 'assistant'
                    ? <div className="markdown-content"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                    : m.content}
              </div>
              {m.role === 'user' && <div className="user-avatar"><User size={16} /></div>}
            </div>)}
            <div ref={bottomRef} />
          </div>}
          {error && <div className="error-inline">{error}</div>}
        </section>
        <footer className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }} placeholder="Message Nova..." rows="1" />
            <button className="send-btn" type="submit" disabled={!input.trim() || loading}>{loading ? <LoaderCircle className="spin" size={18} /> : <Send size={17} />}</button>
          </form>
          <div className="disclaimer">Nova can make mistakes. Check important information. <span>Built with care ✦</span></div>
        </footer>
      </main>
    </div>
  )
}
