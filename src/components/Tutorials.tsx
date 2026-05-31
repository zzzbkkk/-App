import { useState } from 'react';
import { Check, X, ShieldAlert, Award, ArrowUp, ArrowDown, ChevronRight } from 'lucide-react';

export default function Tutorials() {
  const [activeTab, setActiveTab] = useState<'correct' | 'errors'>('correct');
  const [selectedError, setSelectedError] = useState<'sag' | 'butt' | 'head'>('sag');
  const riskInfo = {
    sag: {
      label: '高风险',
      reason: '容易导致腰部压力过大',
      className: 'bg-red-100 text-red-700 border-red-200',
    },
    butt: {
      label: '中风险',
      reason: '降低核心训练效果',
      className: 'bg-orange-100 text-orange-700 border-orange-200',
    },
    head: {
      label: '低风险',
      reason: '容易造成颈部疲劳',
      className: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    },
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col h-full" id="tutorials-view">
      <div className="text-center mb-5">
        <h2 className="text-xl font-bold text-gray-900" id="tutorials-header">平板支撑动作教学</h2>
        <p className="text-xs text-gray-400 mt-1" id="tutorials-sub">掌握正确姿势，降低腰部压力</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 p-1 rounded-xl mb-5" id="tutorials-tab-bar">
        <button
          onClick={() => setActiveTab('correct')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'correct' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-400 hover:text-gray-600'
          }`}
          id="tab-correct"
        >
          <Check size={14} className={activeTab === 'correct' ? 'text-green-500' : ''} />
          正确动作示意
        </button>
        <button
          onClick={() => setActiveTab('errors')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'errors' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-400 hover:text-gray-600'
          }`}
          id="tab-errors"
        >
          <X size={14} className={activeTab === 'errors' ? 'text-red-500' : ''} />
          三大典型错误
        </button>
      </div>

      {/* Tab Contents: Correct Posture */}
      {activeTab === 'correct' ? (
        <div className="flex-1 flex flex-col justify-between" id="correct-content">
          {/* Graphic Simulation of standard plank */}
          <div className="relative border border-green-100 bg-green-50/20 rounded-2xl p-4 mb-4 flex flex-col items-center justify-center h-48 overflow-hidden">
            <span className="absolute top-2 right-2 text-[10px] text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Check size={10} /> 完美一条线
            </span>
            
            {/* Visual Vector Silhouette built in CSS & HTML */}
            <div className="w-full max-w-64 h-24 relative mt-4">
              {/* Ground floor line */}
              <div className="absolute bottom-4 left-0 right-0 h-1 bg-gray-300 rounded-full"></div>
              
              {/* Planker Spine representation */}
              <div className="absolute top-1/2 left-4 right-8 h-2 bg-green-500 rounded-full transform -rotate-12 origin-left transition-all duration-300 shadow-xs shadow-green-100"></div>
              
              {/* Forearms/Elbow under shoulders */}
              <div className="absolute bottom-4 left-1/3 w-1.5 h-8 bg-gray-700 rounded-full"></div>
              
              {/* Toe / feet support */}
              <div className="absolute bottom-4 left-6 w-2 h-3 bg-gray-700 rounded-xs"></div>
              
              {/* Head representation */}
              <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-green-500 border border-green-600 flex items-center justify-center">
                <span className="text-[7px] text-white">☺</span>
              </div>
              
              {/* Highlight Lines/Joint Dots */}
              <div className="absolute top-1/2 right-12 w-2 h-2 rounded-full bg-green-600"></div> {/* Neck */}
              <div className="absolute top-[48%] left-1/2 w-2 h-2 rounded-full bg-green-600"></div> {/* Waist */}
              <div className="absolute top-[60%] left-1/3 w-2 h-2 rounded-full bg-green-600"></div> {/* Elbow joint */}
            </div>

            <div className="text-[10px] text-gray-400 mt-2 text-center pb-2">
              头部、肩部、臀部、脚踝形成一条直线
            </div>
          </div>

          {/* Guidelines Checklist */}
          <div className="space-y-3 flex-1" id="correct-checkpoints">
            <div className="flex items-start gap-3 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
              <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold shrink-0">
                1
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-800">首选项：肘部在肩膀下方</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">肘关节成90度，垂直于地面，避免肩膀过度承受压力而发酸疲劳。</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
              <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold shrink-0">
                2
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-800">核心肌群：强力收紧核心</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">腹部向脊柱方向吸气，保持紧绷，像随时准备迎接冲击一样发力。</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
              <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold shrink-0">
                3
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-800">下肢要领：夹紧臂部，大腿绷直</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">脚尖受力，双腿伸直，臀部不要松懈下垂，锁死盆底肌，全身紧绷一体。</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between" id="error-content">
          {/* Secondary selection for errors */}
          <div className="grid grid-cols-3 gap-2 mb-4" id="error-sub-tabs">
            <button
              onClick={() => setSelectedError('sag')}
              className={`py-2 rounded-lg text-[11px] font-bold border transition-all ${
                selectedError === 'sag'
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'
              }`}
              id="error-tab-sag"
            >
              1. 塌腰
            </button>
            <button
              onClick={() => setSelectedError('butt')}
              className={`py-2 rounded-lg text-[11px] font-bold border transition-all ${
                selectedError === 'butt'
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'
              }`}
              id="error-tab-butt"
            >
              2. 撅臀
            </button>
            <button
              onClick={() => setSelectedError('head')}
              className={`py-2 rounded-lg text-[11px] font-bold border transition-all ${
                selectedError === 'head'
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'
              }`}
              id="error-tab-head"
            >
              3. 低头
            </button>
          </div>

          {/* Dynamic illustration showing error details */}
          <div className="relative border border-red-100 bg-red-50/20 rounded-2xl p-4 mb-4 flex flex-col items-center justify-center h-44 overflow-hidden">
            <span className="absolute top-2 right-2 text-[10px] text-red-500 font-bold bg-red-50 px-2 py-0.5 rounded-full flex items-center gap-1">
              <ShieldAlert size={10} /> 严禁此姿势
            </span>

            {/* Error shapes representations */}
            {selectedError === 'sag' && (
              <div className="w-full max-w-64 h-24 relative mt-4">
                <div className="absolute bottom-4 left-0 right-0 h-1 bg-gray-300 rounded-full"></div>
                {/* Sagging middle spine */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 250 80">
                  {/* Curving down path */}
                  <path d="M 40 45 Q 120 70 200 45" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
                  {/* Head representing sag */}
                  <circle cx="210" cy="40" r="10" fill="#EF4444" />
                  {/* Forearms */}
                  <line x1="120" y1="58" x2="120" y2="76" stroke="#4B5563" strokeWidth="3" />
                  {/* Arrow pointing down warnings */}
                  <g transform="translate(110, 20)">
                    <path d="M 10 0 L 10 20 M 5 15 L 10 20 L 15 15" stroke="#EF4444" strokeWidth="2.5" fill="none" />
                  </g>
                </svg>
                <span className="absolute bottom-1 right-2 text-[8px] text-red-500 font-semibold">腰椎过度受压</span>
              </div>
            )}

            {selectedError === 'butt' && (
              <div className="w-full max-w-64 h-24 relative mt-4">
                <div className="absolute bottom-4 left-0 right-0 h-1 bg-gray-300 rounded-full"></div>
                {/* Butt peaking up */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 250 80">
                  {/* Curving up pike path */}
                  <path d="M 40 50 Q 100 15 200 45" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="210" cy="40" r="10" fill="#EF4444" />
                  <line x1="120" y1="42" x2="120" y2="76" stroke="#4B5563" strokeWidth="3" />
                  {/* Arrow pointing up */}
                  <g transform="translate(90, 8)">
                    <path d="M 10 15 L 10 0 M 5 5 L 10 0 L 15 5" stroke="#EF4444" strokeWidth="2.5" fill="none" />
                  </g>
                </svg>
                <span className="absolute bottom-1 right-2 text-[8px] text-red-500 font-semibold">核心偷懒懈怠</span>
              </div>
            )}

            {selectedError === 'head' && (
              <div className="w-full max-w-64 h-24 relative mt-4">
                <div className="absolute bottom-4 left-0 right-0 h-1 bg-gray-300 rounded-full"></div>
                {/* Hanging head representation */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 250 80">
                  <path d="M 40 45 L 200 45" fill="none" stroke="#EF4444" strokeWidth="4" />
                  {/* Head drooped way below scale */}
                  <circle cx="205" cy="58" r="10" fill="#EF4444" />
                  <line x1="120" y1="45" x2="120" y2="76" stroke="#4B5563" strokeWidth="3" />
                  {/* Arrow pointing down at neck */}
                  <g transform="translate(180, 18)">
                    <path d="M 10 0 L 10 15 M 5 10 L 10 15 L 15 10" stroke="#EF4444" strokeWidth="2" fill="none" />
                  </g>
                </svg>
                <span className="absolute bottom-1 right-2 text-[8px] text-red-500 font-semibold">颈椎过度代偿</span>
              </div>
            )}
          </div>

          {/* Warning Descriptions */}
          <div className="bg-red-50/50 p-4 border border-red-100 rounded-2xl flex-1 flex flex-col justify-center animate-in fade-in duration-200" id="error-explain">
            {selectedError === 'sag' && (
              <div>
                <h4 className="text-xs font-black text-red-700 flex items-center gap-1.5">
                  <ShieldAlert size={14} className="stroke-[2.5]" /> 错误动作1：塌腰
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] ${riskInfo.sag.className}`}>
                    {riskInfo.sag.label}
                  </span>
                </h4>
                <p className="text-[11px] text-red-650 mt-1 font-bold">
                  说明：{riskInfo.sag.reason}
                </p>
                <p className="text-[11px] text-red-600/90 mt-1 leading-relaxed">
                  塌腰会导致腹部肌群脱离工作，而全身重量将直接积压在腰椎节段，极易引发腰肌劳损和下腰背酸痛，必须保持夹臀收腹！
                </p>
              </div>
            )}

            {selectedError === 'butt' && (
              <div>
                <h4 className="text-xs font-black text-red-700 flex items-center gap-1.5">
                  <ShieldAlert size={14} className="stroke-[2.5]" /> 错误动作2：撅臀
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] ${riskInfo.butt.className}`}>
                    {riskInfo.butt.label}
                  </span>
                </h4>
                <p className="text-[11px] text-red-650 mt-1 font-bold">
                  说明：{riskInfo.butt.reason}
                </p>
                <p className="text-[11px] text-red-600/90 mt-1 leading-relaxed">
                  臀部过分翘起，把本应由腹部发力的重力负荷转移到了双脚和大腿前面，导致对核心肌肉的代偿性卸力。
                </p>
              </div>
            )}

            {selectedError === 'head' && (
              <div>
                <h4 className="text-xs font-black text-red-700 flex items-center gap-1.5">
                  <ShieldAlert size={14} className="stroke-[2.5]" /> 错误动作3：低头
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] ${riskInfo.head.className}`}>
                    {riskInfo.head.label}
                  </span>
                </h4>
                <p className="text-[11px] text-red-650 mt-1 font-bold">
                  说明：{riskInfo.head.reason}
                </p>
                <p className="text-[11px] text-[#C93B32] mt-1 leading-relaxed">
                  头部垂下或下探，会导致颈椎和上斜方肌过度紧绷与借力，极易在几组练习后产生颈椎或上背部的代偿发酸。
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pro tip bottom card */}
      <div className="mt-4 p-3 bg-gray-50 border border-gray-100/50 rounded-xl flex items-center gap-2.5">
        <Award size={18} className="text-amber-500 shrink-0" />
        <span className="text-[11px] text-gray-500 leading-normal">
          <strong>教练秘籍：</strong>每次感觉撑不住时，夹紧臀部5秒钟，可以瞬间激活前锯肌和下腹部肌肉，多撑15秒！
        </span>
      </div>
    </div>
  );
}
