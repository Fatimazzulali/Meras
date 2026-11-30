import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BarChart3,
  Bot,
  Check,
  Compass,
  Flame,
  Lock,
  Play,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserCheck,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { JOURNEY_STAGES } from '../../data/mirasData';
import { MirasMascot } from '../mascot/MirasMascot';

export const JourneyAdventureView: React.FC = () => {
  const {
    userName,
    xp,
    currentLevel,
    nextLevel,
    streakDays,
    checkedInToday,
    checkInStreak,
    challenges,
    joinedChallengeIds,
    completedChallengeIds,
    earnedBadgeIds,
    setActiveTab,
    setActiveChallengeModalId,
    pokeMascot,
    mascotMood,
    availability,
    isAvailabilityActive,
    matchedNeeds,
    setAiDrawerOpen,
    setAiRoleMode,
  } = useMiras();

  const [selectedStageId, setSelectedStageId] = useState<string>(JOURNEY_STAGES[0].id);

  const currentMission =
    challenges.find(
      (c) => joinedChallengeIds.includes(c.id) && !completedChallengeIds.includes(c.id)
    ) ||
    challenges.find((c) => !completedChallengeIds.includes(c.id)) ||
    challenges[0];

  const recommendedChallenges = challenges
    .filter((c) => !completedChallengeIds.includes(c.id) && c.id !== currentMission?.id)
    .slice(0, 3);

  const selectedStage =
    JOURNEY_STAGES.find((s) => s.id === selectedStageId) || JOURNEY_STAGES[0];

  // Undulating milestone offsets along the discovery path
  const nodeOffsets = [0, 38, 62, 30, -28];

  return (
    <div className="space-y-6">
      {/* Personalized Adventure Welcome Hero */}
      <section className="miras-card rounded-3xl p-6 sm:p-7 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#FFF6E5]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-right flex-1">
            <p className="text-xs font-bold text-[#1E7A4C]">
              مرحباً {userName} · رحلتك من العطاء إلى الفرص
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] leading-snug text-balance">
              مستعد لمغامرة اليوم يا {userName.split(' ')[0]}؟
            </h1>
            <p className="text-sm text-[#425D4E] leading-relaxed max-w-xl">
              أنت الآن في رتبة <strong className="text-[#16291F]">{currentLevel.title}</strong> ولديك{' '}
              <strong className="text-[#1E7A4C] tabular-nums">{xp} نقطة خبرة</strong>.
              {nextLevel
                ? ` تبقّى ${nextLevel.minXp - xp} نقطة للوصول إلى رتبة ${nextLevel.title}!`
                : ' وصلت إلى أعلى رتب القيادة المجتمعية في مِراس!'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {currentMission && (
                <button
                  type="button"
                  onClick={() => setActiveChallengeModalId(currentMission.id)}
                  className="miras-btn-primary px-5 py-2.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>تابع مهمتك: {currentMission.title}</span>
                </button>
              )}

              {!checkedInToday && (
                <button
                  type="button"
                  onClick={checkInStreak}
                  className="miras-btn-gold px-4 py-2.5 rounded-2xl text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <Flame className="w-4 h-4" />
                  <span>ثبّت سلسلة اليوم (+25 XP)</span>
                </button>
              )}
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-center gap-2">
            <MirasMascot mood={mascotMood} size="xl" onClick={pokeMascot} />
            <span className="text-xs font-medium text-[#4A6356]">اضغط على مراس للدردشة</span>
          </div>
        </div>
      </section>

      {/* Prominent "أنا جاهز / أنا جاهزة" Availability & Quick Discovery Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className={`lg:col-span-8 miras-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isAvailabilityActive
              ? 'bg-[#EFF8F2] border-2 border-[#8AD1A8]'
              : 'bg-white'
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E7A4C]">
              {isAvailabilityActive ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-pulse" />
                  <span>
                    🟢 {availability.readinessLabel === 'أنا جاهزة' ? 'متاحة للتطوع' : 'متاح للتطوع'}{' '}
                    ({availability.startDate} ← {availability.endDate})
                  </span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>حالة الجاهزية الفورية: أنا جاهز / أنا جاهزة</span>
                </>
              )}
            </div>

            <h2 className="font-bold text-base text-[#16291F]">
              {isAvailabilityActive
                ? `لديك ${matchedNeeds.length} احتياج تطوعي متطابق مع مهاراتك حالياً`
                : 'متفرغ هذه الأيام؟ أعلن جاهزيتك لتصلك فرص الجمعيات المناسبة'}
            </h2>
            <p className="text-xs text-[#4A6356]">
              {isAvailabilityActive
                ? `المهارات المعلنة: ${availability.skills.slice(0, 3).join(' · ')}`
                : 'اختر فترة التفرغ والنمط المفضل ومهاراتك خلال ثوانٍ دون كشف بياناتك الشخصية.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('availability')}
              className="miras-btn-primary px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <UserCheck className="w-4 h-4" />
              <span>{isAvailabilityActive ? 'إدارة جاهزيتي' : 'أعلن جاهزيتك الآن'}</span>
            </button>
            {isAvailabilityActive && matchedNeeds.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('opportunities')}
                className="miras-btn-secondary px-3.5 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap"
              >
                عرض المطابقات ({matchedNeeds.length})
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('impact')}
            className="miras-card-interactive rounded-3xl p-4 bg-white text-right flex flex-col justify-between gap-2"
          >
            <BarChart3 className="w-5 h-5 text-[#1E7A4C]" />
            <div>
              <p className="font-bold text-sm text-[#16291F]">قياس الأثر</p>
              <p className="text-[11px] text-[#4A6356] mt-0.5">لوحة المؤشرات والنتائج</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setAiRoleMode('volunteer');
              setAiDrawerOpen(true);
            }}
            className="miras-card-interactive rounded-3xl p-4 bg-[#FEF7E0] text-right flex flex-col justify-between gap-2"
          >
            <Bot className="w-5 h-5 text-[#8E5B00]" />
            <div>
              <p className="font-bold text-sm text-[#16291F]">مساعد مِراس</p>
              <p className="text-[11px] text-[#6E4903] mt-0.5">رشّح تحديات وخطط ذكية</p>
            </div>
          </button>
        </div>
      </section>

      {/* Main Split: Winding Adventure Map (Right/Main) + Daily Quests & Progress (Left/Side) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Adventure Journey Map */}
        <section className="lg:col-span-7 miras-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-xl font-bold text-[#16291F]">
                خريطة رحلة النمو والاستكشاف
              </h2>
              <p className="text-xs text-[#4A6356] mt-0.5">
                اضغط على أي محطة لاستعراض مهمتها وفتح مرحلتها
              </p>
            </div>
            <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
              {JOURNEY_STAGES.filter((s) => xp >= s.requiredXp).length} / {JOURNEY_STAGES.length} محطات مفتوحة
            </span>
          </div>

          {/* Winding Path Nodes */}
          <div className="relative py-4 flex flex-col items-center gap-7">
            {JOURNEY_STAGES.map((stage, index) => {
              const unlocked = xp >= stage.requiredXp;
              const linkedDone = stage.linkedChallengeId
                ? completedChallengeIds.includes(stage.linkedChallengeId)
                : false;
              const isCurrent =
                unlocked &&
                !linkedDone &&
                JOURNEY_STAGES.slice(0, index).every(
                  (prev) =>
                    xp >= prev.requiredXp &&
                    (!prev.linkedChallengeId ||
                      completedChallengeIds.includes(prev.linkedChallengeId))
                );
              const isSelected = selectedStageId === stage.id;
              const shiftX = nodeOffsets[index] ?? 0;

              return (
                <div
                  key={stage.id}
                  className="relative flex flex-col items-center"
                  style={{ transform: `translateX(${shiftX}px)` }}
                >
                  {isCurrent && (
                    <span className="mb-2 px-3 py-1 rounded-xl bg-[#FEF7E0] border border-[#F2D57E] text-[#8E5B00] text-xs font-bold shadow-sm animate-bounce">
                      محطتك الحالية
                    </span>
                  )}

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSelectedStageId(stage.id)}
                    className={`w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all relative ${
                      linkedDone
                        ? 'bg-[#1E7A4C] text-white border-[#B9E6C9] shadow-[0_6px_0_#145836]'
                        : unlocked
                          ? 'bg-[#F4B41A] text-[#2B1E02] border-[#FCE6A2] shadow-[0_6px_0_#C98D07]'
                          : 'bg-[#EEF3F0] text-[#7D9487] border-[#DCE6E0] shadow-[0_5px_0_#CFDCD4]'
                    } ${isSelected ? 'ring-4 ring-[#1E7A4C]/25' : ''}`}
                    aria-label={stage.title}
                  >
                    {linkedDone ? (
                      <Check className="w-8 h-8 stroke-[3]" />
                    ) : unlocked ? (
                      <Star className="w-8 h-8 fill-current" />
                    ) : (
                      <Lock className="w-7 h-7" />
                    )}
                  </motion.button>

                  <span className="mt-2 text-xs font-bold text-[#16291F] text-center max-w-[160px]">
                    {stage.phaseTitle}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Selected Stage Detail Drawer */}
          <div className="mt-6 rounded-2xl bg-[#FAF7EE] border-2 border-[#DCEBE1] p-5">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <p className="text-xs font-bold text-[#1E7A4C]">{selectedStage.phaseTitle}</p>
                <h3 className="font-bold text-base text-[#16291F] mt-0.5">
                  {selectedStage.title}
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#4A6356] tabular-nums">
                {xp >= selectedStage.requiredXp
                  ? 'مفتوحة'
                  : `تفتح عند ${selectedStage.requiredXp} XP`}
              </span>
            </div>

            <p className="text-sm text-[#355243] leading-relaxed mb-3">
              {selectedStage.description}
            </p>

            <div className="flex items-start gap-2.5 rounded-xl bg-white border border-[#E2EDE6] p-3 mb-4">
              <Sparkles className="w-4 h-4 text-[#F4B41A] shrink-0 mt-0.5" />
              <p className="text-xs text-[#314A3D] leading-relaxed">
                <strong className="text-[#1E7A4C]">نصيحة مِراس: </strong>
                {selectedStage.mascotTip}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#4A6356]">
                المكافأة: {selectedStage.rewardText}
              </span>

              {selectedStage.linkedChallengeId ? (
                <button
                  type="button"
                  onClick={() => setActiveChallengeModalId(selectedStage.linkedChallengeId!)}
                  className="miras-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>افتح تحدي المرحلة</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab(selectedStage.targetTab)}
                  className="miras-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>انتقل للمرحلة</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right/Left Companion Sidebar: Daily Quests & Discovery */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Quick Snapshot Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('achievements')}
              className="miras-card-interactive rounded-2xl p-3.5 text-center"
            >
              <Flame className="w-5 h-5 text-[#F28C52] fill-[#F28C52] mx-auto mb-1" />
              <p className="text-lg font-bold text-[#16291F] tabular-nums">{streakDays}</p>
              <p className="text-[11px] text-[#4A6356]">أيام متتالية</p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('challenges')}
              className="miras-card-interactive rounded-2xl p-3.5 text-center"
            >
              <Target className="w-5 h-5 text-[#1E7A4C] mx-auto mb-1" />
              <p className="text-lg font-bold text-[#16291F] tabular-nums">
                {completedChallengeIds.length}
              </p>
              <p className="text-[11px] text-[#4A6356]">تحدٍ منجز</p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('achievements')}
              className="miras-card-interactive rounded-2xl p-3.5 text-center"
            >
              <Trophy className="w-5 h-5 text-[#F4B41A] mx-auto mb-1" />
              <p className="text-lg font-bold text-[#16291F] tabular-nums">
                {earnedBadgeIds.length}
              </p>
              <p className="text-[11px] text-[#4A6356]">أوسمة</p>
            </button>
          </div>

          {/* Recommended Challenges Deck */}
          <div className="miras-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#16291F]">تحديات مقترحة لك اليوم</h2>
              <button
                type="button"
                onClick={() => setActiveTab('challenges')}
                className="text-xs font-semibold text-[#1E7A4C] hover:underline"
              >
                عرض الكل
              </button>
            </div>

            <div className="space-y-3">
              {recommendedChallenges.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveChallengeModalId(c.id)}
                  className="w-full miras-card-interactive rounded-2xl p-3.5 text-right flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#FAF7EE] border border-[#E2ECE5] flex items-center justify-center text-xl shrink-0">
                      {c.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#16291F] truncate">{c.title}</p>
                      <p className="text-xs text-[#4A6356] truncate">
                        {c.estimatedTime} · +{c.xpReward} XP
                      </p>
                    </div>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Professional Value Bridge Card */}
          <div className="miras-card rounded-3xl p-5 bg-[#EFF8F2]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E7A4C] mb-1.5">
              <Compass className="w-4 h-4" />
              <span>لماذا مِراس مختلف؟</span>
            </div>
            <h3 className="font-bold text-base text-[#16291F] mb-2">
              تجربة ← مهارة ← إثبات ← فرصة
            </h3>
            <p className="text-xs text-[#385445] leading-relaxed mb-4">
              كل تحدٍ تنهيه يرفع رصيد مهاراتك الموثقة ويقرّبك من فرص التدريب التعاوني والمنح القيادية لدى شركاء مِراس.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className="w-full miras-btn-secondary py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <span>استكشف ملف المهارات والفرص</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
