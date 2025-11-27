
import React, { useEffect, useState, useRef } from 'react';
import { PredictionResult } from '../types';
import Button from './Button';
import FKILogo, { FKI_LOGO_DATA } from './FKILogo';
import { RefreshCw, Briefcase, Star, Users, Download, AlertTriangle, Crown, Zap } from 'lucide-react';

interface ResultCardProps {
  data: PredictionResult;
  imageSrc: string;
  onRetry: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ data, imageSrc, onRetry }) => {
  const [generatedCardImage, setGeneratedCardImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isKing = data.grade.includes('왕');

  // --- Canvas Generation Logic ---
  useEffect(() => {
    const generateCard = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Create a tall infographic canvas
      const width = 1000;
      const height = 2400; // Much taller to fit everything
      canvas.width = width;
      canvas.height = height;

      // -- Helper: Draw Wrapped Text --
      // Returns the new Y position after drawing
      const drawText = (
          text: string, 
          x: number, 
          y: number, 
          maxWidth: number, 
          lineHeight: number, 
          align: CanvasTextAlign = 'left',
          color: string,
          font: string
      ): number => {
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.textAlign = align;
        ctx.textBaseline = 'top';

        const words = text.split(''); // Char split for Korean
        let line = '';
        let currentY = y;

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n];
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;
            if (testWidth > maxWidth && n > 0) {
                ctx.fillText(line, x, currentY);
                line = words[n];
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, x, currentY);
        return currentY + lineHeight;
      };

      // -- Helper: Draw Radar Chart on Canvas --
      const drawRadarChart = (cx: number, cy: number, radius: number, stats: {label:string, value:number}[], color: string) => {
        const numSides = 5;
        const angleStep = (2 * Math.PI) / numSides;
        
        // Draw background grid
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        for (let level = 1; level <= 5; level++) {
           const r = (radius / 5) * level;
           ctx.beginPath();
           for (let i = 0; i < numSides; i++) {
              const angle = i * angleStep - Math.PI / 2;
              const x = cx + r * Math.cos(angle);
              const y = cy + r * Math.sin(angle);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
           }
           ctx.closePath();
           ctx.stroke();
        }

        // Draw Data Polygon
        ctx.beginPath();
        const dataPoints: {x:number, y:number}[] = [];
        stats.forEach((stat, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const r = (stat.value / 10) * radius;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            dataPoints.push({x, y});
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = isKing ? 'rgba(255, 215, 0, 0.5)' : 'rgba(96, 165, 250, 0.5)';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = isKing ? '#FFD700' : '#60a5fa';
        ctx.stroke();

        // Draw Labels
        ctx.fillStyle = color;
        ctx.font = 'bold 24px "Pretendard"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const labelRadius = radius + 40;
        stats.forEach((stat, i) => {
             const angle = i * angleStep - Math.PI / 2;
             const x = cx + labelRadius * Math.cos(angle);
             const y = cy + labelRadius * Math.sin(angle);
             ctx.fillText(stat.label, x, y);
             ctx.fillStyle = isKing ? '#FFD700' : '#93c5fd';
             ctx.font = 'bold 20px sans-serif';
             ctx.fillText(stat.value.toString(), x, y + 25);
             ctx.fillStyle = color; // reset
             ctx.font = 'bold 24px "Pretendard"';
        });
      };

      // Load Images
      const loadUserImage = (src: string) => new Promise<HTMLImageElement>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = src;
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
      });

      const loadLogo = () => new Promise<HTMLImageElement>((resolve) => {
        const img = new Image();
        if (FKI_LOGO_DATA.length < 100) { resolve(img); return; }
        img.src = FKI_LOGO_DATA;
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
      });

      try {
        const [userImg, logoImg] = await Promise.all([loadUserImage(imageSrc), loadLogo()]);

        // 1. Background
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        if (isKing) {
           gradient.addColorStop(0, '#FFF7AD');
           gradient.addColorStop(0.2, '#FFA500');
           gradient.addColorStop(1, '#422006');
        } else {
           gradient.addColorStop(0, '#0f172a');
           gradient.addColorStop(0.5, '#1e293b');
           gradient.addColorStop(1, '#0f172a');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // 2. Header (Logo)
        if (logoImg.naturalWidth > 0) {
            const logoW = 300;
            const logoH = logoImg.height * (logoW / logoImg.width);
            ctx.drawImage(logoImg, 50, 50, logoW, logoH);
        } else {
            ctx.fillStyle = isKing ? '#422006' : '#60a5fa';
            ctx.font = 'bold 60px "Gowun Batang"';
            ctx.fillText('한국경제인협회', 50, 100);
        }

        let cursorY = 200; // Start drawing content from here
        const textColor = isKing ? '#422006' : '#ffffff';
        const accentColor = isKing ? '#b45309' : '#60a5fa';

        // 3. User Image & Grade (Top Section)
        if (userImg.width > 0) {
            const imgSize = 400;
            const imgX = (width - imgSize) / 2;
            
            // Mask for rounded image
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(imgX, cursorY, imgSize, imgSize, 40);
            ctx.clip();
            // Draw image fit cover
            const scale = Math.max(imgSize / userImg.width, imgSize / userImg.height);
            ctx.drawImage(userImg, imgX + (imgSize - userImg.width * scale)/2, cursorY + (imgSize - userImg.height * scale)/2, userImg.width * scale, userImg.height * scale);
            ctx.restore();

            // Border
            ctx.lineWidth = 10;
            ctx.strokeStyle = accentColor;
            ctx.strokeRect(imgX, cursorY, imgSize, imgSize);

            // Grade Badge Overlap
            const badgeX = imgX + imgSize - 20;
            const badgeY = cursorY + imgSize - 20;
            ctx.beginPath();
            ctx.arc(badgeX, badgeY, 80, 0, Math.PI*2);
            ctx.fillStyle = isKing ? '#FFFFFF' : '#1e40af';
            ctx.fill();
            ctx.strokeStyle = accentColor;
            ctx.stroke();
            
            ctx.fillStyle = isKing ? '#b45309' : '#ffffff';
            ctx.font = isKing ? 'bold 40px sans-serif' : 'bold 80px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            if(isKing) {
                ctx.fillText('왕이', badgeX, badgeY - 20);
                ctx.fillText('될 상', badgeX, badgeY + 25);
            } else {
                ctx.fillText(data.grade, badgeX, badgeY);
            }

            cursorY += imgSize + 60;
        }

        // 4. Archetype Title (Stylish Font)
        cursorY = drawText(data.archetype, width/2, cursorY, width-100, 100, 'center', accentColor, 'bold 80px "Gowun Batang"');
        cursorY += 40;

        // 5. Radar Chart
        drawRadarChart(width/2, cursorY + 180, 180, data.radarChart, textColor);
        cursorY += 420;

        // 6. Analysis Sections (Dynamic Height)
        const drawSection = (title: string, content: string, icon: string) => {
            // Title
            ctx.fillStyle = accentColor;
            ctx.font = 'bold 40px "Gowun Batang"'; // Stylish header
            ctx.textAlign = 'left';
            ctx.fillText(`${icon} ${title}`, 80, cursorY);
            cursorY += 60;
            
            // Content (Readable Font)
            cursorY = drawText(content, 80, cursorY, width-160, 50, 'left', textColor, '30px "Pretendard"');
            cursorY += 40; // Spacing after section
        };

        // Work Style
        drawSection('업무 스타일', data.workStyle, '💼');

        // Features
        const featuresText = data.features.map(f => `• ${f}`).join('\n');
        drawSection('관상학적 특징', featuresText, '✨');

        // Potential
        drawSection('잠재 포텐셜 & 운세', `운세: ${data.careerLuck}\n재능: ${data.hiddenPotential}\n행운템: ${data.luckyItem}`, '🔮');

        // Caution (Highlighted)
        ctx.fillStyle = isKing ? 'rgba(255,255,255,0.5)' : 'rgba(255,0,0,0.1)';
        ctx.fillRect(40, cursorY, width-80, 250);
        ctx.strokeStyle = isKing ? '#b45309' : '#ef4444';
        ctx.lineWidth = 4;
        ctx.strokeRect(40, cursorY, width-80, 250);
        
        const cautionY = cursorY + 40;
        ctx.fillStyle = isKing ? '#7f1d1d' : '#f87171';
        ctx.font = 'bold 40px "Gowun Batang"';
        ctx.textAlign = 'left';
        ctx.fillText('🚨 직장 생활 팩트 폭력 주의보', 80, cautionY);
        
        drawText(`"${data.cautionaryAdvice}"`, 80, cautionY + 70, width-160, 50, 'left', isKing ? '#450a0a' : '#fca5a5', 'italic bold 32px "Pretendard"');
        
        cursorY += 280;

        // 7. Footer
        ctx.fillStyle = isKing ? 'rgba(66, 32, 6, 0.6)' : '#64748b';
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('직장인 관상가 체험존', width/2, height - 50);

        setGeneratedCardImage(canvas.toDataURL('image/png'));
      } catch (err) {
        console.error(err);
      }
    };
    generateCard();
  }, [data, imageSrc, isKing]);

  const handleDownload = () => {
    if (generatedCardImage) {
      const link = document.createElement('a');
      link.href = generatedCardImage;
      link.download = `관상리포트_${data.grade.replace(/\s/g, '')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // UI Theme
  const theme = isKing ? {
    bg: "bg-gradient-to-b from-yellow-600 via-amber-500 to-yellow-700",
    textPrimary: "text-amber-950",
    textSecondary: "text-amber-900/90",
    cardBg: "bg-white/40",
    borderColor: "border-amber-900/20",
    highlight: "text-amber-800",
  } : {
    bg: "bg-slate-950",
    textPrimary: "text-slate-100",
    textSecondary: "text-slate-300",
    cardBg: "bg-slate-900/60",
    borderColor: "border-slate-700/50",
    highlight: "text-blue-400",
  };

  // UI Radar Chart Component
  const RadarChartUI = ({ stats }: { stats: { label: string; value: number }[] }) => {
    const size = 300;
    const center = size / 2;
    const radius = 100;
    const angleStep = (2 * Math.PI) / 5;

    const getPoint = (value: number, index: number) => {
       const angle = index * angleStep - Math.PI / 2;
       const r = (value / 10) * radius;
       return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
    };

    const points = stats.map((s, i) => getPoint(s.value, i)).join(' ');
    const fullPoints = stats.map((_, i) => getPoint(10, i)).join(' ');

    return (
        <div className="relative flex justify-center py-6">
            <svg width={size} height={size} className="overflow-visible">
                {/* Grid */}
                {[2, 4, 6, 8, 10].map(level => (
                    <polygon key={level} points={stats.map((_, i) => getPoint(level, i)).join(' ')} 
                             fill="none" stroke={isKing ? "rgba(66,32,6,0.1)" : "rgba(255,255,255,0.1)"} strokeWidth="1" />
                ))}
                {/* Axis lines */}
                {stats.map((_, i) => (
                    <line key={i} x1={center} y1={center} 
                          x2={center + radius * Math.cos(i * angleStep - Math.PI / 2)} 
                          y2={center + radius * Math.sin(i * angleStep - Math.PI / 2)} 
                          stroke={isKing ? "rgba(66,32,6,0.1)" : "rgba(255,255,255,0.1)"} />
                ))}
                {/* Data */}
                <polygon points={points} fill={isKing ? "rgba(255, 215, 0, 0.5)" : "rgba(96, 165, 250, 0.5)"} 
                         stroke={isKing ? "#b45309" : "#60a5fa"} strokeWidth="2" />
                
                {/* Labels */}
                {stats.map((s, i) => {
                    const angle = i * angleStep - Math.PI / 2;
                    const r = radius + 25;
                    const x = center + r * Math.cos(angle);
                    const y = center + r * Math.sin(angle);
                    return (
                        <g key={i}>
                            <text x={x} y={y} textAnchor="middle" fill={isKing ? "#422006" : "#ffffff"} fontSize="12" fontWeight="bold">
                                {s.label}
                            </text>
                            <text x={x} y={y+14} textAnchor="middle" fill={isKing ? "#b45309" : "#60a5fa"} fontSize="11">
                                {s.value}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
  };

  return (
    <div className={`min-h-screen ${theme.bg} overflow-y-auto pb-24 relative`}>
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      <div className="absolute top-6 left-6 z-20">
         <FKILogo className="h-12 w-auto" fallbackColor={isKing ? '#422006' : '#ffffff'} />
      </div>

      <div className="max-w-xl mx-auto p-6 pt-24 animate-fade-in-up relative z-10">
        {isKing && (
          <div className="mb-6 text-center animate-bounce-slow">
            <span className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/90 text-amber-600 font-black text-lg shadow-lg">
              <Crown size={20} className="fill-amber-500" /> 전설의 '왕이 될 상' 발견!
            </span>
          </div>
        )}

        {/* --- Main Report UI --- */}
        <div className={`relative rounded-3xl overflow-hidden shadow-2xl ${isKing ? 'border-4 border-yellow-300' : 'border border-slate-700'} bg-black/20 backdrop-blur-xl`}>
            
            {/* Top Section: Photo & Grade */}
            <div className={`p-8 text-center relative ${isKing ? 'bg-gradient-to-b from-yellow-100/20 to-transparent' : ''}`}>
                <div className="relative inline-block">
                    <img src={imageSrc} alt="User" className={`w-48 h-48 object-cover rounded-3xl border-4 ${theme.borderColor} shadow-2xl`} />
                    <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full flex items-center justify-center border-4 ${theme.borderColor} ${isKing ? 'bg-white text-amber-600' : 'bg-blue-600 text-white'} shadow-lg`}>
                        <span className={`${isKing ? 'text-sm' : 'text-3xl'} font-black flex flex-col items-center leading-none`}>
                            {isKing ? <><Crown size={16}/>왕</> : data.grade}
                            {isKing && <span className="text-[10px]">등급</span>}
                        </span>
                    </div>
                </div>
                {/* Updated Font here */}
                <h2 className={`mt-8 text-3xl md:text-4xl font-black ${theme.textPrimary} leading-tight font-stylish`}>
                    {data.archetype}
                </h2>
            </div>

            {/* Radar Chart Section */}
            <div className="border-t border-b border-white/10 bg-white/5">
                <RadarChartUI stats={data.radarChart} />
            </div>

            {/* Details List */}
            <div className="p-6 space-y-6">
                 {/* Work Style */}
                 <div className={`${theme.cardBg} p-5 rounded-2xl border ${theme.borderColor}`}>
                    <h3 className={`font-bold text-lg mb-2 flex items-center gap-2 ${theme.highlight} font-stylish`}>
                        <Briefcase size={20}/> 업무 스타일
                    </h3>
                    <p className={`${theme.textSecondary} leading-relaxed`}>{data.workStyle}</p>
                 </div>

                 {/* Stats & Luck */}
                 <div className="grid grid-cols-1 gap-4">
                     <div className={`${theme.cardBg} p-5 rounded-2xl border ${theme.borderColor}`}>
                        <h3 className={`font-bold text-lg mb-2 flex items-center gap-2 ${theme.highlight} font-stylish`}>
                            <Users size={20}/> 잠재력 & 운세
                        </h3>
                        <ul className={`space-y-2 ${theme.textSecondary} text-sm`}>
                            <li><span className="font-bold opacity-70">🎯 특징:</span> {data.features.join(', ')}</li>
                            <li><span className="font-bold opacity-70">💎 재능:</span> {data.hiddenPotential}</li>
                            <li><span className="font-bold opacity-70">🍀 운세:</span> {data.careerLuck}</li>
                            <li><span className="font-bold opacity-70">🎁 행운템:</span> {data.luckyItem}</li>
                        </ul>
                     </div>
                 </div>

                 {/* Caution - Spicy */}
                 <div className={`${isKing ? 'bg-red-500/10 border-red-500/20' : 'bg-red-900/20 border-red-500/30'} p-5 rounded-2xl border`}>
                    <h3 className={`font-bold text-lg mb-2 flex items-center gap-2 ${isKing ? 'text-red-700' : 'text-red-400'} font-stylish`}>
                        <Zap size={20} className="fill-current"/> 팩트 폭력 주의보
                    </h3>
                    <p className={`${isKing ? 'text-red-900' : 'text-red-200'} font-medium italic`}>
                        "{data.cautionaryAdvice}"
                    </p>
                 </div>
            </div>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex flex-col gap-4">
           <Button onClick={handleDownload} variant="primary" className={`w-full py-4 text-lg font-bold flex justify-center items-center gap-2 shadow-xl ${isKing ? 'bg-amber-100 text-amber-900 hover:bg-white' : ''}`}>
             <Download size={20}/> 전체 리포트 이미지 저장
           </Button>
           
           <Button onClick={onRetry} variant="secondary" className="w-full py-4 text-lg bg-black/20 hover:bg-black/40 border border-white/10 flex justify-center items-center">
             <RefreshCw size={20} className="mr-2"/> 다시 하기
           </Button>
        </div>

      </div>
    </div>
  );
};

export default ResultCard;