
import React from 'react';
import { ChatSession } from '../types';
import { IconPlus, IconMessage, IconTrash } from './Icons';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessions, 
  currentSessionId, 
  onSelectSession, 
  onNewChat,
  onDeleteSession,
  isOpen,
  onClose
}) => {
  return (
    <>
      {/* 遮罩层 */}
      <div 
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* 侧边抽屉 */}
      <div className={`fixed inset-y-0 left-0 z-50 w-[280px] bg-[#0d1324] border-r border-white/5 transform transition-transform duration-300 ease-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
        <div className="p-5 safe-area-top">
          <button 
            onClick={() => { onNewChat(); onClose(); }}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 active:bg-blue-700 text-white py-3.5 rounded-2xl shadow-lg shadow-blue-900/40 transition-all font-bold text-sm"
          >
            <IconPlus />
            <span>开启新对话</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto chat-scrollbar px-4 space-y-2">
          <div className="text-[10px] font-bold text-slate-500 px-2 py-3 uppercase tracking-[0.2em]">对话历史</div>
          {sessions.map((session) => (
            <div
              key={session.id}
              onClick={() => { onSelectSession(session.id); onClose(); }}
              className={`group relative flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all ${
                currentSessionId === session.id 
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20' 
                  : 'text-slate-400 active:bg-white/5'
              }`}
            >
              <IconMessage />
              <span className="flex-1 truncate text-xs font-medium">{session.title}</span>
              <button
                onClick={(e) => onDeleteSession(session.id, e)}
                className="p-2 text-slate-600 active:text-red-400 transition-all"
              >
                <IconTrash />
              </button>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="py-20 text-center opacity-30">
              <p className="text-xs">虚席以待</p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-white/5 safe-area-bottom">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-sm font-black text-white">
              TK
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-200">倾谷 Qinggu</span>
              <span className="text-[9px] text-slate-500 font-bold tracking-widest uppercase">Mobile v1.5.0</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
