import { useState, useRef, useEffect } from 'react';
import { getGeminiClient } from '../lib/gemini';
import { Send, Mic, Loader2, Volume2, Square, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  imageUrl?: string;
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', content: "Hi! I'm your AI Tutor. What would you like to learn today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = getGeminiClient();
      
      // Build conversation history
      const history = messages.map(m => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`).join('\n');
      const prompt = `You are a helpful, encouraging, and clear AI tutor for students. Explain concepts simply.
      CRITICAL: Do not use any '#' symbols or markdown hashes for headings in your response. Use plain text, bullet points, or numbered lists only.
      
Conversation History:
${history}
Student: ${text}
Tutor:`;

      // 1. Generate text response
      const aiPromise = ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      // 2. Fetch relevant image from Wikipedia API
      const fetchWikiPromise = async () => {
        try {
          const keywordRes = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Extract the single most important main subject noun from this question for a Wikipedia image search. Return ONLY the noun, nothing else. If it's a greeting or generic statement, return "NONE". Question: ${text}`
          });
          const keyword = keywordRes.text?.trim() || '';
          
          if (keyword && keyword !== 'NONE') {
            const wikiRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(keyword)}&gsrlimit=1&prop=pageimages&pithumbsize=400&format=json&origin=*`);
            const wikiData = await wikiRes.json();
            const pages = wikiData.query?.pages;
            if (pages) {
              const pageId = Object.keys(pages)[0];
              return pages[pageId].thumbnail?.source || null;
            }
          }
          return null;
        } catch (e) {
          console.error("Wiki fetch failed", e);
          return null;
        }
      };

      const [response, fetchedImageUrl] = await Promise.all([aiPromise, fetchWikiPromise()]);

      const modelMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        content: response.text || 'Sorry, I could not generate a response.',
        imageUrl: fetchedImageUrl || undefined
      };
      
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Web Speech API for Voice Input
  const toggleListen = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support speech recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  // Text to Speech
  const readAloud = (text: string) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-32">
        {messages.map((msg) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-blue-900 text-amber-400 font-medium rounded-br-none' 
                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              
              {msg.imageUrl && (
                <div className="mt-3 rounded-xl overflow-hidden border border-slate-100 shadow-sm relative group">
                  <img src={msg.imageUrl} alt="Reference" className="w-full h-auto object-contain bg-slate-50" referrerPolicy="no-referrer" />
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold text-slate-500 flex items-center gap-1 shadow-sm">
                    <ImageIcon size={12} />
                    Reference
                  </div>
                </div>
              )}

              {msg.role === 'model' && (
                <button 
                  onClick={() => readAloud(msg.content)}
                  className="mt-3 text-slate-400 hover:text-blue-900 transition-colors flex items-center gap-1 text-xs font-bold"
                >
                  {isSpeaking ? <Square fill="currentColor" size={14} /> : <Volume2 size={14} />}
                  {isSpeaking ? 'Stop' : 'Listen'}
                </button>
              )}
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-900" />
              <span className="text-sm text-slate-500 font-medium">Thinking & Fetching Image...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-slate-200 p-4 pb-safe">
        <div className="flex items-center gap-2 max-w-3xl mx-auto">
          <button 
            onClick={toggleListen}
            className={`p-3 rounded-full shrink-0 transition-colors ${
              isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Mic size={20} />
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question..."
            className="flex-1 bg-slate-100 border-none rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-blue-900 outline-none"
          />
          
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="p-3 bg-blue-900 text-amber-400 rounded-full shrink-0 disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-500 transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
