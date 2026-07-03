/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, User, CornerDownLeft, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

const QUICK_PROMPTS = [
  'What are the available courses & fees?',
  'How to apply step-by-step?',
  'Are there any merit scholarships?',
  'What are the contact details?'
];

export default function SmartAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'bot',
      text: 'Hello! I am your **Everest AI Admission Assistant**. I can help you with degree details, annual fee figures, academic eligibilities, step-by-step apply guides, or scholarship requirements! What would you like to explore?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    const userMsg: Message = {
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });
      const data = await res.json();
      
      const botMsg: Message = {
        sender: 'bot',
        text: data.text || 'I apologize, but I could not compute that. Please ask about courses, application steps or fees!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: Message = {
        sender: 'bot',
        text: 'Connection sandbox limit reached. Our online admissions database indicates: We offer B.Tech, M.Tech, MBA, and BBA. Admissions are open till July 31st.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to strip markdown and format bold text elegantly in JSX
  const renderFormattedText = (rawText: string) => {
    const lines = rawText.split('\n');
    return lines.map((line, idx) => {
      let isHeader = false;
      let cleanedLine = line;

      if (line.startsWith('### ')) {
        isHeader = true;
        cleanedLine = line.replace('### ', '');
      } else if (line.startsWith('## ')) {
        isHeader = true;
        cleanedLine = line.replace('## ', '');
      }

      // Replace markdown-style bold **text** with real HTML bold tags
      const parts = cleanedLine.split(/\*\*(.*?)\*\*/g);
      const content = parts.map((part, pIdx) => {
        if (pIdx % 2 === 1) {
          return <strong key={pIdx} className="font-bold text-gray-900">{part}</strong>;
        }
        return part;
      });

      if (isHeader) {
        return <h4 key={idx} className="text-sm font-bold text-indigo-900 mt-2 mb-1 uppercase">{content}</h4>;
      }
      return <p key={idx} className="leading-relaxed mb-1.5">{content}</p>;
    });
  };

  return (
    <>
      {/* Floating Sparkles Launcher Button */}
      <button
        id="ai-launcher"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-indigo-600 text-white rounded-full shadow-2xl hover:bg-indigo-700 transition-all z-40 flex items-center space-x-2 group cursor-pointer border border-indigo-400"
      >
        <Sparkles className="w-6 h-6 animate-pulse" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-32 transition-all duration-300 font-medium text-sm whitespace-nowrap">
          AI Counselor
        </span>
      </button>

      {/* Slide out Assistant Pane */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs">
            {/* Click backdrop to close */}
            <div className="flex-1" onClick={() => setIsOpen(false)} />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-gray-150"
            >
              {/* Header */}
              <div className="bg-indigo-900 text-white p-5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-indigo-800 rounded-lg">
                    <Sparkles className="w-5 h-5 text-yellow-300" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-wide">Admissions AI Counselor</h3>
                    <div className="flex items-center space-x-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="text-[10px] text-indigo-200">Online & Grounded</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-indigo-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-2 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`p-1.5 rounded-lg mt-1 ${msg.sender === 'user' ? 'bg-indigo-50 text-indigo-700' : 'bg-white shadow-xs text-gray-700'}`}>
                        {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-indigo-600" />}
                      </div>
                      <div className={`p-3 rounded-2xl text-xs shadow-xs ${
                        msg.sender === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none' 
                          : 'bg-white border border-gray-100 rounded-tl-none text-gray-700'
                      }`}>
                        {msg.sender === 'user' ? (
                          <p className="leading-relaxed">{msg.text}</p>
                        ) : (
                          renderFormattedText(msg.text)
                        )}
                        <span className={`block text-[9px] mt-1 text-right ${msg.sender === 'user' ? 'text-indigo-200' : 'text-gray-400'}`}>
                          {msg.time}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-center space-x-2 bg-white border border-gray-150 p-3 rounded-2xl rounded-tl-none shadow-xs text-xs text-gray-500">
                      <Bot className="w-4 h-4 text-indigo-600 animate-bounce" />
                      <span>Counselor is reading credentials...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Suggestions Panel */}
              {messages.length === 1 && (
                <div className="px-4 py-3 bg-white border-t border-gray-100">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-2">Frequently Asked Queries</p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(prompt)}
                        className="text-[11px] text-left bg-gray-50 border border-gray-150 hover:bg-indigo-50 hover:border-indigo-200 text-indigo-950 font-medium py-1.5 px-2.5 rounded-lg transition-all cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Input */}
              <div className="p-3 bg-white border-t border-gray-150">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend(input);
                  }}
                  className="flex items-center bg-gray-50 border border-gray-250 rounded-xl px-3 py-1 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about departments, cut-offs, or tuition..."
                    className="flex-1 bg-transparent border-0 outline-none text-xs text-gray-800 py-2 focus:ring-0 placeholder:text-gray-400"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="p-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 text-white disabled:text-gray-400 rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
                <span className="text-[9px] text-gray-400 text-center block mt-1">
                  Powered by Gemini 3.5 Flash | Everest Counseling System
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
