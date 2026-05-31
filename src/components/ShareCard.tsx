import { Activity, Flame, Trophy, X, Download, Share2 } from 'lucide-react';
import { useState } from 'react';

interface ShareCardProps {
  duration: number;
  streak: number;
  improvementPerc: number;
  onClose: () => void;
}

export default function ShareCard({ duration, streak, improvementPerc, onClose }: ShareCardProps) {
  const formattedDate = new Date().toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
  });

  const [savedImage, setSavedImage] = useState(false);
  const [systemShared, setSystemShared] = useState(false);

  const handleSaveImage = () => {
    setSavedImage(true);
    setTimeout(() => setSavedImage(false), 2500);
  };

  const handleSystemShare = () => {
    setSystemShared(true);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `🔥 连续训练 ${streak} 天 | 本次成绩 ${duration} 秒 | 比第一次提升 +${improvementPerc}%！坚持比天赋更重要。`
      );
    }
    setTimeout(() => setSystemShared(false), 2500);
  };

  return (
    <div className="absolute inset-0 z-40 bg-zinc-50 flex flex-col justify-between" id="share-page-container">
      {/* Scrollable Container Wrapper */}
      <div className="flex-1 overflow-y-auto p-5 pb-4 relative scrollbar-none flex flex-col justify-start">
        {/* Close Button top-right */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-15 w-8 h-8 rounded-full bg-black/5 text-gray-500 flex items-center justify-center hover:bg-black/10 transition-colors cursor-pointer text-sm"
          id="share-close-btn"
        >
          <X size={16} />
        </button>

        <div className="text-center mt-3 mb-4">
          <h2 className="text-base font-bold text-gray-900">生成励志卡片</h2>
          <p className="text-[10px] text-gray-400 mt-0.5">适合截图分享到朋友圈，用坚持激励彼此</p>
        </div>

        {/* The Card to Share */}
        <div className="px-1" id="shareable-card-body">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-md relative overflow-hidden flex flex-col">
            {/* Soft decorative background glow */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-100/40 rounded-full blur-2xl"></div>
            
            {/* Header branding */}
            <div className="flex items-center gap-1.5 mb-6 relative z-10">
              <span className="w-5 h-5 rounded-full bg-[#FF3B30] flex items-center justify-center text-white">
                <Flame size={12} strokeWidth={3} className="fill-white" />
              </span>
              <span className="text-xs font-black tracking-wider text-[#FF3B30] uppercase font-mono">PLANK PRO</span>
              <span className="ml-auto text-[10px] text-gray-400 font-bold font-mono">{formattedDate}</span>
            </div>

            {/* Structured Motivation contents */}
            <div className="space-y-4 mb-6 relative z-10" id="share-stats-rows">
              {/* Stat 1: Streak */}
              <div className="flex items-center gap-3 bg-[#FFF2F1] px-4 py-3.5 rounded-2xl border border-red-100/40">
                <Flame className="text-[#FF3B30] fill-[#FF3B30] animate-pulse" size={20} />
                <div>
                  <span className="text-[9px] text-[#FF3B30]/70 font-black block leading-none mb-1">训练徽章</span>
                  <span className="text-sm font-black text-[#FF3B30] leading-normal">🔥 连续训练 {streak} 天</span>
                </div>
              </div>

              {/* Stat 2: Current Record Duration */}
              <div className="flex items-center gap-3 bg-neutral-50 px-4 py-3.5 rounded-2xl border border-neutral-100">
                <Trophy className="text-amber-500 fill-amber-500/10" size={20} />
                <div>
                  <span className="text-[9px] text-gray-400 font-black block leading-none mb-1">今日突破</span>
                  <span className="text-sm font-black text-gray-800 leading-normal">本次成绩：{duration}秒</span>
                </div>
              </div>

              {/* Stat 3: Improvement percentage from the initial attempt */}
              <div className="flex items-center gap-3 bg-emerald-50 px-4 py-3.5 rounded-2xl border border-emerald-100">
                <Activity className="text-emerald-500" size={20} />
                <div>
                  <span className="text-[9px] text-emerald-600 font-black block leading-none mb-1">核心力量成长</span>
                  <span className="text-sm font-black text-emerald-700 leading-normal">比第一次提升：+{improvementPerc}%</span>
                </div>
              </div>
            </div>

            {/* Dynamic Motivation Slogan */}
            <div className="bg-[#FFF2F1]/30 border border-dashed border-red-200/50 p-4 rounded-2xl text-center mb-4">
              <span className="text-xs font-black text-[#FF3B30] tracking-wide block">坚持比天赋更重要</span>
              <span className="text-[9px] text-gray-400 font-medium block mt-1">对地心引力的每一次抵抗 都是蜕变</span>
            </div>

            {/* QR layout simulation in brand layout */}
            <div className="flex items-center gap-3 border-t border-gray-50 pt-4" id="share-qr-foot">
              <div className="w-8 h-8 border border-gray-100 p-0.5 rounded-lg shrink-0 flex flex-wrap gap-0.5 items-center justify-center bg-gray-50">
                <div className="w-1.5 h-1.5 bg-black rounded-xs"></div>
                <div className="w-1.5 h-1.5 bg-black rounded-xs"></div>
                <div className="w-1.5 h-1.5 bg-gray-300 rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-black rounded-xs"></div>
                <div className="w-1.5 h-1.5 bg-gray-300 rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-black rounded-xs"></div>
              </div>
              <div>
                <p className="text-[8.5px] font-black text-gray-700 leading-none">微信打卡助手</p>
                <p className="text-[7.5px] text-gray-400 leading-none mt-1">iOS极简风平板支撑习惯生成器</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions exactly as requested */}
      <div className="p-4 bg-white border-t border-gray-100 flex flex-col gap-2 relative z-10">
        <div className="grid grid-cols-2 gap-2">
          {/* Action 1: Save Image */}
          <button
            onClick={handleSaveImage}
            className="flex items-center justify-center gap-1.5 py-3.5 bg-zinc-100 hover:bg-zinc-200 active:scale-97 text-gray-700 rounded-2xl text-xs font-bold transition-all border border-gray-200/40 cursor-pointer"
            id="btn-save-image-mock"
          >
            <Download size={13} />
            {savedImage ? '已保存至相册' : '保存图片'}
          </button>

          {/* Action 2: System Share */}
          <button
            onClick={handleSystemShare}
            className="flex items-center justify-center gap-1.5 py-3.5 bg-[#FF3B30] hover:bg-red-650 active:scale-97 text-white rounded-2xl text-xs font-bold transition-all shadow-md shadow-red-100 cursor-pointer"
            id="btn-system-share-mock"
          >
            <Share2 size={13} />
            {systemShared ? '已拉起分享' : '系统分享'}
          </button>
        </div>
        
        <button
          onClick={onClose}
          className="w-full py-2.5 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 transition-colors text-zinc-500 rounded-2xl text-xs font-bold cursor-pointer"
          id="share-action-close"
        >
          返回打卡主界面
        </button>
      </div>
    </div>
  );
}
