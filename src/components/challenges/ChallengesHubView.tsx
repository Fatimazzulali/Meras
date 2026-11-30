import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, Compass, Play, Star, Building2 } from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { TRACK_OPTIONS } from '../../data/mirasData';

type StatusFilter = 'all' | 'active' | 'available' | 'completed';

export const ChallengesHubView: React.FC = () => {
  const {
    challenges,
    selectedTrack,
    setSelectedTrack,
    joinedChallengeIds,
    completedStepIds,
    completedChallengeIds,
    joinChallenge,
    setActiveChallengeModalId,
  } = useMiras();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filteredChallenges = useMemo(() => {
    return challenges.filter((c) => {
      const trackOk = selectedTrack === 'all' || c.track === selectedTrack;
      const isCompleted = completedChallengeIds.includes(c.id);
      const isJoined = joinedChallengeIds.includes(c.id);

      if (!trackOk) return false;
      if (statusFilter === 'completed') return isCompleted;
      if (statusFilter === 'active') return isJoined && !isCompleted;
      if (statusFilter === 'available') return !isJoined && !isCompleted;
      return true;
    });
  }, [challenges, completedChallengeIds, joinedChallengeIds, selectedTrack, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="miras-card rounded-3xl p-6 sm:p-7 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#FEF7E0]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#1E7A4C] mb-1">قلب تجربة مِراس التفاعلية</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] text-balance">
              تحديات تصنع مهاراتك وتكشف قدراتك
            </h1>
            <p className="text-sm text-[#4A6356] mt-1.5 max-w-2xl leading-relaxed">
              اختر تحدياً يناسب طموحك اليوم، نفّذ خطواته عملياً، واجمع نقاط الخبرة والأوسمة لبناء سجل أثر موثّق.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0 bg-white/90 border border-[#D7E8DD] rounded-2xl px-4 py-3">
            <div className="text-center">
              <p className="text-lg font-bold text-[#1E7A4C] tabular-nums">
                {completedChallengeIds.length}
              </p>
              <p className="text-xs text-[#4A6356]">تحدٍ مكتمل</p>
            </div>
            <div className="w-px h-8 bg-[#DFECE3]" aria-hidden="true" />
            <div className="text-center">
              <p className="text-lg font-bold text-[#D99307] tabular-nums">
                {joinedChallengeIds.filter((id) => !completedChallengeIds.includes(id)).length}
              </p>
              <p className="text-xs text-[#4A6356]">قيد التنفيذ</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Track Segmented Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {TRACK_OPTIONS.map((track) => {
            const active = selectedTrack === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrack(track.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#1E7A4C] text-white'
                    : 'bg-white border border-[#DCEBE1] text-[#3B5748] hover:bg-[#EFF8F2]'
                }`}
              >
                {track.label}
              </button>
            );
          })}
        </div>

        {/* Status Filter */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF4F0] border border-[#DCE8E0] self-start">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'active', label: 'قيد التنفيذ' },
              { id: 'available', label: 'جديدة' },
              { id: 'completed', label: 'مكتملة' },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === tab.id
                  ? 'bg-white text-[#16291F] shadow-sm'
                  : 'text-[#4A6356] hover:text-[#16291F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Challenge Cards Grid */}
      {filteredChallenges.length === 0 ? (
        <div className="miras-card rounded-3xl p-10 text-center">
          <Compass className="w-10 h-10 text-[#6B8B7A] mx-auto mb-3" />
          <h3 className="font-bold text-base text-[#16291F]">لا توجد تحديات مطابقة لهذا الفلتر</h3>
          <p className="text-sm text-[#4A6356] mt-1 mb-4">
            جرّب استعراض كل المسارات لاكتشاف فرص جديدة خارج المعتاد.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTrack('all');
              setStatusFilter('all');
            }}
            className="miras-btn-secondary px-4 py-2 rounded-xl text-xs font-bold"
          >
            عرض جميع التحديات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredChallenges.map((challenge) => {
            const isJoined = joinedChallengeIds.includes(challenge.id);
            const isCompleted = completedChallengeIds.includes(challenge.id);
            const doneSteps = challenge.steps.filter((s) =>
              completedStepIds.includes(s.id)
            ).length;
            const pct = Math.round((doneSteps / challenge.steps.length) * 100);

            return (
              <motion.article
                key={challenge.id}
                layout
                className={`miras-card-interactive rounded-3xl p-5 flex flex-col justify-between gap-4 ${
                  isCompleted ? 'bg-[#F8FCF9]' : 'bg-white'
                }`}
              >
                <div>
                  {/* Clean Unboxed Metadata Row (Zero-Pill Discipline) */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4A6356] mb-3">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-semibold text-[#1E7A4C]">{challenge.trackLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{challenge.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {challenge.estimatedTime}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 font-bold text-[#9A6200] tabular-nums shrink-0">
                      <Star className="w-4 h-4 fill-[#F4B41A] text-[#F4B41A]" />
                      <span>+{challenge.xpReward} XP</span>
                    </div>
                  </div>

                  {/* Title & Emoji Icon */}
                  <div className="flex items-start gap-3.5 mb-3">
                    <span className="w-12 h-12 rounded-2xl bg-[#FAF7EE] border border-[#E2ECE5] flex items-center justify-center text-2xl shrink-0">
                      {challenge.emoji}
                    </span>
                    <div>
                      <h2 className="font-bold text-base sm:text-lg text-[#16291F] leading-snug">
                        {challenge.title}
                      </h2>
                      <p className="text-xs text-[#4A6356] mt-0.5 flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>{challenge.partnerOrg}</span>
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#355243] leading-relaxed mb-3">
                    {challenge.subtitle}
                  </p>

                  <p className="text-xs text-[#516D5E]">
                    <span className="font-semibold text-[#16291F]">المهارات: </span>
                    {challenge.skillsGained.join(' · ')}
                  </p>
                </div>

                {/* Progress + Interactive CTA */}
                <div className="pt-3 border-t border-[#EDF4EF] space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#4A6356]">
                        {isCompleted
                          ? 'مكتمل وموثّق'
                          : isJoined
                            ? `التقدم: ${doneSteps} من ${challenge.steps.length} خطوات`
                            : `${challenge.steps.length} خطوات عملية`}
                      </span>
                      <span className="font-bold text-[#1E7A4C] tabular-nums">{pct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E8F0EB] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1E7A4C] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isCompleted ? (
                      <button
                        type="button"
                        onClick={() => setActiveChallengeModalId(challenge.id)}
                        className="w-full miras-btn-secondary py-2.5 px-4 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5 text-[#1E7A4C]"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>مراجعة الإنجاز</span>
                      </button>
                    ) : isJoined ? (
                      <button
                        type="button"
                        onClick={() => setActiveChallengeModalId(challenge.id)}
                        className="w-full miras-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <Play className="w-4 h-4" />
                        <span>أكمل التحدي الآن</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            joinChallenge(challenge.id);
                            setActiveChallengeModalId(challenge.id);
                          }}
                          className="flex-1 miras-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold"
                        >
                          انضم وابدأ التحدي
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveChallengeModalId(challenge.id)}
                          className="miras-btn-secondary py-2.5 px-3.5 rounded-2xl text-xs font-bold"
                        >
                          التفاصيل
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
