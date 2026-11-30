import React from 'react';
import { Award, CheckCircle2, Flame, Lock, Star, Trophy } from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { BADGES, MIRAS_LEVELS } from '../../data/mirasData';

export const AchievementsView: React.FC = () => {
  const {
    xp,
    currentLevel,
    streakDays,
    checkedInToday,
    checkInStreak,
    activeDaysOfMonth,
    earnedBadgeIds,
  } = useMiras();

  const daysOfMonth = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Streak Calendar + Level Ladder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Visual Streak Calendar */}
        <section className="lg:col-span-6 miras-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#FFF1E8] flex items-center justify-center">
                <Flame className="w-5 h-5 fill-[#F28C52] text-[#F28C52]" />
              </span>
              <div>
                <h1 className="font-display text-xl font-bold text-[#16291F]">
                  تقويم سلسلة العطاء
                </h1>
                <p className="text-xs text-[#4A6356]">
                  سلسلتك الحالية: <strong className="text-[#C85319] tabular-nums">{streakDays} أيام</strong>
                </p>
              </div>
            </div>

            {!checkedInToday ? (
              <button
                type="button"
                onClick={checkInStreak}
                className="miras-btn-gold px-3.5 py-2 rounded-xl text-xs font-bold shrink-0"
              >
                ثبّت اليوم (+25 XP)
              </button>
            ) : (
              <span className="text-xs font-bold text-[#1E7A4C] inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>مكتمل اليوم</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-7 gap-2 pt-1">
            {daysOfMonth.map((day) => {
              const active = activeDaysOfMonth.includes(day);
              const isToday = day === 30;
              return (
                <div
                  key={day}
                  className={`h-10 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums border transition-colors ${
                    active
                      ? 'bg-[#F28C52] text-white border-[#D97136]'
                      : isToday
                        ? 'bg-[#FFF7F0] text-[#C85319] border-2 border-dashed border-[#F28C52]'
                        : 'bg-[#FAF7EE] text-[#6B8477] border-[#E4EEE8]'
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <p className="text-xs text-[#4A6356] leading-relaxed">
            نشجّع الاستمرارية الهادئة؛ كل يوم تسجّل فيه خطوة أو تعلّم بسيط يُضاف لتقويمك بدون أي ضغط.
          </p>
        </section>

        {/* Levels Progression Ladder */}
        <section className="lg:col-span-6 miras-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#FEF7E0] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-[#D99307]" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-[#16291F]">
                  مسار مستويات مِراس
                </h2>
                <p className="text-xs text-[#4A6356] tabular-nums">
                  رصيدك الحالي: {xp} نقطة خبرة
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {MIRAS_LEVELS.map((lvl) => {
              const reached = xp >= lvl.minXp;
              const isCurrent = currentLevel.level === lvl.level;
              return (
                <div
                  key={lvl.level}
                  className={`rounded-2xl p-3.5 border-2 flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-[#EFF8F2] border-[#1E7A4C]'
                      : reached
                        ? 'bg-white border-[#D6E7DC]'
                        : 'bg-[#FAF7EE] border-[#E6EFE9] opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0 tabular-nums"
                      style={{ backgroundColor: reached ? lvl.badgeColor : '#9BB0A3' }}
                    >
                      {lvl.level}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#16291F] truncate">
                        {lvl.title} {isCurrent ? '· مستواك الحالي' : ''}
                      </p>
                      <p className="text-xs text-[#4A6356] truncate">{lvl.subtitle}</p>
                    </div>
                  </div>

                  <span className="text-xs font-bold tabular-nums text-[#4A6356] shrink-0">
                    {lvl.minXp} XP
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Collectible Badges Gallery */}
      <section className="miras-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#16291F]">
              خزانة الأوسمة والإنجازات
            </h2>
            <p className="text-xs text-[#4A6356] mt-0.5">
              تُفتح الأوسمة تلقائياً عند إتمام التحديات والتوثيق والمحافظة على الاستمرارية
            </p>
          </div>
          <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
            {earnedBadgeIds.length} / {BADGES.length} مفتوح
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGES.map((badge) => {
            const unlocked = earnedBadgeIds.includes(badge.id);
            return (
              <article
                key={badge.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition-all ${
                  unlocked
                    ? 'bg-white border-[#CDE3D5] shadow-sm'
                    : 'bg-[#FAF7EE] border-[#E5EEE8] opacity-75'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span
                      className="w-11 h-11 rounded-2xl flex items-center justify-center"
                      style={{
                        backgroundColor: unlocked ? badge.bgTint : '#EBF1ED',
                        color: unlocked ? badge.color : '#809689',
                      }}
                    >
                      {unlocked ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                    </span>

                    <span className="text-xs font-bold text-[#9A6200] inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#F4B41A] text-[#F4B41A]" />
                      +{badge.xpBonus} XP
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#4A6356]">{badge.category}</p>
                    <h3 className="font-bold text-sm text-[#16291F] mt-0.5">{badge.title}</h3>
                    <p className="text-xs text-[#4A6356] leading-relaxed mt-1">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EDF4EF] text-[11px] font-semibold">
                  {unlocked ? (
                    <span className="text-[#1E7A4C]">مكتسب في رحلتك ✓</span>
                  ) : (
                    <span className="text-[#6B8477]">الشرط: {badge.conditionLabel}</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
