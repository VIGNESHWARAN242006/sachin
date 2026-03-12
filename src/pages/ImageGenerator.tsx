import { useState } from 'react';
import { getGeminiClient } from '../lib/gemini';
import { Image as ImageIcon, Sparkles, Loader2, Download, Globe } from 'lucide-react';
import { motion } from 'motion/react';

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setImageUrl(null);
    setReferenceImage(null);
    setError(null);

    try {
      const ai = getGeminiClient();

      // 1. Generate AI Image using Google Image Search as context
      const aiPromise = ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          tools: [
            {
              googleSearch: {
                searchTypes: {
                  imageSearch: {},
                }
              }
            }
          ]
        }
      });

      // 2. Fetch Real-World Reference from Wikipedia API
      const fetchWikiPromise = async () => {
        try {
          const keywordRes = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Extract the single most important main subject noun from this prompt for a Wikipedia image search. Return ONLY the noun, nothing else. Prompt: ${prompt}`
          });
          const keyword = keywordRes.text?.trim() || '';
          
          if (keyword) {
            const wikiRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(keyword)}&gsrlimit=1&prop=pageimages&pithumbsize=600&format=json&origin=*`);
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

      const [response, wikiImageUrl] = await Promise.all([aiPromise, fetchWikiPromise()]);

      let foundImage = false;
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64EncodeString = part.inlineData.data;
            setImageUrl(`data:image/png;base64,${base64EncodeString}`);
            foundImage = true;
            break;
          }
        }
      }

      if (!foundImage) {
        setError('Could not generate an image from the response.');
      }

      if (wikiImageUrl) {
        setReferenceImage(wikiImageUrl);
      }

    } catch (err: any) {
      console.error(err);
      setError('Error generating image: ' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 space-y-6 pb-24 h-full flex flex-col overflow-y-auto">
      <header>
        <h1 className="text-2xl font-bold text-blue-900">Visualizer</h1>
        <p className="text-slate-500">Generate AI images and fetch real-world references via Wikipedia API.</p>
      </header>

      <div className="flex flex-col gap-6">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-col shrink-0">
          <div className="flex items-center gap-2 mb-3 px-2">
            <Sparkles className="w-5 h-5 text-blue-900" />
            <h2 className="font-bold text-slate-700">Image Prompt</h2>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="E.g., A highly detailed diagram of a plant cell with labels..."
            className="w-full resize-none bg-slate-50 rounded-2xl p-4 text-sm text-slate-700 focus:ring-2 focus:ring-amber-400 outline-none border border-slate-100 h-24"
          />
          <button
            onClick={generateImage}
            disabled={!prompt.trim() || isGenerating}
            className="mt-4 w-full bg-blue-900 hover:bg-blue-950 text-amber-400 py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-500"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
            {isGenerating ? 'Generating & Fetching...' : 'Visualize Concept'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-bold border border-red-100 shrink-0">
            {error}
          </div>
        )}

        {isGenerating && !imageUrl && (
          <div className="flex-1 flex flex-col items-center justify-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm min-h-[300px]">
            <Loader2 className="w-12 h-12 text-blue-900 animate-spin mb-4" />
            <p className="text-blue-900 font-bold animate-pulse">Painting your imagination...</p>
            <p className="text-slate-400 text-sm mt-1">Connecting to Gemini & Wikipedia APIs</p>
          </div>
        )}

        {(imageUrl || referenceImage) && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* AI Generated Image */}
            {imageUrl && (
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-col gap-4">
                <div className="flex items-center gap-2 px-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold text-slate-700">AI Generated</h3>
                </div>
                <div className="relative w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden shadow-inner">
                  <img src={imageUrl} alt="Generated" className="w-full h-full object-contain" />
                </div>
                <a 
                  href={imageUrl}
                  download="ai-generated-image.png"
                  className="w-full bg-amber-400 hover:bg-amber-500 text-blue-900 py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download size={20} />
                  Save AI Image
                </a>
              </div>
            )}

            {/* Real World Reference Image */}
            {referenceImage && (
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-col gap-4">
                <div className="flex items-center gap-2 px-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-700">Real World Reference</h3>
                </div>
                <div className="relative w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden shadow-inner">
                  <img src={referenceImage} alt="Wikipedia Reference" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                </div>
                <a 
                  href={referenceImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-blue-50 hover:bg-blue-100 text-blue-900 py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-sm border border-blue-100"
                >
                  <Globe size={20} />
                  View Original
                </a>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
