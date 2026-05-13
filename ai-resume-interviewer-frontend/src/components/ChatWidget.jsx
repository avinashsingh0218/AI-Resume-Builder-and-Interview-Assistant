import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  X,
  Send,
  User,
  Minimize2,
  ChevronDown,
  RefreshCw,
  Sparkles,
  Paperclip,
  Loader2,
  Check,
  FileText
} from 'lucide-react';
import { sendChatMessage, uploadPdfForChat } from '../api/chatApi';
import { cn } from '../utils/cn';
import robotAvatar from '../assets/robot-avatar.png';

// ── Initial welcome message ──────────────────────────────────────────────────
const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    "Hi! 👋 I'm **CareerAI**, your intelligent career assistant.\n\nI can help you with:\n- 📄 Building ATS-optimized resumes\n- 🎤 Mock interview preparation\n- 💌 Cover letter writing\n- 💡 Career advice & strategy\n\nWhat would you like to work on today?",
  suggestions: ['How do I improve my ATS score?', 'Interview tips for developers', 'How to write a cover letter?'],
  timestamp: new Date().toISOString(),
};

// ── Markdown renderer config ─────────────────────────────────────────────────
const MarkdownMessage = ({ content }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
      // Paragraphs — remove default margins for tight chat bubble fit
      p: ({ children }) => <p className="mb-1.5 last:mb-0 leading-relaxed">{children}</p>,
      // Bold
      strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
      // Bullet lists
      ul: ({ children }) => <ul className="mt-1 mb-1.5 ml-3 space-y-0.5 list-disc list-outside">{children}</ul>,
      // Ordered lists
      ol: ({ children }) => <ol className="mt-1 mb-1.5 ml-3 space-y-0.5 list-decimal list-outside">{children}</ol>,
      li: ({ children }) => <li className="leading-relaxed">{children}</li>,
      // Inline code
      code: ({ inline, children }) =>
        inline ? (
          <code className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[11px] font-mono">
            {children}
          </code>
        ) : (
          <pre className="mt-2 p-3 rounded-lg bg-black/40 overflow-x-auto text-[11px] font-mono text-gray-300 border border-white/5">
            <code>{children}</code>
          </pre>
        ),
      // Headings
      h1: ({ children }) => <h1 className="text-sm font-bold text-white mt-2 mb-1">{children}</h1>,
      h2: ({ children }) => <h2 className="text-[13px] font-semibold text-white mt-2 mb-1">{children}</h2>,
      h3: ({ children }) => <h3 className="text-[12px] font-semibold text-indigo-300 mt-1.5 mb-0.5">{children}</h3>,
      // Horizontal rule
      hr: () => <hr className="my-2 border-white/10" />,
      // Block quote
      blockquote: ({ children }) => (
        <blockquote className="border-l-2 border-indigo-500/50 pl-3 my-1.5 text-gray-400 italic">
          {children}
        </blockquote>
      ),
    }}
  >
    {content}
  </ReactMarkdown>
);

