import React, { useState } from 'react';
import { Flame, Star, Volume2, VolumeX, CheckCircle2, Calendar, Home, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useMiras } from '../../context/MirasContext';

export const UserStatsHeader: React.FC = () => {
  const {
    activeTab,
    xp,
    currentLevel,
    nextLevel,
    levelProgressPercent,
    streakDays,
    checkedInToday,
    checkInStreak,
    activeDaysOfMonth,
    soundEnabled,
    toggleSound,
    setActiveTab,
    goToLandingPage,
    isAvailabilityActive,
    availability,
  } = useMiras();

  const [streakOpen, setStreakOpen] = useState(false);

  const weekDays = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
  const recent7 = [24, 25, 26, 27, 28, 29, 30];

  const goToVolunteerHome = () => {
    setStreakOpen(false);
    setActiveTab('journey');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FAF7EE]/92 backdrop-blur-md border-b border-[#DFECE3]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Zone 1: Top navigation clicks (Landing Page + Volunteer Home) + Level Progress */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={goToLandingPage}
            title="العودة إلى الصفحة الرئيسية للمبادرة"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border-2 bg-white border-[#DCEBE1] text-[#16291F] hover:bg-[#EFF8F2] hover:border-[#9FD3B2] hover:text-[#1E7A4C] transition-all whitespace-nowrap shrink-0"
          >
            <Info className="w-3.5 h-3.5 text-[#1E7A4C] shrink-0" />
            <span>عن المبادرة</span>
          </button>

          <button
            type="button"
            onClick={goToVolunteerHome}
            aria-current={activeTab === 'journey' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'journey'
                ? 'bg-[#EFF8F2] border-[#9FD3B2] text-[#1E7A4C]'
                : 'bg-white border-[#DCEBE1] text-[#16291F] hover:bg-[#EFF8F2] hover:border-[#9FD3B2] hover:text-[#1E7A4C]'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>رحلتي</span>
          </button>

          <div className="hidden md:flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-xs font-semibold text-[#4A6356]">المستوى {currentLevel.level}</span>
              <span className="text-[#C3D7CA]" aria-hidden="true">·</span>
              <span className="text-xs sm:text-sm font-bold text-[#16291F]">{currentLevel.title}</span>
            </div>

            <div className="w-24 lg:w-32 h-3 rounded-full bg-[#E6EFE9] overflow-hidden border border-[#D4E5DA]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-l from-[#1E7A4C] to-[#47B875]"
                initial={{ width: 0 }}
                animate={{ width: `${levelProgressPercent}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            {nextLevel && (
              <span className="hidden xl:inline text-xs text-[#4A6356] tabular-nums whitespace-nowrap">
                {nextLevel.minXp - xp} نقطة للرتبة التالية
              </span>
            )}
          </div>
        </div>

        {/* Zone 2 & 3: Availability Badge, Interactive Streak, XP & Sound Toggle */}
        <div className="flex items-center gap-2 shrink-0 relative">
          {isAvailabilityActive && (
            <button
              type="button"
              onClick={() => setActiveTab('availability')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#EFF8F2] border-2 border-[#8AD1A8] text-[#1E7A4C] text-xs font-bold hover:bg-[#E1F3E7] transition-colors whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
              <span>{availability.readinessLabel === 'أنا جاهزة' ? 'متاحة للتطوع' : 'متاح للتطوع'}</span>
            </button>
          )}

          {/* XP Counter */}
          <button
            type="button"
            onClick={() => setActiveTab('achievements')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#F3DF9E] text-[#8E5B00] font-bold text-sm hover:bg-[#FFF9E6] transition-colors tabular-nums whitespace-nowrap"
          >
            <Star className="w-4 h-4 fill-[#F4B41A] text-[#F4B41A]" />
            <span>{xp}</span>
          </button>

          {/* Daily Streak Interactive Trigger */}
          <button
            type="button"
            onClick={() => setStreakOpen((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 font-bold text-sm transition-colors tabular-nums whitespace-nowrap ${
              checkedInToday
                ? 'bg-[#FFF3EB] border-[#F6B995] text-[#C85319]'
                : 'bg-white border-[#F6C8AD] text-[#C85319] hover:bg-[#FFF6F0]'
            }`}
          >
            <Flame className="w-4 h-4 fill-[#F28C52] text-[#F28C52]" />
            <span>{streakDays} أيام</span>
          </button>

          {/* Mobile Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'كتم المؤثرات الصوتية' : 'تفعيل المؤثرات الصوتية'}
            className="lg:hidden p-2 rounded-xl border border-[#DCEBE1] bg-white text-[#355243]"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#1E7A4C]" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Streak Popover */}
          <AnimatePresence>
            {streakOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className="absolute left-0 top-13 w-80 rounded-2xl bg-white border-2 border-[#DCEBE1] shadow-[0_18px_36px_-12px_rgba(22,41,31,0.2)] p-4 z-50 text-right"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 fill-[#F28C52] text-[#F28C52]" />
                    <h3 className="font-bold text-sm text-[#16291F]">سلسلة العطاء اليومية</h3>
                  </div>
                  <span className="text-xs font-semibold text-[#C85319] tabular-nums">
                    {streakDays} أيام متواصلة
                  </span>
                </div>

                <p className="text-xs text-[#4A6356] leading-relaxed mb-3">
                  خطوة تطوعية أو تعلّم بسيط كل يوم تحافظ على نشاطك دون ضغط أو توتر.
                </p>

                <div className="grid grid-cols-7 gap-1.5 mb-4">
                  {recent7.map((day, idx) => {
                    const active = activeDaysOfMonth.includes(day);
                    const isToday = day === 30;
                    return (
                      <div key={day} className="flex flex-col items-center gap-1">
                        <span className="text-[11px] text-[#5D7869]">{weekDays[idx]}</span>
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums border ${
                            active
                              ? 'bg-[#F28C52] text-white border-[#D97136]'
                              : isToday
                                ? 'bg-[#FFF7F0] text-[#C85319] border-dashed border-[#F28C52]'
                                : 'bg-[#F4F8F5] text-[#7B9386] border-[#E1ECE5]'
                          }`}
                        >
                          {day}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {checkedInToday ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-[#EFF8F2] px-3 py-2.5 text-xs font-semibold text-[#1E7A4C]">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      تم تثبيت حضورك اليوم بنجاح!
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStreakOpen(false);
                        setActiveTab('achievements');
                      }}
                      className="underline hover:text-[#145836]"
                    >
                      التقويم الكامل
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        checkInStreak();
                      }}
                      className="flex-1 miras-btn-gold py-2 px-3 rounded-xl text-xs font-bold"
                    >
                      ثبّت حضور اليوم (+25 XP)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStreakOpen(false);
                        setActiveTab('achievements');
                      }}
                      className="p-2 rounded-xl border border-[#DCEBE1] text-[#4A6356] hover:bg-[#EFF8F2]"
                      title="عرض تقويم السلسلة"
                    >
                      <Calendar className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
