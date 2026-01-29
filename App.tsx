
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import { AppState, ChatSession, Message } from './types';
import { IconSend, IconSidebar } from './components/Icons';
import { generateAIResponse } from './services/aiService';

const STORAGE_KEY = 'tinku_qinggu_mobile_v1.5';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Load fail", e);
      }
    }
    return {
      sessions: [],
      currentSessionId: null,
      isSidebarOpen: false,
      isLoading: false,
    };
  });

  const [input, setInput] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const handleNewChat = useCallback(() => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: '空谷新语',
      messages: [],
      createdAt: Date.now(),
    };
    setState(prev => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      currentSessionId: newSession.id,
      isSidebarOpen: false
    }));
  }, []);

  const handleSelectSession = (id: string) => {
    setState(prev => ({ ...prev, currentSessionId: id, isSidebarOpen: false }));
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setState(prev => ({
      ...prev,
      sessions: prev.sessions.filter(s => s.id !== id),
      currentSessionId: prev.currentSessionId === id ? null : prev.currentSessionId,
    }));
  };

  const currentSession = state.sessions.find(s => s.id === state.currentSessionId);

  const handleSendMessage = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || state.isLoading) return;

    let sessionId = state.currentSessionId;
    let sessions = [...state.sessions];

    if (!sessionId) {
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title: trimmedInput.slice(0, 12),
        messages: [],
        createdAt: Date.now(),
      };
      sessionId = newSession.id;
      sessions = [newSession, ...sessions];
    }

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmedInput,
      timestamp: Date.now(),
    };

    const updatedSessions = sessions.map(s => {
      if (s.id === sessionId) {
        return {
          ...s,
          title: s.messages.length === 0 ? trimmedInput.slice(0, 12) : s.title,
          messages: [...s.messages, userMsg]
        };
      }
      return s;
    });

    setState(prev => ({
      ...prev,
      sessions: updatedSessions,
      currentSessionId: sessionId,
      isLoading: true
    }));
    setInput('');

    try {
      const activeSession = updatedSessions.find(s => s.id === sessionId);
      if (!activeSession) return;

      const aiMsgId = `a-${Date.now()}`;
      let aiContent = "";

      await generateAIResponse(activeSession.messages, (chunk) => {
        aiContent += chunk;
        setState(prev => ({
          ...prev,
          sessions: prev.sessions.map(s => {
            if (s.id === sessionId) {
              const otherMsgs = s.messages.filter(m => m.id !== aiMsgId);
              return {
                ...s,
                messages: [
                  ...otherMsgs,
                  { id: aiMsgId, role: 'assistant', content: aiContent, timestamp: Date.now() }
                ]
              };
            }
            return s;
          })
        }));
      });
    } catch (error) {
      console.error(error);
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#020617] text-slate-100 overflow-hidden font-sans">
      <Sidebar 
        sessions={state.sessions}
        currentSessionId={state.currentSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        isOpen={state.isSidebarOpen}
        onClose={() => setState(prev => ({ ...prev, isSidebarOpen: false }))}
      />

      <main className="flex-1 flex flex-col relative h-full overflow-hidden">
        <header className="h-14 flex items-center justify-between px-4 border-b border-white/5 glass-dark z-20 safe-area-top">
          <button 
            onClick={() => setState(prev => ({ ...prev, isSidebarOpen: true }))}
            className="p-2 text-slate-400 active:scale-90 transition-all"
          >
            <IconSidebar />
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-sm font-black tracking-widest text-blue-400">TINKU</span>
            <span className="text-[8px] text-slate-600 font-bold uppercase tracking-tighter">Qinggu Agent v1.5</span>
          </div>
          
          <div className="w-10 flex justify-end">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          </div>
        </header>

        <ChatArea messages={currentSession?.messages || []} isLoading={state.isLoading} />

        <footer className="fixed bottom-0 left-0 right-0 p-3 glass-dark z-30 safe-area-bottom">
          <div className="max-w-2xl mx-auto flex items-end gap-2 bg-white/5 border border-white/10 rounded-3xl p-1.5 pl-4 shadow-xl transition-all focus-within:border-blue-500/50">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="聊点什么..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 placeholder:text-slate-600 resize-none max-h-32 min-h-[40px] py-2 text-sm leading-relaxed"
              rows={1}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || state.isLoading}
              className={`p-2.5 rounded-2xl transition-all ${
                input.trim() && !state.isLoading 
                  ? 'bg-blue-600 text-white shadow-lg active:scale-90' 
                  : 'bg-white/5 text-slate-700'
              }`}
            >
              <IconSend />
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
