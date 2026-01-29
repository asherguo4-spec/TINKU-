
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fadeIn">
        <div className="w-14 h-14 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-6">
           <span className="text-xl font-bold text-blue-400">谷</span>
        </div>
        <h2 className="text-lg font-bold text-white mb-2 tracking-wide">欢迎来到倾谷</h2>
        <p className="text-sm text-slate-500 max-w-[200px] leading-relaxed">
          TINKU v1.4.0 已连接倾谷 (Qinggu)<br/>在此处开启智慧对话
        </p>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-6 pb-32 space-y-4">
      <div className="max-w-xl mx-auto space-y-5">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`message-bubble px-4 py-3 rounded-2xl text-[15px] leading-relaxed tracking-tight ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-sm' 
                : 'bg-[#1a1a1a] text-slate-200 border border-white/5 rounded-tl-sm'
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex space-x-1.5 h-4 items-center">
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatArea;
