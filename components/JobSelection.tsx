import React from 'react';
import Button from './Button';
import { User, Briefcase, Crown, ArrowLeft } from 'lucide-react';

interface JobSelectionProps {
  onSelect: (jobTitle: string) => void;
  onBack: () => void;
}

const JobSelection: React.FC<JobSelectionProps> = ({ onSelect, onBack }) => {
  const jobs = [
    {
      id: '연구원',
      label: '연구원',
      subLabel: '패기 넘치는 실무의 주역',
      icon: <User size={32} className="text-blue-400" />,
      color: 'hover:border-blue-500 hover:bg-blue-500/10'
    },
    {
      id: '책임',
      label: '책임',
      subLabel: '조직의 허리, 든든한 중심',
      icon: <Briefcase size={32} className="text-indigo-400" />,
      color: 'hover:border-indigo-500 hover:bg-indigo-500/10'
    },
    {
      id: '수석',
      label: '수석',
      subLabel: '경험과 연륜의 리더',
      icon: <Crown size={32} className="text-amber-400" />,
      color: 'hover:border-amber-500 hover:bg-amber-500/10'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] bg-blue-900/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-20%] left-[-20%] w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[100px]" />

      <div className="z-10 w-full max-w-md animate-fade-in-up">
        <button 
          onClick={onBack}
          className="mb-8 text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
        >
          <ArrowLeft size={20} />
          뒤로가기
        </button>

        <h2 className="text-3xl font-serif font-bold mb-2 text-center">직급을 선택해주세요</h2>
        <p className="text-slate-400 text-center mb-10">AI가 당신의 직급에 맞춰 더욱 정밀하게 분석합니다</p>

        <div className="space-y-4">
          {jobs.map((job) => (
            <button
              key={job.id}
              onClick={() => onSelect(job.id)}
              className={`w-full p-6 rounded-2xl border border-slate-700 bg-slate-800/50 backdrop-blur-sm transition-all duration-300 flex items-center gap-6 group text-left ${job.color} hover:shadow-lg hover:-translate-y-1`}
            >
              <div className="p-4 bg-slate-700/50 rounded-full group-hover:bg-slate-700 transition-colors">
                {job.icon}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-100 mb-1">{job.label}</h3>
                <p className="text-slate-400 group-hover:text-slate-300 transition-colors">{job.subLabel}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JobSelection;