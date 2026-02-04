import React, { useState, useEffect, useRef } from 'react';
import { generateSpeech } from '../services/geminiService';
import { VoiceConfig } from '../types';

interface VoiceStudioProps {
  text: string;
}

const VoiceStudio: React.FC<VoiceStudioProps> = ({ text }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [voiceConfig, setVoiceConfig] = useState<VoiceConfig>({ voiceName: 'Kore', speed: 1.0 });
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const stopAudio = () => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current = null;
    }
    setIsPlaying(false);
  };

  const handlePlay = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    setIsLoading(true);
    try {
      const base64Audio = await generateSpeech(text, voiceConfig.voiceName, voiceConfig.speed);
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const audioData = atob(base64Audio);
      const arrayBuffer = new ArrayBuffer(audioData.length);
      const view = new Uint8Array(arrayBuffer);
      for (let i = 0; i < audioData.length; i++) {
        view[i] = audioData.charCodeAt(i);
      }

      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      // Note: playbackRate changes speed and pitch together usually, but it's a simple way to simulate speed control client-side
      source.playbackRate.value = voiceConfig.speed; 
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsPlaying(false);
      
      sourceRef.current = source;
      source.start();
      setIsPlaying(true);
    } catch (error) {
      console.error("Audio playback error:", error);
      alert("Lỗi khi tạo giọng đọc. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    setIsLoading(true);
    try {
        const base64Audio = await generateSpeech(text, voiceConfig.voiceName, voiceConfig.speed);
        const link = document.createElement("a");
        link.href = `data:audio/mp3;base64,${base64Audio}`;
        link.download = `technical-report-${Date.now()}.mp3`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Download error:", error);
        alert("Không thể tải xuống.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl mt-6 border border-purple-500/30">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold gradient-text">VOICE STUDIO PRO</h3>
        <span className="text-xs px-2 py-1 bg-purple-900 text-purple-200 rounded">AI TTS ENGINE</span>
      </div>
      
      <p className="text-slate-400 text-sm mb-4 line-clamp-2 italic">"{text.substring(0, 150)}..."</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Giọng đọc</label>
          <select 
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
            value={voiceConfig.voiceName}
            onChange={(e) => setVoiceConfig({...voiceConfig, voiceName: e.target.value})}
          >
            <option value="Kore">Nam - Trầm ấm (Kore)</option>
            <option value="Fenrir">Nam - Mạnh mẽ (Fenrir)</option>
            <option value="Puck">Nữ - Truyền cảm (Puck)</option>
            <option value="Charon">Nam - Chuyên gia (Charon)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Tốc độ ({voiceConfig.speed}x)</label>
          <input 
            type="range" 
            min="0.5" 
            max="2.0" 
            step="0.25" 
            value={voiceConfig.speed}
            onChange={(e) => setVoiceConfig({...voiceConfig, speed: parseFloat(e.target.value)})}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button 
          onClick={handlePlay}
          disabled={isLoading}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
            isPlaying 
              ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30' 
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'
          }`}
        >
           {isLoading ? (
             <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
           ) : isPlaying ? (
             <>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
               </svg>
               Dừng Đọc
             </>
           ) : (
             <>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
               </svg>
               Nghe Báo Cáo
             </>
           )}
        </button>
        <button 
          onClick={handleDownload}
          disabled={isLoading}
          className="px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl text-slate-300 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default VoiceStudio;