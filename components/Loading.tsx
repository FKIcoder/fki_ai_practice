import React, { useState, useEffect } from 'react';
import FKILogo from './FKILogo';

const messages = [
  "얼굴의 T존을 스캔하는 중...",
  "야근 주머니의 깊이를 측정하는 중...",
  "승진운 데이터를 클라우드에서 다운로드 중...",
  "잠재된 임원 포스를 계산하는 중...",
  "사내 정치력을 분석하는 중...",
  "커피 수혈 필요량을 측정 중..."
];

const Loading: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] left-[-20%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="z-10 flex flex-col items-center">
        <div className="relative mb-8">
           <div className="absolute inset-0 bg-blue-500 blur-xl opacity-30 animate-pulse rounded-full"></div>
           <FKILogo className="w-20 h-auto relative z-10 animate-bounce" fallbackColor="#ffffff" />
        </div>
        
        <h2 className="text-2xl font-serif font-bold mb-4 text-center">
          AI 관상가 분석 중
        </h2>
        
        <div className="h-8 flex items-center justify-center">
          <p className="text-blue-300 animate-fade-in text-center font-medium">
            {messages[messageIndex]}
          </p>
        </div>

        <div className="mt-8 w-64 h-2 bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 animate-progress" style={{ width: '100%' }}></div>
        </div>
      </div>
      
      <style>{`
        @keyframes progress {
          0% { width: 0%; transform: translateX(-100%); }
          100% { width: 100%; transform: translateX(0); }
        }
        .animate-progress {
          animation: progress 8s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Loading;