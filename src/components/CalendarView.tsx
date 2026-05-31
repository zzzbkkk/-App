import { useState } from 'react';
import { WorkoutLog } from '../types';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface CalendarViewProps {
  logs: WorkoutLog[];
}

export default function CalendarView({ logs }: CalendarViewProps) {
  const systemDate = new Date();
  const [currentDate, setCurrentDate] = useState<Date>(systemDate);
  const today = new Date();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed (May is 4)

  const monthNames = [
    '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月'
  ];

  // Days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // First day of public/local month (0 = Sunday to 6 = Saturday)
  const firstDayIndex = new Date(year, month, 1).getDay();
  // Adjust to start on Monday (0 -> 6, 1 -> 0, etc.)
  const adjustedFirstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  // Generate days array
  const daysArray: (number | null)[] = [];
  for (let i = 0; i < adjustedFirstDayIndex; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(i);
  }

  // Find trained days in the selected year-month
  const trainedDays = new Set<number>();
  logs.forEach(log => {
    const logDate = new Date(`${log.date}T00:00:00`);
    if (logDate.getFullYear() === year && logDate.getMonth() === month) {
      trainedDays.add(logDate.getDate());
    }
  });

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const weekdays = ['一', '二', '三', '四', '五', '六', '日'];

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm" id="calendar-card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-800" id="calendar-header-title">月度训练日历</h3>
          <p className="text-[10px] text-gray-400 mt-0.5" id="calendar-header-subtitle">点击切换月份查看历史轨迹</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevMonth}
            className="p-1 px-1.5 hover:bg-gray-50 rounded-lg text-gray-500 transition-colors"
            id="cal-prev-btn"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs font-mono font-bold text-gray-700 min-w-16 text-center" id="cal-month-year">
            {year}年 {monthNames[month]}
          </span>
          <button
            onClick={handleNextMonth}
            className="p-1 px-1.5 hover:bg-gray-50 rounded-lg text-gray-500 transition-colors"
            id="cal-next-btn"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-y-2 text-center mb-2" id="cal-weekdays">
        {weekdays.map((day, idx) => (
          <span key={idx} className="text-[10px] text-gray-400 font-semibold uppercase">
            {day}
          </span>
        ))}
      </div>

      {/* Month Days grid */}
      <div className="grid grid-cols-7 gap-y-2 text-center" id="cal-days-grid">
        {daysArray.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="h-8"></div>;
          }

          const hasTrained = trainedDays.has(day);
          const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

          return (
            <div
              key={`day-${day}`}
              className="h-8 flex items-center justify-center relative"
              id={`cal-day-cell-${day}`}
            >
              {hasTrained ? (
                <div
                  className="w-7 h-7 rounded-full bg-[#FF3B30] text-white flex flex-col items-center justify-center relative font-mono text-xs font-bold shadow-xs shadow-red-100"
                  title="已训练"
                >
                  <span>{day}</span>
                  <span className="absolute -bottom-0.5 right-0.5 bg-white text-[#FF3B30] rounded-full w-2.5 h-2.5 flex items-center justify-center border-[0.5px] border-[#FF3B30]">
                    <Check size={6} strokeWidth={4} />
                  </span>
                </div>
              ) : isToday ? (
                <div
                  className="w-7 h-7 rounded-full border border-[#FF3B30]/40 bg-[#FFF2F1] text-[#FF3B30] flex items-center justify-center font-mono text-xs font-black"
                  title="今天"
                >
                  <span>{day}</span>
                </div>
              ) : (
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-gray-600 font-mono text-xs hover:bg-gray-50 cursor-pointer">
                  <span>{day}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-around text-[10px] text-gray-400">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF3B30] flex items-center justify-center">
            <Check size={6} className="text-white" />
          </div>
          <span>已打卡训练</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full border border-[#FF3B30]/40 bg-[#FFF2F1]"></div>
          <span>今日待训练</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-gray-100"></div>
          <span>未打卡日</span>
        </div>
      </div>
    </div>
  );
}
