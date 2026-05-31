import { WorkoutLog, UserStats } from './types';

// Helper to get local date string YYYY-MM-DD
export function getLocalDateStr(daysOffset: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 10);
}

const DEMO_DURATIONS = [30, 35, 40, 45, 50, 52, 55];
export const USE_DEMO_DATA = false;

function calculateImprovement(duration: number, firstDuration: number): number {
  return firstDuration > 0 ? Math.round(((duration - firstDuration) / firstDuration) * 100) : 0;
}

// Dynamically generate mock logs so they end yesterday and have a live streak.
// Default demo stats: first 30s, historical best 55s, improvement +83%, streak 7 days.
export function generateDynamicMocks(): WorkoutLog[] {
  const firstDuration = DEMO_DURATIONS[0];

  return DEMO_DURATIONS.map((duration, index) => ({
    id: `mock-${index + 1}`,
    date: getLocalDateStr(index - DEMO_DURATIONS.length),
    createdAt: `${getLocalDateStr(index - DEMO_DURATIONS.length)}T20:00:00`,
    duration,
    feedback: index < 2 ? 'tired' : index < 5 ? 'normal' : 'relaxed',
    improvementPerc: calculateImprovement(duration, firstDuration),
    isMock: true,
  }));
}

const LOCAL_STORAGE_KEY = 'plank_workout_logs_v1';
const DEMO_MODE_KEY = 'plank_demo_mock_enabled';
const STORAGE_VERSION_KEY = 'plank_workout_logs_version';
const STORAGE_VERSION = '2';

export function getWorkoutLogs(): WorkoutLog[] {
  if (typeof window === 'undefined') return [];

  if (USE_DEMO_DATA) {
    const demoLogs = generateDynamicMocks();
    localStorage.setItem(DEMO_MODE_KEY, 'true');
    localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(demoLogs));
    return demoLogs;
  }

  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) {
    return [];
  }

  const storageVersion = localStorage.getItem(STORAGE_VERSION_KEY);
  if (storageVersion !== STORAGE_VERSION) {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem(DEMO_MODE_KEY);
    localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
    return [];
  }

  try {
    let parsed = JSON.parse(stored) as WorkoutLog[];
    const hasOnlyMocks = parsed.length > 0 && parsed.every(l => l.isMock);
    if (hasOnlyMocks) {
      const demoModeEnabled = localStorage.getItem(DEMO_MODE_KEY) === 'true';
      if (!demoModeEnabled) {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        return [];
      }

      const lastLog = parsed[parsed.length - 1];
      const staleDurations = parsed.map(log => log.duration).join(',') !== DEMO_DURATIONS.join(',');
      if (staleDurations || (lastLog.date !== getLocalDateStr(-1) && lastLog.date !== getLocalDateStr(0))) {
        const freshMocks = generateDynamicMocks();
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(freshMocks));
        return freshMocks;
      }
    }
    return parsed;
  } catch (e) {
    console.error('Error parsing workout logs', e);
    return [];
  }
}

export function saveWorkoutLog(duration: number, feedback: WorkoutLog['feedback']): WorkoutLog {
  const logs = getWorkoutLogs();
  const localISOTime = getLocalDateStr(0);
  const createdAt = new Date().toISOString();
  
  // Find first workout to calculate improvement
  const firstLog = logs.length > 0 ? [...logs].sort((a, b) => a.date.localeCompare(b.date))[0] : null;
  const firstDuration = firstLog ? firstLog.duration : duration;
  const improvementPerc = calculateImprovement(duration, firstDuration);

  const newLog: WorkoutLog = {
    id: `log-${Date.now()}`,
    date: localISOTime,
    createdAt,
    duration,
    feedback,
    improvementPerc
  };

  const updatedLogs = [...logs, newLog];
  localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
  localStorage.removeItem(DEMO_MODE_KEY);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedLogs));
  return newLog;
}

export function clearLogs(): void {
  localStorage.removeItem(LOCAL_STORAGE_KEY);
  localStorage.removeItem(DEMO_MODE_KEY);
  localStorage.removeItem(STORAGE_VERSION_KEY);
}

export function resetToMock(): WorkoutLog[] {
  const freshMocks = generateDynamicMocks();
  localStorage.setItem(DEMO_MODE_KEY, 'true');
  localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(freshMocks));
  return freshMocks;
}

// Calculate streaks, best time, and improvement rate
export function calculateStats(logs: WorkoutLog[]): UserStats {
  if (logs.length === 0) {
    return {
      streak: 0,
      bestStreak: 0,
      firstDuration: 0,
      bestDuration: 0,
      improvement: 0,
    };
  }

  // Sort logs by date ascending
  const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  const firstDuration = sortedLogs[0].duration;
  
  let bestDuration = 0;
  sortedLogs.forEach(l => {
    if (l.duration > bestDuration) {
      bestDuration = l.duration;
    }
  });

  const improvement = firstDuration > 0 ? Math.round(((bestDuration - firstDuration) / firstDuration) * 100) : 0;

  // Unique set of trained dates (guarantees multiple sessions on same day only counted once)
  const trainedDatesSet = new Set(sortedLogs.map(l => l.date));
  const trainedDatesSorted = Array.from(trainedDatesSet).sort();

  // 1. Calculate active current streak checking backwards from today or yesterday
  let streak = 0;
  const todayStr = getLocalDateStr(0);
  const yesterdayStr = getLocalDateStr(-1);

  if (trainedDatesSet.has(todayStr) || trainedDatesSet.has(yesterdayStr)) {
    let checkOffset = trainedDatesSet.has(todayStr) ? 0 : -1;
    let currentStreakCount = 0;
    while (true) {
      const checkDateStr = getLocalDateStr(checkOffset);
      if (trainedDatesSet.has(checkDateStr)) {
        currentStreakCount++;
        checkOffset--;
      } else {
        break;
      }
    }
    streak = currentStreakCount;
  } else {
    streak = 0;
  }

  // 2. Calculate the historical all-time maximum streak in the records
  let bestStreak = 0;
  let tempStreak = 0;
  let prevDateObj: Date | null = null;

  for (const dateStr of trainedDatesSorted) {
    const currentDateObj = new Date(dateStr + "T00:00:00");
    if (prevDateObj === null) {
      tempStreak = 1;
    } else {
      const diffTime = currentDateObj.getTime() - prevDateObj.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
    if (tempStreak > bestStreak) {
      bestStreak = tempStreak;
    }
    prevDateObj = currentDateObj;
  }

  // Best streak must be at least the active current streak
  bestStreak = Math.max(bestStreak, streak);

  return {
    streak,
    bestStreak,
    firstDuration,
    bestDuration,
    improvement,
  };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
