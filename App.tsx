
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Wand2, History, Download, Trash2, Github, AlertCircle, Loader2, Paintbrush, Palette, ChevronDown, LayoutGrid, Square } from 'lucide-react';
import { generatePixelArt } from './services/geminiService';
import { HistoryItem } from './types';
import PixelGrid from './components/PixelGrid';

const PRESET_COLORS = [
  '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', 
  '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080',
  '#a52a2a', '#808080', '#c0c0c0', '#ffd700', '#4b0082'
];

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPixels, setCurrentPixels] = useState<string[]>(new Array(100).fill('#1e293b'));
  const [selectedColor, setSelectedColor] = useState('#6366f1'); // Default indigo
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastChangedIndex, setLastChangedIndex] = useState<number | null>(null);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('pixel_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem('pixel_history', JSON.stringify(history));
  }, [history]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);
    setLastChangedIndex(null);

    try {
      const result = await generatePixelArt(prompt);
      setCurrentPixels(result.pixels);
      
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        pixels: result.pixels,
        prompt: prompt,
        timestamp: Date.now()
      };
      
      setHistory(prev => [newItem, ...prev].slice(0, 20));
    } catch (err) {
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePixelClick = (index: number) => {
    setLastChangedIndex(null); 
    requestAnimationFrame(() => {
      const newPixels = [...currentPixels];
      newPixels[index] = selectedColor;
      setCurrentPixels(newPixels);
      setLastChangedIndex(index);
    });
  };

  const clearHistory = () => {
    if (window.confirm("Tüm geçmişi silmek istediğinize emin misiniz?")) {
      setHistory([]);
      localStorage.removeItem('pixel_history');
    }
  };

  const downloadSVG = useCallback((withGrid: boolean) => {
    const size = 10;
    const pixelSize = 40;
    const gap = withGrid ? 2 : 0;
    const svgSize = size * pixelSize;
    
    let svgContent = `<svg width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}" xmlns="http://www.w3.org/2000/svg">`;
    
    // Background for grid lines
    if (withGrid) {
      svgContent += `<rect width="${svgSize}" height="${svgSize}" fill="#1e293b" />`;
    }
    
    currentPixels.forEach((color, i) => {
      const x = (i % 10) * pixelSize;
      const y = Math.floor(i / 10) * pixelSize;
      const drawSize = pixelSize - gap;
      const offset = gap / 2;
      svgContent += `<rect x="${x + offset}" y="${y + offset}" width="${drawSize}" height="${drawSize}" fill="${color}" />`;
    });
    
    svgContent += `</svg>`;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const suffix = withGrid ? 'gridli' : 'sade';
    link.download = `viimo-art-${prompt.replace(/\s+/g, '-').toLowerCase() || '10x10'}-${suffix}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
  }, [currentPixels, prompt]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
              <div className="grid grid-cols-2 gap-0.5">
                <div className="w-2 h-2 bg-white"></div>
                <div className="w-2 h-2 bg-white/50"></div>
                <div className="w-2 h-2 bg-white/30"></div>
                <div className="w-2 h-2 bg-white"></div>
              </div>
            </div>
            <h1 className="pixel-font text-sm md:text-lg tracking-tighter text-indigo-400">VIIMO</h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-500 uppercase tracking-widest hidden md:block">
            Gemini Flash Edition
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Editor and Tools */}
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              < Wand2 size={20} className="text-indigo-400" />
              Yapay Zeka ile Başla
            </h2>
            <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Örn: Kırmızı bir elma, Mavi bir balık..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                disabled={isGenerating}
              />
              <button
                type="submit"
                disabled={isGenerating || !prompt.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                {isGenerating ? (
                  <><Loader2 className="animate-spin" size={20} /> Oluşturuluyor...</>
                ) : (
                  <>Oluştur</>
                )}
              </button>
            </form>
            {error && (
              <div className="mt-4 flex items-center gap-2 text-red-400 bg-red-400/10 p-3 rounded-lg border border-red-400/20">
                <AlertCircle size={18} />
                <span className="text-sm">{error}</span>
              </div>
            )}
          </section>

          <section className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col md:flex-row shadow-2xl">
             {/* Main Canvas Area */}
             <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950/30 relative">
                <div className="mb-6 flex justify-between items-center w-full relative">
                  <div className="flex items-center gap-2">
                    <Paintbrush size={16} className="text-indigo-400" />
                    <span className="text-xs font-medium text-slate-400 pixel-font tracking-tight uppercase">DÜZENLE (10x10)</span>
                  </div>
                  
                  {/* Download Dropdown */}
                  <div className="relative" ref={downloadMenuRef}>
                    <button 
                      onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                      disabled={isGenerating}
                      className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-indigo-400 transition-all shadow-lg active:scale-95 text-xs font-bold"
                      title="İndirme Seçenekleri"
                    >
                      <Download size={16} />
                      İNDİR
                      <ChevronDown size={14} className={`transition-transform duration-200 ${showDownloadMenu ? 'rotate-180' : ''}`} />
                    </button>

                    {showDownloadMenu && (
                      <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-30 py-2 animate-in fade-in slide-in-from-top-2">
                        <button 
                          onClick={() => downloadSVG(false)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-700 text-slate-200 transition-colors text-sm"
                        >
                          <Square size={16} className="text-slate-400" />
                          <span>Sade (Gridsiz)</span>
                        </button>
                        <button 
                          onClick={() => downloadSVG(true)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-700 text-slate-200 transition-colors text-sm border-t border-slate-700/50"
                        >
                          <LayoutGrid size={16} className="text-indigo-400" />
                          <span>Gridli İndir</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative group perspective-1000">
                  {isGenerating && (
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center rounded-sm">
                      <Loader2 className="animate-spin text-indigo-500 mb-2" size={48} />
                    </div>
                  )}
                  <PixelGrid 
                    pixels={currentPixels} 
                    size={360} 
                    className="rounded-sm" 
                    onPixelClick={handlePixelClick}
                    lastChangedIndex={lastChangedIndex}
                  />
                  
                  <div className="absolute -inset-1 bg-indigo-500/10 blur-xl rounded-full -z-10 pointer-events-none"></div>
                </div>
                
                <p className="mt-6 text-center text-slate-400 text-sm italic opacity-80">
                  "{prompt || "Düzenlemeye başlamak için bir nesne isteyin veya piksellere tıklayın"}"
                </p>
             </div>

             {/* Sidebar: Color Picker */}
             <div className="w-full md:w-64 border-t md:border-t-0 md:border-l border-slate-800 p-6 bg-slate-900/50">
                <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2 uppercase tracking-wider">
                  <Palette size={16} className="text-indigo-400" />
                  Palet
                </h3>
                
                <div className="flex flex-col gap-6">
                  {/* Current Active Color */}
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block mb-2">SEÇİLİ RENK</span>
                    <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-lg border border-slate-700">
                      <div 
                        className="w-10 h-10 rounded shadow-inner border border-white/10 transition-colors duration-300"
                        style={{ backgroundColor: selectedColor }}
                      />
                      <span className="text-xs font-mono text-slate-300">{selectedColor.toUpperCase()}</span>
                    </div>
                  </div>

                  {/* Preset Grid */}
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block mb-2">HAZIR RENKLER</span>
                    <div className="grid grid-cols-5 gap-2">
                      {PRESET_COLORS.map(color => (
                        <button
                          key={color}
                          onClick={() => {
                            setSelectedColor(color);
                            setLastChangedIndex(null);
                          }}
                          className={`w-full aspect-square rounded-md border-2 transition-all hover:scale-110 active:scale-90 ${selectedColor === color ? 'border-white ring-2 ring-indigo-500/50' : 'border-transparent'}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Custom Picker */}
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block mb-2">ÖZEL RENK</span>
                    <div className="relative group">
                      <input 
                        type="color" 
                        value={selectedColor}
                        onChange={(e) => setSelectedColor(e.target.value)}
                        className="w-full h-10 rounded-lg bg-slate-950 border border-slate-700 cursor-pointer overflow-hidden p-0"
                      />
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <span className="text-[10px] bg-slate-900 px-2 py-1 rounded text-white shadow-lg border border-slate-700">Renk Seç</span>
                      </div>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="bg-indigo-500/5 p-3 rounded-lg border border-indigo-500/10 mt-auto">
                    <p className="text-[10px] text-indigo-300 leading-relaxed">
                      İpucu: Bir renk seçin ve grid üzerindeki piksellere tıklayarak manuel düzeltmeler yapın.
                    </p>
                  </div>
                </div>
             </div>
          </section>
        </div>

        {/* Right Column: History */}
        <div className="lg:col-span-4 flex flex-col h-full max-h-[800px]">
          <section className="bg-slate-900 border border-slate-800 rounded-2xl flex-1 flex flex-col overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80 sticky top-0 z-10">
              <h2 className="font-bold flex items-center gap-2 text-slate-200">
                <History size={18} className="text-indigo-400" />
                Geçmiş
              </h2>
              {history.length > 0 && (
                <button 
                  onClick={clearHistory}
                  className="p-1.5 text-slate-400 hover:text-red-400 transition-colors rounded-md hover:bg-red-400/10"
                  title="Geçmişi Temizle"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12">
                  <div className="mb-3 opacity-20">
                    <PixelGrid pixels={new Array(100).fill('#334155')} size={80} />
                  </div>
                  <p className="text-xs">Henüz bir oluşturma yok.</p>
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id}
                    className="group bg-slate-950 p-3 rounded-xl border border-slate-800 hover:border-indigo-500/50 transition-all cursor-pointer flex gap-4 active:scale-[0.98]"
                    onClick={() => {
                      setCurrentPixels(item.pixels);
                      setPrompt(item.prompt);
                      setLastChangedIndex(null);
                    }}
                  >
                    <div className="shrink-0">
                      <PixelGrid pixels={item.pixels} size={48} className="border border-slate-800" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-200 truncate group-hover:text-indigo-400 transition-colors">
                        {item.prompt}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="mt-auto border-t border-slate-800 bg-slate-900/30 py-6 text-center text-slate-600 text-[10px] pixel-font uppercase tracking-widest">
        Gemini AI • VIIMO Studio • 2024
      </footer>
    </div>
  );
};

export default App;
