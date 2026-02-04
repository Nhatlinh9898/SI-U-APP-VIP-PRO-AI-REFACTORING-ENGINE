import React, { useState, useRef } from 'react';
import Header from './components/Header';
import VoiceStudio from './components/VoiceStudio';
import { AppState, FileData, RefactorConfig, RefactorResult } from './types';
import { SUPPORTED_LANGUAGES, FRAMEWORKS, REFACTOR_GOALS, NAMING_CONVENTIONS, ARCHITECTURES, SAMPLE_CODE_PYTHON, SAMPLE_CODE_TS } from './constants';
import { analyzeAndRefactorCode } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INPUT);
  const [files, setFiles] = useState<FileData[]>([
    { id: '1', name: 'main.py', content: SAMPLE_CODE_PYTHON, language: 'Python' }
  ]);
  const [activeFileId, setActiveFileId] = useState<string>('1');
  const [config, setConfig] = useState<RefactorConfig>({
    sourceLanguage: 'Python',
    targetFramework: 'FastAPI',
    refactorGoal: REFACTOR_GOALS[0],
    namingConvention: NAMING_CONVENTIONS[2],
    architecture: ARCHITECTURES[0],
    addComments: true
  });
  const [result, setResult] = useState<RefactorResult | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileList = Array.from(e.target.files);
      const newFiles: FileData[] = [];
      
      fileList.forEach((file: File, index) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          newFiles.push({
            id: `upload-${Date.now()}-${index}`,
            name: file.name,
            content: ev.target?.result as string,
            language: 'Unknown'
          });
          // Only update state when all files in this batch are read
          if (newFiles.length === fileList.length) {
            setFiles(prevFiles => [...prevFiles, ...newFiles]);
          }
        };
        reader.readAsText(file);
      });
    }
  };

  const startAnalysis = () => {
    setAppState(AppState.ANALYZING);
    // Simulate parsing analysis
    setTimeout(() => {
      setAppState(AppState.CONFIG);
    }, 2000);
  };

  const startRefactoring = async () => {
    setAppState(AppState.PROCESSING);
    try {
      const res = await analyzeAndRefactorCode(files, config);
      setResult(res);
      setAppState(AppState.RESULT);
    } catch (error: any) {
      console.error(error);
      const msg = error?.message || "Có lỗi xảy ra khi gọi Gemini API.";
      alert(msg);
      setAppState(AppState.CONFIG);
    }
  };

  const getActiveFileContent = () => files.find(f => f.id === activeFileId)?.content || '';

  const updateActiveFileContent = (newContent: string) => {
    setFiles(files.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
  };

  const renderProgressBar = (progress: number, text: string) => (
    <div className="w-full max-w-md mx-auto mt-8">
      <div className="flex justify-between text-xs text-blue-300 mb-2 uppercase tracking-widest font-bold">
        <span>Processing</span>
        <span>{progress}%</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <p className="text-center text-slate-400 mt-4 animate-pulse">{text}...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 pb-20 selection:bg-purple-500/30">
      <div className="max-w-6xl mx-auto px-4">
        <Header />

        {/* --- STEP 1: INPUT --- */}
        {appState === AppState.INPUT && (
          <div className="glass-panel p-1 rounded-2xl animate-fade-in-up">
            <div className="flex bg-slate-900/50 rounded-t-xl overflow-x-auto border-b border-slate-700">
              {files.map(f => (
                <button
                  key={f.id}
                  onClick={() => setActiveFileId(f.id)}
                  className={`px-6 py-3 text-sm font-medium transition-all whitespace-nowrap ${
                    activeFileId === f.id 
                      ? 'bg-slate-800 text-blue-400 border-t-2 border-blue-400' 
                      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  {f.name}
                </button>
              ))}
              <div className="flex items-center px-4">
                 <label className="cursor-pointer text-slate-500 hover:text-blue-400 transition-colors">
                    <input type="file" multiple className="hidden" onChange={handleFileUpload} />
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                 </label>
              </div>
            </div>
            
            <div className="p-4 bg-slate-900 min-h-[400px]">
              <textarea 
                className="w-full h-[400px] bg-transparent text-sm font-mono text-slate-300 outline-none resize-none"
                value={getActiveFileContent()}
                onChange={(e) => updateActiveFileContent(e.target.value)}
                spellCheck={false}
              ></textarea>
            </div>

            <div className="p-6 flex justify-center border-t border-slate-800">
              <button 
                onClick={startAnalysis}
                className="group relative px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20 overflow-hidden"
              >
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
                <span className="flex items-center gap-2">
                   PHÂN TÍCH MÃ NGUỒN
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                     <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                   </svg>
                </span>
              </button>
            </div>
          </div>
        )}

        {/* --- STEP 2: ANALYZING (FAKE) --- */}
        {appState === AppState.ANALYZING && (
          <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center min-h-[400px]">
            {renderProgressBar(45, "Đang xây dựng cây cú pháp trừu tượng (AST)")}
          </div>
        )}

        {/* --- STEP 3: CONFIG --- */}
        {appState === AppState.CONFIG && (
          <div className="glass-panel p-8 rounded-2xl animate-fade-in-up">
            <h2 className="text-2xl font-orbitron font-bold text-center mb-8 gradient-text">CẤU HÌNH REFARCTORING</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Field 1: Source Language */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Ngôn ngữ nguồn</label>
                <select 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:border-blue-500 transition-colors"
                  value={config.sourceLanguage}
                  onChange={(e) => setConfig({...config, sourceLanguage: e.target.value})}
                >
                  {SUPPORTED_LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                </select>
              </div>

              {/* Field 2: Target Framework */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Framework mục tiêu</label>
                <select 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:border-blue-500 transition-colors"
                  value={config.targetFramework}
                  onChange={(e) => setConfig({...config, targetFramework: e.target.value})}
                >
                   {FRAMEWORKS.map(fw => <option key={fw} value={fw}>{fw}</option>)}
                </select>
              </div>

              {/* Field 3: Goal */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-2">Mục tiêu tái cấu trúc</label>
                <select 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:border-blue-500 transition-colors"
                  value={config.refactorGoal}
                  onChange={(e) => setConfig({...config, refactorGoal: e.target.value})}
                >
                  {REFACTOR_GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              {/* Field 4: Naming */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Quy tắc đặt tên</label>
                <select 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:border-blue-500 transition-colors"
                  value={config.namingConvention}
                  onChange={(e) => setConfig({...config, namingConvention: e.target.value})}
                >
                  {NAMING_CONVENTIONS.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>

               {/* Field 5: Architecture */}
               <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Kiến trúc hệ thống</label>
                <select 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:border-blue-500 transition-colors"
                  value={config.architecture}
                  onChange={(e) => setConfig({...config, architecture: e.target.value})}
                >
                  {ARCHITECTURES.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 mb-8 p-4 bg-slate-800/50 rounded-xl">
               <input 
                type="checkbox" 
                id="addComments"
                checked={config.addComments}
                onChange={(e) => setConfig({...config, addComments: e.target.checked})}
                className="w-5 h-5 accent-blue-500 rounded cursor-pointer"
               />
               <label htmlFor="addComments" className="text-sm cursor-pointer select-none">Tự động thêm comment giải thích logic và JSDoc/Docstring chuẩn</label>
            </div>

            <div className="flex justify-center">
              <button 
                onClick={startRefactoring}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-xl font-bold text-white shadow-lg shadow-purple-900/30 transition-all transform hover:scale-105"
              >
                KHỞI ĐỘNG AI ENGINE & TÁI CẤU TRÚC
              </button>
            </div>
          </div>
        )}

        {/* --- STEP 4: PROCESSING --- */}
        {appState === AppState.PROCESSING && (
           <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center min-h-[400px]">
             <div className="relative w-20 h-20 mb-8">
               <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full animate-ping"></div>
               <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
             </div>
             {renderProgressBar(85, "Gemini đang suy nghĩ và tái cấu trúc mã nguồn của bạn")}
           </div>
        )}

        {/* --- STEP 5: RESULT --- */}
        {appState === AppState.RESULT && result && (
          <div className="animate-fade-in-up">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* LEFT: Code View */}
              <div className="lg:col-span-2 glass-panel p-1 rounded-2xl flex flex-col h-[800px]">
                <div className="flex bg-slate-900/50 rounded-t-xl p-2 border-b border-slate-700 gap-2 overflow-x-auto">
                  {result.refactoredCode.map((file, idx) => (
                    <div key={idx} className="px-4 py-2 bg-slate-800 text-blue-300 rounded-lg text-xs font-mono border border-blue-500/30">
                      {file.fileName}
                    </div>
                  ))}
                </div>
                <div className="flex-1 overflow-auto p-4 bg-[#0d1117]">
                  <pre className="font-mono text-xs md:text-sm text-green-400 leading-relaxed whitespace-pre-wrap">
                    {result.refactoredCode[0]?.content}
                  </pre>
                </div>
              </div>

              {/* RIGHT: Report & Voice */}
              <div className="lg:col-span-1 flex flex-col gap-6">
                
                {/* Technical Report Card */}
                <div className="glass-panel p-6 rounded-2xl max-h-[500px] overflow-y-auto">
                  <h3 className="text-lg font-bold gradient-text mb-4 border-b border-white/10 pb-2">BÁO CÁO KỸ THUẬT</h3>
                  <div className="text-sm text-slate-300 space-y-3 leading-relaxed">
                     {result.technicalReport.split('\n').map((line, i) => (
                       <p key={i}>{line}</p>
                     ))}
                  </div>
                  
                  <h4 className="text-md font-bold text-white mt-6 mb-2">Các bước Migration:</h4>
                  <ul className="list-disc pl-5 text-sm text-slate-400 space-y-1">
                    {result.migrationSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>

                {/* Voice Studio */}
                <VoiceStudio text={result.technicalReport} />

                <button 
                  onClick={() => setAppState(AppState.INPUT)}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold text-slate-400 transition-colors border border-dashed border-slate-600"
                >
                  Tạo dự án mới
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default App;