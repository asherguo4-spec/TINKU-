
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import { AppState, ChatSession, Message } from './types';
import { IconSend, IconSidebar, IconPlus } from './components/Icons';
import { generateAIResponse } from './services/aiService';

const STORAGE_KEY = 'tinku_qinggu_mobile_v1.4';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...parsed, isSidebarOpen: false, isLoading: false };
      } catch (e) { console.error(e); }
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
      title: '新对话',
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

  const currentSession = state.sessions.find(s => s.id === state.currentSessionId);

  const handleSendMessage = async () => {
    const text = input.trim();
    if (!text || state.isLoading) return;

    let sessionId = state.currentSessionId;
    let sessions = [...state.sessions];

    if (!sessionId) {
      const newS: ChatSession = { id: Date.now().toString(), title: text.slice(0, 12), messages: [], createdAt: Date.now() };
      sessionId = newS.id;
      sessions = [newS, ...sessions];
    }

    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', content: text, timestamp: Date.now() };

    setState(prev => ({
      ...prev,
      sessions: sessions.map(s => s.id === sessionId ? { 
        ...s, 
        messages: [...s.messages, userMsg], 
        title: s.messages.length === 0 ? text.slice(0, 12) : s.title 
      } : s),
      currentSessionId: sessionId,
      isLoading: true
    }));
    setInput('');

    try {
      const activeSession = state.sessions.find(s => s.id === (sessionId as string)) || sessions[0];
      const aiMsgId = `a-${Date.now()}`;
      let aiContent = "";

      await generateAIResponse([...activeSession.messages, userMsg], (chunk) => {
        aiContent += chunk;
        setState(prev => ({
          ...prev,
          sessions: prev.sessions.map(s => s.id === sessionId ? {
            ...s,
            messages: [
              ...s.messages.filter(m => m.id !== aiMsgId),
              { id: aiMsgId, role: 'assistant', content: aiContent, timestamp: Date.now() }
            ]
          } : s)
        }));
      });
    } catch (e) {
      console.error(e);
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#050505] text-white overflow-hidden select-none">
      <Sidebar 
        sessions={state.sessions}
        currentSessionId={state.currentSessionId}
        onSelectSession={(id) => setState(prev => ({ ...prev, currentSessionId: id, isSidebarOpen: false }))}
        onNewChat={handleNewChat}
        onDeleteSession={(id, e) => {
          e.stopPropagation();
          setState(prev => ({ ...prev, sessions: prev.sessions.filter(s => s.id !== id), currentSessionId: prev.currentSessionId === id ? null : prev.currentSessionId }));
        }}
        isOpen={state.isSidebarOpen}
        onClose={() => setState(prev => ({ ...prev, isSidebarOpen: false }))}
      />

      <main className="flex-1 flex flex-col relative h-full">
        <header className="h-14 flex items-center justify-between px-4 ios-blur border-b border-white/5 z-20 safe-pt">
          <button onClick={() => setState(prev => ({ ...prev, isSidebarOpen: true }))} className="p-2 -ml-2 text-slate-400 active:opacity-50">
            <IconSidebar />
          </button>
          <div className="font-bold tracking-tight text-sm">倾谷 <span className="text-blue-500">TINKU</span></div>
          <button onClick={handleNewChat} className="p-2 -mr-2 text-slate-400 active:opacity-50">
            <IconPlus />
          </button>
        </header>

        <ChatArea messages={currentSession?.messages || []} isLoading={state.isLoading} />

        <footer className="absolute bottom-0 left-0 right-0 ios-blur px-4 pt-3 pb-8 z-30 border-t border-white/5">
          <div className="max-w-2xl mx-auto flex items-end gap-2 bg-white/5 rounded-2xl p-1 px-3 border border-white/10">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="对倾谷说..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-slate-600 resize-none py-3 text-[16px] max-h-32 min-h-[44px]"
              rows={1}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || state.isLoading}
              className={`mb-1 p-2 rounded-xl transition-all ${
                input.trim() && !state.isLoading ? 'text-blue-500 scale-110' : 'text-slate-700'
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
