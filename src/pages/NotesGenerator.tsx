import { useState } from 'react';
import { getGeminiClient } from '../lib/gemini';
import { FileText, Sparkles, Loader2, Copy, Check } from 'lucide-react';
import { motion } from 'motion/react';

export default function NotesGenerator() {
  const [input, setInput] = useState('');
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateNotes = async () => {
    if (!input.trim()) return;
    setIsGenerating(true);
    setSummary('');

    try {
      const ai = getGeminiClient();
      const prompt = `You are an expert AI Study Assistant. Summarize the following text into short, exam-ready notes. 
      Use bullet points, highlight important keywords (using **bold**), and organize it logically with clear headings.
      CRITICAL: Do not use any '#' symbols or markdown hashes for headings. Use plain text, bullet points, or numbered lists only.
      
      Text to summarize:
      ${input}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setSummary(response.text || 'Could not generate notes.');
    } catch (err: any) {
      console.error(err);
      setSummary('Error generating notes: ' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 pb-24 h-full flex flex-col">
      <header>
        <h1 className="text-2xl font-bold text-blue-900">AI Notes Generator</h1>
        <p className="text-slate-500">Paste long text and get short, exam-ready notes.</p>
      </header>

      <div className="flex-1 flex flex-col gap-6">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-col h-1/2 min-h-[250px]">
          <div className="flex items-center gap-2 mb-3 px-2">
            <FileText className="w-5 h-5 text-blue-900" />
            <h2 className="font-bold text-slate-700">Source Text</h2>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your textbook content, article, or long notes here..."
            className="flex-1 w-full resize-none bg-slate-50 rounded-2xl p-4 text-sm text-slate-700 focus:ring-2 focus:ring-amber-400 outline-none border border-slate-100"
          />
          <button
            onClick={generateNotes}
            disabled={!input.trim() || isGenerating}
            className="mt-4 w-full bg-blue-900 hover:bg-blue-950 text-amber-400 py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-500"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {isGenerating ? 'Generating Notes...' : 'Summarize Notes'}
          </button>
        </div>

        {summary && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex-1 overflow-y-auto relative"
          >
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-white/80 backdrop-blur-sm py-2 z-10">
              <h2 className="font-bold text-lg text-blue-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                Smart Summary
              </h2>
              <button 
                onClick={copyToClipboard}
                className="p-2 text-slate-400 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-colors"
                title="Copy to clipboard"
              >
                {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            <div className="prose prose-slate max-w-none text-sm leading-relaxed whitespace-pre-wrap font-medium">
              {summary}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