// ── Main ChatWidget component ─────────────────────────────────────────────────
export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState(null);

  // New PDF Chat States
  const [isUploading, setIsUploading] = useState(false);
  const [indexedFile, setIndexedFile] = useState(null); // { name, count }

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-scroll to bottom when messages change
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
      setHasUnread(false);
    }
  }, [isOpen]);

  // ── PDF Upload Handler ────────────────────────────────────────────────────
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please upload a PDF file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File is too large. Max 5MB allowed.');
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadPdfForChat(file);
      setIndexedFile({ name: file.name, count: res.data.char_count });
      
      const systemMsg = {
        role: 'assistant',
        content: `✅ **"${file.name}"** uploaded and indexed! I've read the document and am ready to answer questions based on its content.`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, systemMsg]);
    } catch (err) {
      console.error('PDF Upload failed:', err);
      alert(err.response?.data?.detail || 'Failed to process PDF.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // ── Send message handler ──────────────────────────────────────────────────
  const handleSend = useCallback(async (messageText = null) => {
    const text = (messageText || input).trim();
    if (!text || isTyping) return;

    setLastFailedMessage(null);

    // Add user message immediately
    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Build conversation history for context (last 10 messages)
      const history = [...messages, userMsg]
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await sendChatMessage(text, history);

      const botMsg = {
        role: 'assistant',
        content: res.data.reply,
        suggestions: res.data.suggestions,
        timestamp: res.data.timestamp || new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMsg]);

      // Show unread badge if chat is closed
      if (!isOpen) setHasUnread(true);
    } catch (err) {
      console.error('Chat API error:', err);
      setLastFailedMessage(text);

      const detail = err.response?.data?.detail;
      const errorMessage = typeof detail === 'string' 
        ? detail 
        : typeof detail === 'object' 
          ? JSON.stringify(detail) 
          : 'I had trouble connecting. Please try again or click **Retry** below.';

      const errorMsg = {
        role: 'assistant',
        content: `⚠️ ${errorMessage}`,
        isError: true,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  }, [input, isTyping, messages, isOpen]);

  // Retry last failed message
  const handleRetry = useCallback(() => {
    if (!lastFailedMessage) return;
    // Remove last error message and re-send
    setMessages((prev) => prev.filter((m) => !m.isError));
    handleSend(lastFailedMessage);
  }, [lastFailedMessage, handleSend]);

  // ── Keyboard handler ─────────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Render a single message ───────────────────────────────────────────────
  const renderMessage = (msg, index) => {
    const isBot = msg.role === 'assistant';

    return (
      <div
        key={index}
        className={cn(
          'flex gap-2.5',
          'animate-fadeIn',
          isBot ? 'flex-row' : 'flex-row-reverse'
        )}
      >
        {/* Avatar */}
        {isBot ? (
          /* Robot image avatar for bot */
          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 mt-1 ring-1 ring-indigo-500/30 shadow-lg shadow-indigo-500/20">
            <img
              src={robotAvatar}
              alt="CareerAI"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          /* User avatar */
          <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1 bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
            <User className="w-3.5 h-3.5 text-white" />
          </div>
        )}

        {/* Message bubble */}
        <div className={cn('max-w-[80%] space-y-2', !isBot && 'items-end')}>
          <div
            className={cn(
              'px-3.5 py-2.5 rounded-2xl text-[13px]',
              isBot
                ? cn(
                    'bg-[#1a1a2e] text-gray-200 rounded-tl-md border border-[#2a2a40]',
                    msg.isError && 'border-red-500/30 bg-red-950/20'
                  )
                : 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-tr-md shadow-lg shadow-indigo-500/20'
            )}
          >
            {isBot ? (
              <MarkdownMessage content={msg.content} />
            ) : (
              <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
            )}
          </div>

          {/* Retry button on error */}
          {msg.isError && lastFailedMessage && (
            <button
              onClick={handleRetry}
              disabled={isTyping}
              className="flex items-center gap-1.5 text-[11px] font-medium text-red-400 hover:text-red-300 transition-colors ml-1"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          )}

          {/* Quick-reply suggestions */}
          {isBot && !msg.isError && msg.suggestions && msg.suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pl-1">
              {msg.suggestions.map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(suggestion)}
                  disabled={isTyping}
                  className="text-[11px] font-medium px-3 py-1.5 rounded-full
                    bg-indigo-500/10 text-indigo-400 border border-indigo-500/20
                    hover:bg-indigo-500/20 hover:border-indigo-500/40
                    transition-all duration-200 cursor-pointer
                    disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Timestamp */}
          {msg.timestamp && (
            <p className={cn('text-[9px] text-gray-600 px-1', !isBot && 'text-right')}>
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
      </div>
    );
  };

  // ── Typing indicator ──────────────────────────────────────────────────────
  const renderTypingIndicator = () => (
    <div className="flex gap-2.5 animate-fadeIn">
      <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 ring-1 ring-indigo-500/30">
        <img src={robotAvatar} alt="CareerAI thinking" className="w-full h-full object-cover" />
      </div>
      <div className="bg-[#1a1a2e] border border-[#2a2a40] px-4 py-3 rounded-2xl rounded-tl-md">
        <div className="flex gap-1.5 items-center">
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          <span className="ml-1.5 text-[10px] text-gray-500">CareerAI is thinking...</span>
        </div>
      </div>
    </div>
  );

  // ── Main Render ───────────────────────────────────────────────────────────
  return (
    <>
      {/* ─── Chat Window ──────────────────────────────────────────────── */}
      <div
        className={cn(
          'fixed bottom-24 right-6 z-50 w-[390px] flex flex-col',
          'bg-[#0d0d18] border border-[#1e1e35] rounded-2xl shadow-2xl shadow-black/50',
          'transition-all duration-300 origin-bottom-right',
          isOpen
            ? 'scale-100 opacity-100 translate-y-0 pointer-events-auto h-[580px]'
            : 'scale-90 opacity-0 translate-y-4 pointer-events-none h-[580px]'
        )}
      >
        {/* ── Header ────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1e1e35] bg-[#0f0f1c] rounded-t-2xl shrink-0">
          <div className="flex items-center gap-3">
            {/* Robot image in header */}
            <div className="relative">
              <div className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-indigo-500/30 shadow-lg shadow-indigo-500/20">
                <img src={robotAvatar} alt="CareerAI" className="w-full h-full object-cover" />
              </div>
              {/* Online indicator */}
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0f0f1c]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                CareerAI
                <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/20">
                  GPT-4
                </span>
              </h3>
              <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                Online — ready to help
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all"
              title="Minimize"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/5 transition-all"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Messages Area ──────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth">
          {messages.map((msg, i) => renderMessage(msg, i))}
          {isTyping && renderTypingIndicator()}
          <div ref={messagesEndRef} />
        </div>

        {/* ── Active PDF Badge ───────────────────────────────────────── */}
        {indexedFile && (
          <div className="px-4 py-2 bg-indigo-500/10 border-t border-[#1e1e35] flex items-center justify-between animate-in slide-in-from-bottom-2">
            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[10px] font-bold text-indigo-300 truncate max-w-[200px]">
                Chatting with: {indexedFile.name}
              </span>
            </div>
            <button 
              onClick={() => setIndexedFile(null)}
              className="text-[10px] font-bold text-gray-500 hover:text-red-400 transition-colors"
            >
              Clear
            </button>
          </div>
        )}

        {/* ── Input Area ────────────────────────────────────────────── */}
        <div className="px-4 py-3 border-t border-[#1e1e35] bg-[#0b0b16] rounded-b-2xl shrink-0">
          <div className="flex items-center gap-2 bg-[#14142a] border border-[#252545] rounded-xl px-3 py-1 focus-within:border-indigo-500/40 transition-colors duration-200">
            
            {/* PDF Upload Button */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".pdf"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isTyping}
              className={cn(
                "p-2 rounded-lg hover:bg-white/5 transition-all shrink-0",
                isUploading ? "text-indigo-400" : "text-gray-500 hover:text-indigo-400"
              )}
              title="Upload PDF for analysis"
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : indexedFile ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Paperclip className="w-4 h-4" />
              )}
            </button>

            <input
              ref={inputRef}
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={indexedFile ? "Ask about this PDF..." : "Ask me anything about your career..."}
              disabled={isTyping || isUploading}
              className="flex-1 bg-transparent outline-none text-[13px] text-white placeholder-gray-500 py-2.5 disabled:opacity-50"
            />
            <button
              id="chat-send-btn"
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className={cn(
                'p-2 rounded-lg transition-all duration-200 shrink-0',
                input.trim() && !isTyping
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 scale-100'
                  : 'text-gray-600 scale-95'
              )}
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[9px] text-gray-600 text-center mt-2 font-medium flex items-center justify-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            Powered by Azure OpenAI GPT-4 · AI may make mistakes
          </p>
        </div>
      </div>

      {/* ─── Floating Toggle Button ──────────────────────────────────── */}
      <button
        id="chat-toggle-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full',
          'flex items-center justify-center overflow-hidden',
          'shadow-2xl transition-all duration-300 group',
          isOpen
            ? 'bg-[#1a1a2e] border border-[#2a2a40] hover:bg-[#222240]'
            : 'bg-gradient-to-br from-indigo-600 to-purple-700 hover:from-indigo-500 hover:to-purple-600 hover:scale-110 active:scale-95'
        )}
        title={isOpen ? 'Close CareerAI' : 'Open CareerAI Assistant'}
      >
        {isOpen ? (
          <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
        ) : (
          <>
            {/* Robot avatar in floating button */}
            <img
              src={robotAvatar}
              alt="CareerAI"
              className="w-10 h-10 object-cover rounded-full"
            />
            {/* Unread badge */}
            {hasUnread && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce shadow-lg">
                !
              </span>
            )}
          </>
        )}
      </button>

      {/* ─── Keyframe animations ─────────────────────────────────────── */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.25s ease-out forwards; }
      `}</style>
    </>
  );
}
