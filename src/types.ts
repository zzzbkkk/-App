export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
  duration: number; // in seconds
  feedback: 'relaxed' | 'normal' | 'tired' | 'sore' | ''; // 身体反馈
  improvementPerc: number; // 相比首次训练的提升百分比
  isMock?: boolean;
}

export interface UserStats {
  streak: number;
  bestStreak: number;
  firstDuration: number;
  bestDuration: number;
  improvement: number; // 提升百分比相比首次
}

export type BodyFeedbackType = 'relaxed' | 'normal' | 'tired' | 'sore';

export const FEEDBACK_LABELS: Record<BodyFeedbackType, { label: string; emoji: string; color: string }> = {
  relaxed: { label: '轻松', emoji: '😌', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  normal: { label: '正常', emoji: '😊', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  tired: { label: '吃力', emoji: '🥵', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  sore: { label: '腰部不适', emoji: '⚠️', color: 'bg-red-50 text-red-700 border-red-200' },
};
