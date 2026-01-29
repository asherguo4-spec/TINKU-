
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
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
        <div className="w-16 h-16 mb-8 bg-blue-600/10 rounded-[2rem] flex items-center justify-center">
           <div className="text-2xl font-black bg-gradient-to-br from-cyan-400 to-blue-600 bg-clip-text text-transparent">TK</div>
        </div>
        <h2 className="text-xl font-bold text-slate-100 mb-3 tracking-tight">空谷幽兰，静候君音</h2>
        <p className="text-sm text-slate-500 max-w-[240px] leading-relaxed">
          我是倾谷 v1.5.0。<br/>你可以问我任何问题，或者只是单纯地聊聊。
        </p>
        <div className="flex flex-wrap justify-center gap-2 mt-12">
          {['写段晚安语', '制定健身计划', '翻译一段话'].map(p => (
            <div key={p} className="px-4 py-2.5 rounded-full border border-white/5 bg-white/5 text-xs text-slate-400 active:scale-95 transition-all">
              {p}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto chat-scrollbar px-4 pt-4 pb-24 space-y-6">
      <div className="max-w-2xl mx-auto space-y-5">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-message`}>
            <div className={`max-w-[88%] px-4 py-3 rounded-2xl text-[15px] leading-relaxed tracking-wide shadow-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-slate-800 text-slate-200 border border-white/5 rounded-tl-none'
            }`}>
              <div className="whitespace-pre-wrap break-words">{msg.content}</div>
              <div className={`text-[9px] mt-1 opacity-40 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/50 border border-white/5 rounded-2xl rounded-tl-none px-4 py-3 flex space-x-1.5 items-center">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatArea;
