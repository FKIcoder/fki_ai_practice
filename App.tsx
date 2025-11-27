
import React, { useState, useEffect } from 'react';
import { AppState, PredictionResult } from './types';
import Camera from './components/Camera';
import Loading from './components/Loading';
import ResultCard from './components/ResultCard';
import Button from './components/Button';
import FKILogo from './components/FKILogo';
import { analyzeFace } from './services/geminiService';
import { ChevronRight, Crown, Sparkles } from 'lucide-react';

const TOTAL_KINGS = 3;

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LANDING);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [kingsFound, setKingsFound] = useState<number>(0);

  useEffect(() => {
    const saved = localStorage.getItem('fki_kings_found');
    if (saved) {
      setKingsFound(parseInt(saved, 10));
    }
  }, []);
  
  const handleStart = () => {
    setAppState(AppState.CAMERA);
  };

  const handleCapture = async (imageSrc: string) => {
    setCapturedImage(imageSrc);
    setAppState(AppState.ANALYZING);
    
    try {
      const result = await analyzeFace(imageSrc);
      
      // If the result is King, increment the counter (if not already full)
      // We allow the AI to give King freely, but we just track it for the UI display.
      if (result.grade.includes('왕')) {
          const newCount = kingsFound + 1;
          setKingsFound(newCount);
          localStorage.setItem('fki_kings_found', newCount.toString());
      }

      setPrediction(result);
      setAppState(AppState.RESULT);
    } catch (error) {
      console.error(error);
      alert('분석 중 오류가 발생했습니다. 다시 시도해주세요.');
      setAppState(AppState.LANDING);
    }
  };

  const handleRetry = () => {
    setCapturedImage(null);
    setPrediction(null);
    setAppState(AppState.LANDING);
  };

  const handleCancelCamera = () => {
    setAppState(AppState.LANDING);
  };

  // Render Landing Page
  if (appState === AppState.LANDING) {
    const kingsRemaining = Math.max(0, TOTAL_KINGS - kingsFound);

    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col items-center justify-between p-6 relative overflow-hidden">
        
        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
           <div className="absolute top-10 left-10 w-48 h-48 bg-blue-500/20 rounded-full blur-[100px]"></div>
           <div className="absolute bottom-20 right-10 w-80 h-80 bg-purple-500/20 rounded-full blur-[100px]"></div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center w-full max-w-lg z-10">
          <div className="mb-6 p-8 bg-white/5 rounded-full border border-white/10 shadow-inner animate-pulse">
             <FKILogo className="w-40 h-auto" fallbackColor="#93c5fd" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-stylish font-bold mb-4 tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-white to-blue-200">
            직장인 관상가
          </h1>
          
          <p className="text-slate-300 mb-8 text-xl leading-relaxed font-medium">
            AI가 당신의 얼굴에 숨겨진<br/>
            <span className="text-blue-300 font-bold">비즈니스 포텐셜</span>을 읽어드립니다.
          </p>

          <div className="w-full space-y-4 mb-10">
              {/* 히든 이벤트 (Gold Theme) */}
              <div className="w-full bg-gradient-to-r from-amber-950/40 to-amber-900/20 p-5 rounded-2xl border border-amber-500/50 backdrop-blur-md text-left shadow-[0_0_20px_rgba(245,158,11,0.15)] flex items-center gap-5 relative overflow-hidden group hover:border-amber-400 transition-colors">
                  <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="p-3 bg-amber-500/20 rounded-full text-amber-400 shrink-0 shadow-inner">
                    <Crown size={32} className="fill-amber-500/30" />
                  </div>
                  <div className="relative flex-1">
                    <div className="flex justify-between items-start">
                        <h3 className="text-amber-200 font-bold text-lg mb-1 flex items-center gap-2">
                            히든 이벤트 <Sparkles size={14} className="text-amber-300 animate-pulse" />
                        </h3>
                        <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold">
                            {kingsRemaining}명 남음
                        </span>
                    </div>
                    <p className="text-amber-100/80 text-sm leading-snug">
                       AI가 인정한 극소수의 인재에게만<br/>
                       <strong className="text-amber-300 text-base"> '왕이 될 상'</strong> 등급이 부여됩니다.
                    </p>
                    <div className="mt-2 w-full bg-amber-950/50 rounded-full h-2 overflow-hidden border border-amber-900/50">
                        <div 
                            className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all duration-1000"
                            style={{ width: `${(kingsFound / TOTAL_KINGS) * 100}%` }}
                        ></div>
                    </div>
                    <p className="text-right text-[10px] text-amber-400/60 mt-1">
                        남은 왕좌: {kingsRemaining} / {TOTAL_KINGS}
                    </p>
                  </div>
              </div>

              {/* 일반 분석 내용 (Blue/Slate Theme) */}
              <div className="w-full bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50 backdrop-blur-md text-left shadow-lg">
                 <h3 className="text-slate-300 font-bold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]"></span>
                    주요 분석 내용
                 </h3>
                 <ul className="text-sm text-slate-400 space-y-3 font-medium pl-1">
                    <li className="flex items-center gap-3">
                        <span className="text-lg">✨</span> 나의 직장인 아키타입 & 포텐셜 등급
                    </li>
                    <li className="flex items-center gap-3">
                        <span className="text-lg">🔮</span> 2025년 초고속 승진 운세
                    </li>
                    <li className="flex items-center gap-3">
                        <span className="text-lg">🎯</span> 나와 찰떡궁합인 동료 유형
                    </li>
                 </ul>
              </div>
          </div>
        </div>

        <div className="w-full max-w-lg z-10 mb-8">
          <Button onClick={handleStart} fullWidth className="group flex items-center justify-center text-xl py-5 shadow-blue-500/40 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500">
            지금 관상 확인하기
            <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" size={24} />
          </Button>
          <p className="text-center text-slate-500 text-sm mt-6 font-medium opacity-70">
            Powered by Google Gemini 2.5<br/>
            한국경제인협회
          </p>
        </div>
      </div>
    );
  }

  // Render Camera (Directly accessible)
  if (appState === AppState.CAMERA) {
    return <Camera onCapture={handleCapture} onCancel={handleCancelCamera} />;
  }

  // Render Loading
  if (appState === AppState.ANALYZING) {
    return <Loading />;
  }

  // Render Result
  if (appState === AppState.RESULT && prediction && capturedImage) {
    return <ResultCard data={prediction} imageSrc={capturedImage} onRetry={handleRetry} />;
  }

  return <div>Error State</div>;
};

export default App;