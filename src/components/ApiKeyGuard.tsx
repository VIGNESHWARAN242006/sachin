import { useState, useEffect } from 'react';
import { Key, Loader2 } from 'lucide-react';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function ApiKeyGuard({ children }: { children: React.ReactNode }) {
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        try {
          const result = await window.aistudio.hasSelectedApiKey();
          setHasKey(result);
        } catch (e) {
          setHasKey(false);
        }
      } else {
        // Not in AI Studio or API not available, proceed anyway
        setHasKey(true);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      try {
        await window.aistudio.openSelectKey();
        // Assume success to mitigate race condition
        setHasKey(true);
      } catch (e) {
        console.error("Failed to open select key dialog", e);
      }
    }
  };

  if (hasKey === null) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-900" />
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50 p-6 text-center">
        <div className="w-20 h-20 bg-blue-100 text-blue-900 rounded-full flex items-center justify-center mb-6 shadow-inner">
          <Key size={40} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-3">Paid API Key Required</h1>
        <p className="text-slate-600 max-w-md mb-8 leading-relaxed">
          To use the advanced Google Image Search integration and high-quality image generation models, you need to select a paid Google Cloud API key.
          <br/><br/>
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-800 underline font-medium">
            Learn more about billing
          </a>
        </p>
        <button 
          onClick={handleSelectKey}
          className="bg-blue-900 text-amber-400 px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-blue-950 transition-all active:scale-95 flex items-center gap-2"
        >
          <Key size={20} />
          Select API Key
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
