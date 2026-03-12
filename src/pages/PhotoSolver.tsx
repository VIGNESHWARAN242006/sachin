import { useState, useRef } from 'react';
import { getGeminiClient } from '../lib/gemini';
import { Camera, Image as ImageIcon, Loader2, X, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PhotoSolver() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setResult(null);

    try {
      const ai = getGeminiClient();
      const mimeType = image.split(';')[0].split(':')[1];
      const base64Data = image.split(',')[1];

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview', // Use image model for googleSearch with images
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          'Extract the text from this image (like a math problem, science question, or notes) and provide a step-by-step, easy-to-understand explanation or solution for a student. CRITICAL: Do not use any "#" symbols or markdown hashes for headings. Use plain text, bullet points, or numbered lists only.',
        ],
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setResult(response.text || 'Could not analyze the image.');
    } catch (err: any) {
      console.error(err);
      setResult('Error analyzing image: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-6 space-y-6 pb-24 h-full flex flex-col">
      <header>
        <h1 className="text-2xl font-bold text-blue-900">Photo Solver</h1>
        <p className="text-slate-500">Snap a photo of a question to get step-by-step help.</p>
      </header>

      <div className="flex-1 flex flex-col gap-6">
        {!image ? (
          <div className="flex-1 border-2 border-dashed border-blue-200 rounded-3xl flex flex-col items-center justify-center bg-blue-50 p-8 text-center cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => fileInputRef.current?.click()}>
            <div className="w-20 h-20 bg-blue-900 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-blue-900/20 text-amber-400">
              <Camera className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-blue-900 mb-2">Upload or Take a Photo</h2>
            <p className="text-slate-500 text-sm mb-8 max-w-xs">
              Make sure the question is clear and readable for the best results.
            </p>
            
            <input 
              type="file" 
              accept="image/*" 
              capture="environment"
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
            
            <div className="flex gap-4 w-full max-w-xs">
              <button 
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                className="flex-1 bg-blue-900 hover:bg-blue-950 text-amber-400 py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <ImageIcon size={20} />
                Choose Image
              </button>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-4 h-full"
          >
            <div className="relative w-full aspect-[4/3] bg-black rounded-3xl overflow-hidden shadow-lg border border-slate-200">
              <img src={image} alt="Preview" className="w-full h-full object-contain" />
              <button 
                onClick={() => { setImage(null); setResult(null); }}
                className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-slate-700 hover:bg-white transition-colors shadow-sm"
              >
                <X size={20} />
              </button>
            </div>

            {!result && !isAnalyzing && (
              <button 
                onClick={analyzeImage}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-bold text-lg transition-colors shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={24} />
                Solve Question
              </button>
            )}

            {isAnalyzing && (
              <div className="flex-1 flex flex-col items-center justify-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm">
                <Loader2 className="w-12 h-12 text-blue-900 animate-spin mb-4" />
                <p className="text-blue-900 font-bold animate-pulse">Analyzing your question...</p>
                <p className="text-slate-400 text-sm mt-1">This might take a few seconds</p>
              </div>
            )}

            <AnimatePresence>
              {result && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex-1 overflow-y-auto"
                >
                  <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2 sticky top-0 bg-white/80 backdrop-blur-sm py-2">
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    Solution
                  </h3>
                  <div className="prose prose-slate max-w-none text-sm leading-relaxed whitespace-pre-wrap font-medium">
                    {result}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
