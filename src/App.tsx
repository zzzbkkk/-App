import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame,
  Trophy,
  TrendingUp,
  Play,
  ChevronLeft,
  BookOpen,
  Calendar,
  AlertCircle,
  Share2,
} from 'lucide-react';

import { WorkoutLog, UserStats, FEEDBACK_LABELS, BodyFeedbackType } from './types';
import {
  getWorkoutLogs,
  saveWorkoutLog,
  calculateStats,
  clearLogs,
  formatTime,
  getLocalDateStr
} from './data';

import TrendChart from './components/TrendChart';
import CalendarView from './components/CalendarView';
import Tutorials from './components/Tutorials';
import ShareCard from './components/ShareCard';
import SimulatorHeader from './components/SimulatorHeader';

export default function App() {
  // Navigation: 'home' | 'history' | 'tutorial'
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'tutorial'>('home');

  // Active workout flow: null | 'preparing' | 'timer' | 'result' | 'share'
  const [workoutFlow, setWorkoutFlow] = useState<'preparing' | 'timer' | 'result' | 'share' | null>(null);

  // States for timer
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Completed workout cached duration
  const [completedDuration, setCompletedDuration] = useState<number>(0);
  const [selectedFeedback, setSelectedFeedback] = useState<BodyFeedbackType>('normal');

  // Load and cache training logs
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    bestStreak: 0,
    firstDuration: 0,
    bestDuration: 0,
    improvement: 0,
  });

  const [newLogToShare, setNewLogToShare] = useState<WorkoutLog | null>(null);
  const [currentSessionSavedRecord, setCurrentSessionSavedRecord] = useState<WorkoutLog | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  // Splash & Welcome onboarding states
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showWelcome, setShowWelcome] = useState<boolean>(false);

  // Initialize data on component mount
  useEffect(() => {
    const loadedLogs = getWorkoutLogs();
    setLogs(loadedLogs);
    setStats(calculateStats(loadedLogs));

    if (typeof window !== 'undefined') {
      (window as Window & { __PLANK_CLEAR_LOCAL_DATA__?: () => void }).__PLANK_CLEAR_LOCAL_DATA__ = () => {
        resetTrainingData();
      };
    }

    // Determine onboarding redirect logic
    const isNotFirst = localStorage.getItem('plank_app_has_opened');
    const timer = setTimeout(() => {
      setShowSplash(false);
      if (!isNotFirst) {
        setShowWelcome(true);
      }
    }, 1300); // 1.3 seconds elegant branded launch delay

    return () => clearTimeout(timer);
  }, []);

  const handleStartFirstTime = () => {
    localStorage.setItem('plank_app_has_opened', 'true');
    setShowWelcome(false);
    triggerToast('欢迎开启平板支撑训练！');
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const resetTrainingData = () => {
    clearLogs();
    localStorage.removeItem('plank_app_has_opened');
    setLogs([]);
    setStats(calculateStats([]));
    setTimerSeconds(0);
    setIsTimerRunning(false);
    setCompletedDuration(0);
    setSelectedFeedback('normal');
    setNewLogToShare(null);
    setCurrentSessionSavedRecord(null);
    setWorkoutFlow(null);
    setActiveTab('home');
    setShowWelcome(false);
    setShowClearConfirm(false);
    triggerToast('训练记录已清除');
  };

  const todayStr = getLocalDateStr(0);
  const hasTrainingLogs = logs.length > 0;
  const trainedToday = logs.some(log => log.date === todayStr);
  const homeCtaLabel = !hasTrainingLogs ? '开始第一次训练' : trainedToday ? '再次训练' : '开始训练';
  const homeStatusTitle = !hasTrainingLogs ? '还没有训练记录' : trainedToday ? '今日已训练' : '今日未训练';
  const homeStatusDesc = !hasTrainingLogs
    ? '完成第一次训练，开启成长记录'
    : trainedToday
      ? '已完成今日目标，明天继续保持'
      : '今天训练一次即可保持连续记录';
  const validTrendLogs = logs.filter(log => log.duration >= 10);
  const nextGrowthGoal = !hasTrainingLogs
    ? { progress: '', message: '完成第一次训练，开启成长记录', percent: 0 }
    : stats.bestDuration < 60
      ? {
        progress: `${stats.bestDuration}s / 60s`,
        message: `距离60秒目标还差${60 - stats.bestDuration}秒`,
        percent: Math.min((stats.bestDuration / 60) * 100, 100),
      }
      : {
        progress: `${stats.bestDuration}s / 90s`,
        message: '挑战90秒核心耐力',
        percent: Math.min((stats.bestDuration / 90) * 100, 100),
      };
  const trainingStage = timerSeconds < 10
    ? { title: '启动阶段', desc: '调整呼吸，进入状态' }
    : timerSeconds < 30
      ? { title: '稳定阶段', desc: '保持身体一条直线' }
      : timerSeconds < 60
        ? { title: '耐力阶段', desc: '核心开始发力，坚持住' }
        : { title: '突破阶段', desc: '正在挑战个人耐力上限' };
  const monthlyLogs = logs.filter(log => {
    const logDate = new Date(`${log.date}T00:00:00`);
    const now = new Date();
    return logDate.getFullYear() === now.getFullYear() && logDate.getMonth() === now.getMonth();
  });
  const monthlyTotalDuration = monthlyLogs.reduce((sum, log) => sum + log.duration, 0);
  const monthlyBestDuration = monthlyLogs.length > 0 ? Math.max(...monthlyLogs.map(log => log.duration)) : 0;

  const createPreviewLog = (duration: number): WorkoutLog => {
    const firstLog = logs.length > 0 ? [...logs].sort((a, b) => a.date.localeCompare(b.date))[0] : null;
    const firstDuration = firstLog ? firstLog.duration : duration;
    const improvementPerc = firstDuration > 0 ? Math.round(((duration - firstDuration) / firstDuration) * 100) : 0;

    return {
      id: 'temp-share-tag',
      date: todayStr,
      createdAt: new Date().toISOString(),
      duration,
      feedback: selectedFeedback,
      improvementPerc
    };
  };

  const withLogOnce = (baseLogs: WorkoutLog[], log: WorkoutLog | null): WorkoutLog[] => {
    if (!log) return baseLogs;
    return baseLogs.some(item => item.id === log.id) ? baseLogs : [...baseLogs, log];
  };

  const resultPreviewLog = completedDuration > 0 ? createPreviewLog(completedDuration) : null;
  const resultStats = calculateStats(withLogOnce(logs, resultPreviewLog));
  const achievementMessage = resultStats.streak >= stats.bestStreak && resultStats.streak > 0
    ? '🔥 正在刷新你的连续训练纪录'
    : completedDuration >= stats.bestDuration
      ? '🎉 创造新的个人最佳纪录'
      : '✅ 今天已完成训练，连续记录已保留';
  const shareSourceLog = newLogToShare ?? resultPreviewLog;
  const shareStats = calculateStats(withLogOnce(logs, shareSourceLog));

  const saveWorkoutRecord = (duration: number, feedback: WorkoutLog['feedback']): WorkoutLog | null => {
    if (duration < 1) {
      triggerToast('训练时间过短，本次未计入正式日志');
      return null;
    }

    if (currentSessionSavedRecord) {
      return currentSessionSavedRecord;
    }

    const savedLog = saveWorkoutLog(duration, feedback);
    const updatedLogs = getWorkoutLogs();
    setLogs(updatedLogs);
    setStats(calculateStats(updatedLogs));
    setNewLogToShare(savedLog);
    setCurrentSessionSavedRecord(savedLog);
    return savedLog;
  };

  // Active Workout: Timer ticked
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && workoutFlow === 'timer') {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, workoutFlow]);

  // Actions
  const handleStartWorkoutFlow = () => {
    setWorkoutFlow('preparing');
  };

  const handleConfirmStartTimer = () => {
    setTimerSeconds(0);
    setCompletedDuration(0);
    setNewLogToShare(null);
    setCurrentSessionSavedRecord(null);
    setWorkoutFlow('timer');
    setIsTimerRunning(true);
  };

  const handlePauseResumeTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleEndWorkout = () => {
    setIsTimerRunning(false);
    setCompletedDuration(timerSeconds);
    setWorkoutFlow('result');
    setSelectedFeedback('normal'); // default selection
    setNewLogToShare(null);
    setCurrentSessionSavedRecord(null);
  };

  const handleShareFromResult = () => {
    const savedLog = saveWorkoutRecord(completedDuration, selectedFeedback);
    if (savedLog) {
      setWorkoutFlow('share');
    }
  };

  // Submit Result
  const handleSaveAndReturnHome = () => {
    if (completedDuration < 1) {
      triggerToast('训练时间过短，本次未计入正式日志');
      setWorkoutFlow(null);
      return;
    }

    const savedLog = saveWorkoutRecord(completedDuration, selectedFeedback);
    if (!savedLog) {
      setWorkoutFlow(null);
      return;
    }

    setWorkoutFlow(null);
    setActiveTab('home');
    triggerToast(`打卡成功！已支撑了 ${formatTime(completedDuration)}`);
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] flex flex-col justify-between text-black antialiased font-sans w-full overflow-x-hidden" id="simulator-viewport">
      
      {/* 1. Header Showcase (Desktop/Tablet design frame) */}
      <header className="hidden md:flex pt-6 px-12 pb-3 items-end justify-between w-full max-w-5xl mx-auto shrink-0 select-none">
        <div className="space-y-0.5">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Plank Habit</h1>
          <p className="text-gray-400 text-xs font-semibold">iOS Clean Minimalism Showcase • v1.0</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white px-4 py-1.5 rounded-2xl shadow-3xs border border-gray-100/60 flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 bg-[#FF3B30] rounded-full animate-pulse"></div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-600">System Ready</span>
          </div>
        </div>
      </header>

      {/* 2. Main content area wrapper */}
      <main className="flex-grow flex items-center justify-center p-0 md:p-3 select-none w-full">
        {/* Dynamic Toast overlay indicator */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              className="fixed top-8 z-50 bg-neutral-950 border border-neutral-900/40 text-white rounded-full px-5 py-2.5 shadow-xl text-xs font-bold tracking-wide flex items-center gap-2"
              id="global-toast"
            >
              <span className="w-2 h-2 rounded-full bg-[#FF3B30] animate-pulse border border-white"></span>
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main iPhone/iPad Simulated Container Body with Physical Bezel */}
        <div className="w-full max-w-md md:max-w-[365px] bg-white md:rounded-[48px] md:shadow-2xl overflow-hidden flex flex-col h-screen md:h-[750px] border border-transparent md:border-[8px] md:border-black relative shrink-0" id="ios-device-mock">
          
          {/* iOS bar */}
          <SimulatorHeader />

          {/* Onboarding Overlays: Splash & Welcome */}
          <AnimatePresence mode="wait">
            {showSplash && (
              <motion.div
                key="splash-overlay"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-50 bg-white flex flex-col justify-between py-16 px-6 select-none"
                id="splash-page"
              >
                {/* Spacer to push content to middle */}
                <div className="flex-1" />

                {/* Center visual elements */}
                <div className="flex flex-col items-center text-center space-y-4">
                  {/* Red ambient background glow slightly behind the flame icon */}
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-24 h-24 bg-[#FF3B30]/10 rounded-full blur-2xl animate-pulse"></div>
                    <div className="relative w-16 h-16 bg-[#FF3B30] rounded-3xl shadow-lg flex items-center justify-center text-white text-3xl">
                      🔥
                    </div>
                  </div>
                  
                  <div className="space-y-0.5 mt-2">
                    <h1 className="text-xl font-extrabold tracking-tight text-gray-900 font-sans">
                      平板支撑训练
                    </h1>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest font-mono">
                      Plank Habit
                    </p>
                  </div>
                </div>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Footer Brand Slogans */}
                <div className="text-center space-y-1 mt-auto">
                  <p className="text-xs font-bold text-gray-700 leading-normal">
                    “坚持一次很简单”
                  </p>
                  <p className="text-xs font-bold text-[#FF3B30] leading-normal font-sans">
                    “坚持一年很厉害”
                  </p>
                  <p className="text-[9px] text-gray-300 font-medium font-mono mt-2">
                    VER 1.1.0 • SHIELD SECURED
                  </p>
                </div>
              </motion.div>
            )}

            {!showSplash && showWelcome && (
              <motion.div
                key="welcome-overlay"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 26 }}
                className="absolute inset-0 z-45 bg-white flex flex-col justify-between p-6 pt-12 select-none"
                id="welcome-page"
              >
                {/* Top Brand Banner */}
                <div className="text-center space-y-2 mt-2">
                  <div className="relative inline-flex items-center justify-center mx-auto">
                    <div className="absolute w-16 h-16 bg-[#FF3B30]/10 rounded-full blur-xl animate-pulse"></div>
                    <div className="relative w-12 h-12 bg-[#FFF2F1] rounded-2xl flex items-center justify-center text-xl shadow-3xs border border-red-100/50">
                      🔥
                    </div>
                  </div>
                  <h2 className="text-lg font-black text-gray-950 tracking-tight leading-snug">
                    欢迎来到平板支撑训练
                  </h2>
                  <p className="text-[11px] text-gray-500 max-w-[240px] mx-auto font-medium leading-relaxed">
                    帮助你从<span className="text-[#FF3B30] font-extrabold mx-0.5">偶尔训练</span>变成<span className="text-gray-900 font-extrabold mx-0.5">持续训练</span>
                  </p>
                </div>

                {/* Center Value Proposition Cards */}
                <div className="space-y-2.5 my-auto py-2" id="welcome-value-cards">
                  {/* Value 1 */}
                  <div className="p-3.5 bg-red-50/40 border border-red-100/20 rounded-2xl flex items-start gap-3">
                    <span className="w-4.5 h-4.5 rounded-full bg-[#FF3B30] text-white flex items-center justify-center shrink-0 font-bold text-[10px] shadow-3xs mt-0.5">
                      ✓
                    </span>
                    <div className="space-y-0.5">
                      <h4 className="text-[11px] font-black text-gray-950">记录成长</h4>
                      <p className="text-[9.5px] text-gray-400 font-medium leading-normal">
                        精准记录每日精确支撑秒数，直观呈现核心力量的前后增幅对比。
                      </p>
                    </div>
                  </div>

                  {/* Value 2 */}
                  <div className="p-3.5 bg-neutral-50/70 border border-neutral-100/50 rounded-2xl flex items-start gap-3">
                    <span className="w-4.5 h-4.5 rounded-full bg-[#FF3B30] text-white flex items-center justify-center shrink-0 font-bold text-[10px] shadow-3xs mt-0.5">
                      ✓
                    </span>
                    <div className="space-y-0.5">
                      <h4 className="text-[11px] font-black text-gray-950">保持连续训练</h4>
                      <p className="text-[9.5px] text-gray-400 font-medium leading-normal">
                        智能日历打卡与连胜统计，用看得见的习惯徽章激励你度过每一次懈怠。
                      </p>
                    </div>
                  </div>

                  {/* Value 3 */}
                  <div className="p-3.5 bg-neutral-50/70 border border-neutral-100/50 rounded-2xl flex items-start gap-3">
                    <span className="w-4.5 h-4.5 rounded-full bg-[#FF3B30] text-white flex items-center justify-center shrink-0 font-bold text-[10px] shadow-3xs mt-0.5">
                      ✓
                    </span>
                    <div className="space-y-0.5">
                      <h4 className="text-[11px] font-black text-gray-950">建立运动习惯</h4>
                      <p className="text-[9.5px] text-gray-400 font-medium leading-normal">
                        无需设备、无门槛，对地心引力的每一次抵抗，都是核心蜕变。
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Interactions */}
                <div className="space-y-2.5 pb-2">
                  <button
                    onClick={handleStartFirstTime}
                    className="w-full py-3.5 bg-[#FF3B30] hover:bg-red-650 active:scale-98 text-white rounded-[20px] text-xs font-black transition-all shadow-md shadow-red-200/40 flex items-center justify-center gap-1 cursor-pointer"
                    id="btn-welcome-start"
                  >
                    开始第一次训练
                  </button>
                  <div className="text-center space-y-0.5 text-[9px] text-gray-400 font-medium leading-normal">
                    <p>无需注册 • 无需填写资料</p>
                    <p>立即开始你的核心挑战</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Application content area */}
          <div className="flex-1 overflow-y-auto bg-stone-50/50 pb-20 relative scrollbar-none" id="app-body-scroll-container">
          
          {/* Workouts Flow Sub-Router Pages (Overrides standard view when active) */}
          <AnimatePresence mode="wait">
            
            {/* 1. PREPARING PAGE */}
            {workoutFlow === 'preparing' && (
              <motion.div
                key="preparing-page"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="p-6 flex flex-col justify-between h-full bg-white relative z-10"
                id="view-preparing"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <button
                      onClick={() => setWorkoutFlow(null)}
                      className="flex items-center gap-1 text-xs text-gray-500 font-bold hover:text-gray-800 cursor-pointer"
                      id="prep-back-btn"
                    >
                      <ChevronLeft size={16} /> 返回首页
                    </button>
                  </div>

                  <h2 className="text-2xl font-black text-black tracking-tight mb-1">运动前准备要领</h2>
                  <p className="text-gray-400 text-[11px] leading-relaxed mb-4 font-medium">开始您的平板支撑之前，请确保以下四大动作要领准备：</p>

                  <div className="space-y-2.5" id="prep-checkpoint-cards">
                    {/* Checkpoint 1 */}
                    <div className="p-3 bg-neutral-50 border border-neutral-150/40 rounded-2xl flex gap-3 items-center">
                      <span className="w-6 h-6 rounded-full bg-[#FFF2F1] text-[#FF3B30] flex items-center justify-center shrink-0 font-extrabold text-xs">✓</span>
                      <div>
                        <h4 className="text-xs font-black text-slate-800">收紧核心</h4>
                      </div>
                    </div>

                    {/* Checkpoint 2 */}
                    <div className="p-3 bg-[#F9F9F9] border border-neutral-150/40 rounded-2xl flex gap-3 items-center">
                      <span className="w-6 h-6 rounded-full bg-[#FFF2F1] text-[#FF3B30] flex items-center justify-center shrink-0 font-extrabold text-xs">✓</span>
                      <div>
                        <h4 className="text-xs font-black text-slate-800">身体保持一条直线</h4>
                      </div>
                    </div>

                    {/* Checkpoint 3 */}
                    <div className="p-3 bg-[#F9F9F9] border border-neutral-150/40 rounded-2xl flex gap-3 items-center">
                      <span className="w-6 h-6 rounded-full bg-[#FFF2F1] text-[#FF3B30] flex items-center justify-center shrink-0 font-extrabold text-xs">✓</span>
                      <div>
                        <h4 className="text-xs font-black text-slate-800">不要塌腰</h4>
                      </div>
                    </div>

                    {/* Checkpoint 4 */}
                    <div className="p-3 bg-[#F9F9F9] border border-neutral-150/40 rounded-2xl flex gap-3 items-center">
                      <span className="w-6 h-6 rounded-full bg-[#FFF2F1] text-[#FF3B30] flex items-center justify-center shrink-0 font-extrabold text-xs">✓</span>
                      <div>
                        <h4 className="text-xs font-black text-slate-800">肘部位于肩膀正下方</h4>
                      </div>
                    </div>

                    {/* Safety Hint */}
                    <div className="p-3.5 bg-red-50/50 border border-red-100 rounded-2xl flex gap-2 items-start mt-2">
                      <AlertCircle size={14} className="text-[#FF3B30] shrink-0 mt-0.5" />
                      <span className="text-[10px] text-red-650 font-black leading-snug">
                        提示：主观感到下背部或腰部不适请立即停止训练
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setWorkoutFlow(null);
                      setActiveTab('tutorial');
                    }}
                    className="w-full py-3 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-2xl text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    id="view-tutorial-btn"
                  >
                    <BookOpen size={12} /> 查看图文动作教学
                  </button>

                  <button
                    onClick={handleConfirmStartTimer}
                    className="w-full py-4 bg-[#FF3B30] hover:bg-red-650 text-white rounded-[24px] text-sm font-bold transition-all shadow-lg shadow-red-200/50 flex items-center justify-center gap-1.5 cursor-pointer"
                    id="confirm-start-workout"
                  >
                    开始训练
                  </button>
                </div>
              </motion.div>
            )}

            {/* 2. TIMER PAGE */}
            {workoutFlow === 'timer' && (
              <motion.div
                key="timer-page"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="p-6 flex flex-col justify-between h-full bg-white text-black relative z-10"
                id="view-timer"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="flex items-center gap-1.5 text-[9px] font-bold text-[#FF3B30] bg-[#FFF2F1] border border-red-100/50 px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                      <span className="w-1.5 h-1.5 bg-[#FF3B30] rounded-full animate-pulse"></span>
                      训练进行中
                    </span>
                    <button
                      onClick={() => {
                        if (confirm('确定要放弃当下正在进行的平板支撑计时吗？本次成绩将不会计入打卡日历！')) {
                          setWorkoutFlow(null);
                        }
                      }}
                      className="text-xs text-gray-400 hover:text-black font-semibold cursor-pointer"
                      id="timer-exit-btn"
                    >
                      结束训练
                    </button>
                  </div>

                  <div className="text-center mt-4">
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[9px] mb-1">当前训练时长</p>
                    <h2 className="text-6.5xl font-extrabold tabular-nums tracking-tight text-black" id="timer-number">
                      {formatTime(timerSeconds)}
                    </h2>
                  </div>

                  <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 mt-6 text-center shadow-3xs">
                    <p className="text-[10px] font-black text-[#FF3B30] tracking-wide">{trainingStage.title}</p>
                    <p className="text-[11px] text-gray-500 font-bold mt-1">{trainingStage.desc}</p>
                  </div>

                  <div className="bg-[#FFF2F1] text-[#FF3B30] px-4 py-2 rounded-full text-[11px] font-bold my-6 italic text-center border border-red-100/30">
                    — 收紧核心，保持身体稳定
                  </div>

                  {/* Posture checklist prompts */}
                  <div className="space-y-3 w-full" id="timer-checkpoints-list">
                    <div className="flex items-center gap-3.5 p-3.5 bg-[#F9F9F9] rounded-2xl border border-gray-100/40">
                      <div className="w-8 h-8 bg-white rounded-xl shadow-3xs flex items-center justify-center text-sm shrink-0 border border-gray-100/50 font-bold text-emerald-500">
                        ✓
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-black font-sans">身体保持平直</p>
                        <p className="text-[9px] text-gray-400 leading-none mt-1">头部、肩、臀部、脚踝成一直线</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3.5 p-3.5 bg-[#F9F9F9] rounded-2xl border border-gray-100/40">
                      <div className="w-8 h-8 bg-white rounded-xl shadow-3xs flex items-center justify-center text-sm shrink-0 border border-gray-100/50 font-bold text-emerald-500">
                        ✓
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-black font-sans">大臂垂直地面</p>
                        <p className="text-[9px] text-gray-400 leading-none mt-1">肘关节直压于肩膀的正下方受力</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Control Bar */}
                <div className="flex gap-3 mt-8 relative z-10" id="timer-controls">
                  <button
                    onClick={handlePauseResumeTimer}
                    className={`flex-1 py-4 rounded-[24px] text-xs font-bold transition-all cursor-pointer ${
                      isTimerRunning
                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        : 'bg-[#FF3B30] text-white hover:bg-red-650'
                    }`}
                    id="timer-control-toggle"
                  >
                    {isTimerRunning ? '暂停计时' : '继续训练'}
                  </button>

                  <button
                    onClick={handleEndWorkout}
                    className="flex-1 py-4 bg-[#FF3B30] hover:bg-red-650 text-white rounded-[24px] text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-red-100"
                    id="timer-control-end"
                  >
                    结束本次
                  </button>
                </div>
              </motion.div>
            )}

            {/* 3. RESULT VIEW PAGE */}
            {workoutFlow === 'result' && (
              <motion.div
                key="result-page"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="p-6 flex flex-col justify-between h-full bg-white relative z-10"
                id="view-result"
              >
                <div>
                  <div className="text-center mb-6">
                    <div className="w-12 h-12 bg-[#E8F9EE] text-[#34C759] rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold border border-green-200/45">
                      ✓
                    </div>
                    <h2 className="text-xl font-extrabold text-black">训练完成</h2>
                    <p className="text-gray-400 text-xs mt-1">本次坚持 {completedDuration} 秒</p>
                  </div>

                  {/* Summary performance card */}
                  <div className="bg-[#F9F9F9] rounded-3xl p-5 border border-gray-100/80 flex flex-col mb-3">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider text-center">本次战绩</p>
                    <h1 className="text-4.5xl font-extrabold text-black font-mono tracking-tight text-center my-1.5" id="result-time-header">
                      {formatTime(completedDuration)}
                    </h1>
                    <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 mt-1.5">
                      <div className="text-center">
                        <div className="text-[10px] text-gray-400 font-bold">历史最佳</div>
                        <div className="text-xs font-extrabold text-gray-800 font-mono mt-0.5" id="result-historics-best">
                          {formatTime(resultStats.bestDuration)}
                        </div>
                      </div>
                      <div className="text-center border-l border-gray-100">
                        <div className="text-[10px] text-gray-400 font-bold">连续打卡</div>
                        <div className="text-xs font-extrabold text-gray-800 font-mono mt-0.5" id="result-history-streak">
                          {resultStats.streak}天
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3 px-4 py-3 rounded-2xl bg-[#FFF2F1] border border-red-100/50 text-[#FF3B30] text-xs font-black text-center">
                    {achievementMessage}
                  </div>

                  {/* Stat: Improvement percentage feedback card compared with first training */}
                  <div className="flex items-center justify-between bg-emerald-50 px-4 py-3 rounded-2xl border border-emerald-100 mb-5 animate-in fade-in duration-200">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <TrendingUp size={16} />
                      </div>
                      <div>
                        <span className="text-[9px] text-emerald-600 font-black block leading-none">核心力量提升</span>
                        <span className="text-xs font-extrabold text-emerald-700 leading-normal mt-0.5 block">
                          比第一次提升：+{resultStats.improvement}%
                        </span>
                      </div>
                    </div>
                    <span className="text-[8.5px] font-black text-emerald-600 bg-white border border-emerald-100/50 px-2.5 py-0.5 rounded-full shrink-0">进步可见</span>
                  </div>

                  {/* Feedback feedback section */}
                  <div className="mb-5">
                    <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">今天这个难度感觉如何？</h4>
                    <div className="grid grid-cols-2 gap-2.5" id="feedback-grid">
                      {(Object.keys(FEEDBACK_LABELS) as BodyFeedbackType[]).map(key => {
                        const styleDesc = FEEDBACK_LABELS[key];
                        const isSelected = selectedFeedback === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setSelectedFeedback(key)}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#FFF2F1] text-[#FF3B30] border-red-200/60 shadow-3xs'
                                : 'bg-white text-gray-500 border-gray-100 hover:bg-[#F9F9F9]'
                            }`}
                            id={`feedback-element-${key}`}
                          >
                            <span className="text-base leading-none">{styleDesc.emoji}</span>
                            <span className="text-xs font-semibold leading-none">{styleDesc.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Helpful recovery guidance prompt */}
                  <div className="p-3.5 bg-[#F9F9F9] border border-gray-100/60 rounded-2xl text-[10px] text-gray-400 leading-normal flex gap-2">
                    <AlertCircle size={14} className="text-[#FF3B30] shrink-0 mt-0.5" />
                    <span>今日训练已保存在你的本地！核心收缩剧烈，推荐在完成后拱脊拉伸下腹与肩肌。</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    onClick={handleShareFromResult}
                    className="w-full py-3 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-[24px] text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    id="trigger-share-btn"
                  >
                    <Share2 size={12} /> 生成分享励志卡片
                  </button>

                  <button
                    onClick={handleSaveAndReturnHome}
                    className="w-full py-4 bg-[#FF3B30] hover:bg-red-650 text-white rounded-[24px] text-sm font-bold transition-all shadow-lg shadow-red-200/50 flex items-center justify-center gap-1 cursor-pointer"
                    id="finish-workout-btn"
                  >
                    保存记录 & 完成打卡
                  </button>
                </div>
              </motion.div>
            )}

            {/* 4. SHARE CARD PAGE */}
            {workoutFlow === 'share' && (
              <motion.div
                key="share-card-page"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="absolute inset-0 z-40 bg-zinc-50 flex flex-col justify-between"
                id="view-share-card-page"
              >
                <ShareCard
                  duration={shareSourceLog?.duration ?? completedDuration}
                  streak={shareStats.streak}
                  improvementPerc={shareStats.improvement}
                  onClose={() => {
                    setWorkoutFlow(null);
                  }}
                />
              </motion.div>
            )}

            {/* Standard Dashboard router (rendered if workoutFlow === null) */}
            {workoutFlow === null && (
              <motion.div
                key="dashboard-subviews"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-5"
                id="main-tabs-content"
              >
                {/* A. WORKOUT / HOME VIEW */}
                {activeTab === 'home' && (
                  <div className="space-y-5" id="tab-home-content">
                    
                    {/* Hello banner layout with stats board */}
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
                      {/* Ambient circle background */}
                      <div className="absolute -top-10 -right-10 w-28 h-28 bg-[#FFF2F1]/60 rounded-full blur-xl"></div>
                      
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-red-100/40 shrink-0 bg-[#FFF2F1]/80 flex items-center justify-center text-[#FF3B30]">
                          {/* Animated standard high-contrast workout icon */}
                          <Flame className="fill-[#FF3B30] animate-pulse" size={20} />
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900 tracking-tight" id="home-welcome">
                            平板支撑训练
                          </h3>
                          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">今天也坚持一下</p>
                        </div>
                      </div>

                      {/* iOS Bento styled statistics row */}
                      <div className="grid grid-cols-2 gap-3 mt-4" id="stats-dashboard-bento">
                        
                        {/* Streak Box */}
                        <div className="bg-[#FFF2F1] text-[#FF3B30] rounded-[24px] p-4 flex flex-col justify-between h-28 border border-red-100/40 relative">
                          <Flame size={18} className="stroke-[2.5]" />
                          <div>
                            <div className="text-2xl font-extrabold font-mono leading-none">{stats.streak} <span className="text-xs font-normal text-[#FF3B30]/80">天</span></div>
                            <div className="text-[9px] text-[#FF3B30] font-bold tracking-wide mt-1">连续训练天数</div>
                          </div>
                        </div>

                        {/* Peak Duration Box */}
                        <div className="bg-[#F9F9F9] text-black rounded-[24px] p-4 flex flex-col justify-between h-28 border border-gray-100/60">
                            <Trophy size={18} className="text-amber-500 fill-amber-500/10" />
                            <div>
                              <div className="text-2.5xl font-extrabold font-mono leading-none text-black">
                              {hasTrainingLogs ? formatTime(stats.bestDuration) : '--'}
                              </div>
                              <div className="text-[9px] text-gray-400 font-bold tracking-wide mt-1">历史最佳成绩</div>
                            </div>
                        </div>

                        {/* Total Training Count Box */}
                        <div className="bg-[#F9F9F9] text-black rounded-[24px] p-4 flex flex-col justify-between h-28 border border-gray-100/60">
                            <Calendar size={18} className="text-gray-400" />
                            <div>
                              <div className="text-2.5xl font-extrabold font-mono leading-none text-neutral-800">
                              {logs.length} 次
                              </div>
                              <div className="text-[9px] text-gray-400 font-bold tracking-wide mt-1">累计训练次数</div>
                            </div>
                        </div>

                        {/* Ratio improvement Box */}
                        <div className="bg-[#E8F9EE] text-[#34C759] rounded-[24px] p-4 flex flex-col justify-between h-28 border border-emerald-100">
                            <TrendingUp size={18} className="text-[#34C759]" />
                            <div>
                              <div className="text-2.5xl font-extrabold font-mono leading-none text-emerald-600">
                              {hasTrainingLogs ? `+${stats.improvement}%` : '--'}
                              </div>
                              <div className="text-[9px] text-emerald-600 font-bold tracking-wide mt-1">核心力量提升</div>
                            </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleStartWorkoutFlow}
                      className="w-full h-[72px] active:scale-[0.98] bg-[#FF3B30] text-white hover:bg-red-650 font-extrabold text-base rounded-[24px] tracking-wide transition-all shadow-xl shadow-red-200/60 flex items-center justify-center gap-2 cursor-pointer"
                      id="btn-go-prep"
                    >
                      <Play size={18} className="fill-white" />
                      {homeCtaLabel}
                    </button>

                    {/* Today status element */}
                    {(() => {
                      return (
                        <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-3xs relative overflow-hidden" id="today-task-card">
                          <div className={`absolute top-0 left-0 right-0 h-1.5 ${trainedToday ? 'bg-[#34C759]' : 'bg-[#FF3B30]'}`}></div>
                          
                          {/* Indicator Row */}
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">今日状态</span>
                              <div className="flex items-center gap-2 mt-1">
                                {trainedToday ? (
                                  <>
                                    <span className="w-2 h-2 rounded-full bg-[#34C759] animate-pulse"></span>
                                    <span className="text-xs font-black text-[#34C759]">{homeStatusTitle}</span>
                                  </>
                                ) : !hasTrainingLogs ? (
                                  <>
                                    <span className="w-2 h-2 rounded-full bg-[#FF3B30]"></span>
                                    <span className="text-xs font-black text-[#FF3B30]">{homeStatusTitle}</span>
                                  </>
                                ) : (
                                  <>
                                    <span className="w-2 h-2 rounded-full bg-[#FF3B30] animate-ping"></span>
                                    <span className="text-xs font-black text-[#FF3B30]">{homeStatusTitle}</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <span className="text-[10px] text-gray-400 font-mono font-bold bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100">{todayStr}</span>
                          </div>

                          {/* Fixed motivation text based strictly on state */}
                          <div className={`text-center px-4 py-3 rounded-2xl text-[11.5px] font-bold border mb-5 tracking-wide ${
                            trainedToday
                              ? 'bg-[#E8F9EE] text-[#34C759] border-emerald-100/50'
                              : 'bg-[#FFF2F1] text-[#FF3B30] border-red-100/50'
                          }`}>
                            {homeStatusDesc}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="text-center px-4 py-3 rounded-2xl text-[11.5px] font-black border bg-[#E8F9EE]/70 text-[#34C759] border-emerald-100/50">
                      <div className="text-[9px] opacity-70 mb-1">下一步成长目标</div>
                      {nextGrowthGoal.progress && (
                        <>
                          <div className="font-mono text-sm leading-none mb-2">{nextGrowthGoal.progress}</div>
                          <div className="h-1.5 bg-white/70 rounded-full overflow-hidden mb-2">
                            <div
                              className="h-full bg-[#34C759] rounded-full"
                              style={{ width: `${nextGrowthGoal.percent}%` }}
                            />
                          </div>
                        </>
                      )}
                      {nextGrowthGoal.message}
                    </div>

                    {/* Interactive Curve graph of recent workouts (Moved down to 3rd position in the homepage structure!) */}
                    {validTrendLogs.length >= 2 ? (
                      <TrendChart logs={validTrendLogs} />
                    ) : (
                      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-center text-xs text-gray-400">
                        {hasTrainingLogs ? '完成更多训练后，这里将展示你的成长趋势' : '完成第一次训练后，这里将展示你的成长趋势'}
                      </div>
                    )}
                  </div>
                )}

                {/* B. DETAILED RECORDS & CALENDAR VIEW */}
                {activeTab === 'history' && (
                  <div className="space-y-5 pb-24 animate-in fade-in slide-in-from-bottom-3 duration-250" id="tab-history-content">
                    
                    <div className="text-center bg-white p-5 rounded-3xl border border-gray-150 relative overflow-hidden">
                      <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#FFF2F1] rounded-full blur-xl opacity-60"></div>
                      <h3 className="text-[10px] font-bold text-gray-400 tracking-wider uppercase mb-1">连胜成就记录</h3>
                      <h1 className="text-4xl font-extrabold text-black font-mono tracking-tight flex items-center justify-center gap-1">
                        <Flame className="text-[#FF3B30] fill-[#FF3B30]" size={24} />
                        {stats.streak} <span className="text-gray-400 text-sm">天</span>
                      </h1>
                      
                      {stats.bestStreak > stats.streak ? (
                        <div className="mt-2 text-[10px] text-[#FF3B30] bg-[#FFF2F1] border border-red-100/40 py-1 px-3 rounded-full inline-block font-extrabold tracking-wide">
                          距离刷新纪录还差 {stats.bestStreak - stats.streak} 天
                        </div>
                      ) : (
                        <div className="mt-2 text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 py-1 px-3 rounded-full inline-block font-extrabold tracking-wide">
                          🎉 正在不断创造全新历史纪录！
                        </div>
                      )}

                      <div className="flex items-center justify-center gap-4 text-[10px] text-gray-500 border-t border-gray-100 pt-3 mt-3">
                        <span>当前打卡连续：<strong>{stats.streak}天</strong></span>
                        <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                        <span>历史最强连续：<strong>{stats.bestStreak}天</strong></span>
                      </div>
                    </div>

                    {/* Full monthly calendar panel */}
                    <CalendarView logs={logs} />

                    <div className="grid grid-cols-3 gap-2" id="monthly-stats-card">
                      <div className="bg-white rounded-2xl p-3 border border-gray-100 text-center shadow-3xs">
                        <div className="text-[9px] text-gray-400 font-bold tracking-wide">本月训练</div>
                        <div className="text-sm font-black text-gray-900 font-mono mt-1">{monthlyLogs.length}次</div>
                      </div>
                      <div className="bg-white rounded-2xl p-3 border border-gray-100 text-center shadow-3xs">
                        <div className="text-[9px] text-gray-400 font-bold tracking-wide">累计坚持</div>
                        <div className="text-sm font-black text-[#FF3B30] font-mono mt-1">{monthlyTotalDuration}秒</div>
                      </div>
                      <div className="bg-white rounded-2xl p-3 border border-gray-100 text-center shadow-3xs">
                        <div className="text-[9px] text-gray-400 font-bold tracking-wide">本月最佳</div>
                        <div className="text-sm font-black text-gray-900 font-mono mt-1">
                          {monthlyLogs.length > 0 ? `${monthlyBestDuration}秒` : '--'}
                        </div>
                      </div>
                    </div>

                    {/* Historical List Logs */}
                    <div className="bg-white rounded-3xl p-5 border border-gray-150">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">最近训练历史 ({logs.length})</h4>
                        {logs.length > 0 && (
                          <span className="text-[9px] text-gray-400 italic">最新记录位于下方</span>
                        )}
                      </div>

                      {logs.length === 0 ? (
                        <div className="text-center py-6 text-gray-400 text-xs">
                          暂无训练历史日志记录，撑一次试试。
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-50 max-h-56 overflow-y-auto pr-1" id="history-items-list">
                          {[...logs].reverse().map((log) => {
                            const feedbackInfo = log.feedback ? FEEDBACK_LABELS[log.feedback as BodyFeedbackType] : null;

                            return (
                              <div key={log.id} className="py-3 flex items-center justify-between text-xs">
                                <div>
                                  <div className="font-bold text-black font-mono tracking-tight">{log.date}</div>
                                  <div className="text-[10px] text-gray-400 mt-0.5">
                                    对首训练：+{log.improvementPerc}%
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {feedbackInfo && (
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold border ${feedbackInfo.color}`}>
                                      {feedbackInfo.emoji} {feedbackInfo.label}
                                    </span>
                                  )}
                                  <span className="font-mono font-bold text-[#FF3B30] bg-[#FFF2F1] px-2 py-0.5 rounded-lg">
                                    {formatTime(log.duration)}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="bg-white rounded-3xl p-5 border border-red-100/70 shadow-3xs" id="data-management-card">
                      <div className="mb-3">
                        <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">数据管理</h4>
                        <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                          清除后会回到新用户状态，历史成绩与连续记录无法恢复。
                        </p>
                      </div>
                      <button
                        onClick={() => setShowClearConfirm(true)}
                        className="w-full py-3 rounded-2xl bg-red-50 text-[#FF3B30] border border-red-200/70 text-xs font-black hover:bg-red-100/70 transition-colors cursor-pointer"
                        id="btn-clear-all-training-records"
                      >
                        清除所有训练记录
                      </button>
                    </div>
                  </div>
                )}

                {/* C. POSTURE TUTORIAL SCREEN */}
                {activeTab === 'tutorial' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-250" id="tab-tutorial-content">
                    <Tutorials />
                  </div>
                )}

              </motion.div>
            )}

          </AnimatePresence>

        </div>

        <AnimatePresence>
          {showClearConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-45 bg-black/25 flex items-center justify-center px-6"
              id="clear-records-confirm-dialog"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="w-full bg-white rounded-3xl p-5 shadow-2xl border border-red-100"
              >
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#FF3B30] flex items-center justify-center mb-3">
                  <AlertCircle size={20} />
                </div>
                <h3 className="text-base font-black text-gray-950">清除训练记录</h3>
                <p className="text-xs text-gray-500 leading-relaxed mt-2">
                  此操作将删除所有训练历史、连续训练天数、最佳成绩和成长数据，且无法恢复。
                </p>
                <div className="grid grid-cols-2 gap-2 mt-5">
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="py-3 rounded-2xl bg-gray-100 text-gray-600 text-xs font-black hover:bg-gray-200 transition-colors cursor-pointer"
                    id="btn-cancel-clear-records"
                  >
                    取消
                  </button>
                  <button
                    onClick={resetTrainingData}
                    className="py-3 rounded-2xl bg-red-50 text-[#FF3B30] border border-red-200/70 text-xs font-black hover:bg-red-100/70 transition-colors cursor-pointer"
                    id="btn-confirm-clear-records"
                  >
                    确认清除
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* BOTTOM NAVIGATION TAB-BAR */}
        {workoutFlow === null && (
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-100 flex items-center justify-around z-20" id="ios-tab-bar">
            {/* Nav Home */}
            <button
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer relative ${
                activeTab === 'home' ? 'text-[#FF3B30] font-bold' : ''
              }`}
              id="tab-btn-home"
            >
              <Flame size={18} className={activeTab === 'home' ? 'fill-[#FF3B30]/10 text-[#FF3B30]' : ''} />
              <span className="text-[9px] mt-1 font-semibold tracking-wider">首页</span>
              {activeTab === 'home' && (
                <span className="absolute bottom-1 w-5 h-0.5 bg-[#FF3B30] rounded-full"></span>
              )}
            </button>

            {/* Nav Calendar History */}
            <button
              onClick={() => setActiveTab('history')}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer relative ${
                activeTab === 'history' ? 'text-[#FF3B30] font-bold' : ''
              }`}
              id="tab-btn-history"
            >
              <Calendar size={18} className={activeTab === 'history' ? 'fill-[#FF3B30]/10 text-[#FF3B30]' : ''} />
              <span className="text-[9px] mt-1 font-semibold tracking-wider">训练记录</span>
              {activeTab === 'history' && (
                <span className="absolute bottom-1 w-5 h-0.5 bg-[#FF3B30] rounded-full"></span>
              )}
            </button>

            {/* Nav Action Posture Tutorials */}
            <button
              onClick={() => setActiveTab('tutorial')}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer relative ${
                activeTab === 'tutorial' ? 'text-[#FF3B30] font-bold' : ''
              }`}
              id="tab-btn-tutorial"
            >
              <BookOpen size={18} className={activeTab === 'tutorial' ? 'fill-[#FF3B30]/10 text-[#FF3B30]' : ''} />
              <span className="text-[9px] mt-1 font-semibold tracking-wider">动作教学</span>
              {activeTab === 'tutorial' && (
                <span className="absolute bottom-1 w-5 h-0.5 bg-[#FF3B30] rounded-full"></span>
              )}
            </button>
          </div>
        )}

      </div>

      {/* Share Modal Dialog wrapper removed - transitioned to full-screen flow pages */}

      </main>
    </div>
  );
}
