import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Sparkles,
  Unlock,
  UserCheck,
  Users,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { ORGANIZATION_NEEDS, TRACK_OPTIONS } from '../../data/mirasData';
import { TrackId, WorkMode } from '../../types/miras';
import { getModeLabel, scoreNeedMatch } from '../../utils/matching';

export const OpportunitiesView: React.FC = () => {
  const {
    xp,
    availability,
    isAvailabilityActive,
    matchedOpportunities,
    unlockedOpportunityIds,
    claimOpportunity,
    joinedNeedIds,
    joinOrganizationNeed,
    setActiveTab,
    setAiRoleMode,
    setAiDrawerOpen,
  } = useMiras();

  const [trackFilter, setTrackFilter] = useState<TrackId>('all');
  const [modeFilter, setModeFilter] = useState<WorkMode | 'all'>('all');

  const scoredNeeds = useMemo(() => {
    return ORGANIZATION_NEEDS.filter((n) => {
      if (trackFilter !== 'all' && n.track !== trackFilter) return false;
      if (modeFilter !== 'all' && n.mode !== modeFilter && n.mode !== 'hybrid') return false;
      return true;
    })
      .map((need) => ({
        need,
        match: isAvailabilityActive ? scoreNeedMatch(availability, need) : null,
      }))
      .sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0));
  }, [availability, isAvailabilityActive, modeFilter, trackFilter]);

  const filteredPartnerOpportunities = useMemo(() => {
    return matchedOpportunities.filter(({ opportunity }) => {
      if (trackFilter !== 'all' && opportunity.track && opportunity.track !== trackFilter) {
        return false;
      }
      if (
        modeFilter !== 'all' &&
        opportunity.mode &&
        opportunity.mode !== modeFilter &&
        opportunity.mode !== 'hybrid'
      ) {
        return false;
      }
      return true;
    });
  }, [matchedOpportunities, modeFilter, trackFilter]);

  return (
    <div className="space-y-6">
      {/* Header Hero */}
      <section className="miras-card rounded-3xl p-6 sm:p-7 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#F1EFFD]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#1E7A4C]">بوابة الفرص والمبادرات في مِراس</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] text-balance">
              فرص تطوعية ومهنية مصممة لمهاراتك وجاهزيتك
            </h1>
            <p className="text-sm text-[#385445] max-w-2xl leading-relaxed">
              تصفّح احتياجات الجمعيات الفعلية والفرص المهنية المرتبطة بتقدّمك. عند تفعيل حالة «أنا جاهز»، ترتفع تلقائياً الفرص الأنسب لوقتك ومهاراتك.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('availability')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                isAvailabilityActive
                  ? 'bg-[#EFF8F2] border-2 border-[#8AD1A8] text-[#1E7A4C]'
                  : 'miras-btn-gold'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>
                {isAvailabilityActive ? '🟢 حالتك: متاح للمواءمة' : 'فعّل حالة: أنا جاهز'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAiRoleMode('volunteer');
                setAiDrawerOpen(true);
              }}
              className="miras-btn-secondary px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Bot className="w-4 h-4 text-[#1E7A4C]" />
              <span>رشّح لي عبر المساعد</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {TRACK_OPTIONS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTrackFilter(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all whitespace-nowrap ${
                trackFilter === t.id
                  ? 'bg-[#1E7A4C] border-[#1E7A4C] text-white'
                  : 'bg-white border-[#DCEBE1] text-[#4A6356] hover:border-[#9FD3B2]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as WorkMode | 'all')}
          aria-label="تصفية الفرص حسب النمط"
          className="rounded-xl border-2 border-[#DCEBE1] bg-white px-3.5 py-2 text-xs font-bold text-[#16291F] focus:outline-none focus:border-[#1E7A4C]"
        >
          <option value="all">كل أنماط المشاركة</option>
          <option value="remote">عن بُعد</option>
          <option value="onsite">حضوري</option>
          <option value="hybrid">هجين</option>
        </select>
      </div>

      {/* Section 1: Organization Needs (Matched with Availability) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#16291F]">
              احتياجات الجمعيات والمبادرات الجارية
            </h2>
            <p className="text-xs text-[#4A6356] mt-0.5">
              {isAvailabilityActive
                ? 'مرتبة حسب نسبة التوافق مع فترة جاهزيتك ومهاراتك المعلنة'
                : 'ساهم بمهاراتك في تلبية احتياج مجتمعي واكسب نقاط خبرة موثقة'}
            </p>
          </div>
          <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
            {scoredNeeds.length} فرص مجتمعية
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scoredNeeds.map(({ need, match }) => {
            const joined = joinedNeedIds.includes(need.id);
            return (
              <div
                key={need.id}
                className="miras-card rounded-3xl p-5 bg-white flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#1E7A4C]">{need.trackLabel}</span>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#FAF7EE] border border-[#DCEBE1] text-[#355243] font-semibold">
                        {getModeLabel(need.mode)}
                      </span>
                      {match && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#FEF7E0] border border-[#F2D57E] text-[#8E5B00] font-bold tabular-nums">
                          {match.score}% توافق
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#16291F]">{need.title}</h3>
                    <p className="text-xs font-semibold text-[#4A6356] mt-0.5">{need.organization}</p>
                  </div>

                  <p className="text-sm text-[#355243] leading-relaxed">{need.description}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {need.requiredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-xl bg-[#EFF8F2] text-[#1E7A4C] text-[11px] font-semibold"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>

                  {match && match.reasons.length > 0 && (
                    <p className="text-xs font-medium text-[#6B5CE0]">
                      سبب الترشيح: {match.reasons.join(' · ')}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#557061] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {need.location}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {need.estimatedHoursPerVolunteer} ساعات
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5" />
                      مطلوب {need.volunteersNeeded} متطوعين
                    </span>
                  </div>
                </div>

                {joined ? (
                  <div className="w-full py-2.5 px-4 rounded-2xl bg-[#EFF8F2] text-[#1E7A4C] text-xs font-bold inline-flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تم انضمامك إلى هذا الاحتياج بنجاح</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => joinOrganizationNeed(need.id, need.title, need.xpReward)}
                    className="w-full miras-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>شارك في تلبية الاحتياج (+{need.xpReward} XP)</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Partner Career & Leadership Opportunities */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#16291F]">
              الفرص المهنية والقيادية لدى الشركاء
            </h2>
            <p className="text-xs text-[#4A6356] mt-0.5">
              فرص تدريب تعاوني ومنح وتوظيف تُفتح تلقائياً برصيد نقاطك ومهاراتك الموثقة
            </p>
          </div>
          <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
            رصيدك الحالي: {xp} XP
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPartnerOpportunities.map(({ opportunity: opp, score, reason }) => {
            const isUnlocked = xp >= opp.requiredXp;
            const isClaimed = unlockedOpportunityIds.includes(opp.id);

            return (
              <div
                key={opp.id}
                className={`miras-card rounded-3xl p-5 flex flex-col justify-between gap-4 ${
                  !isUnlocked ? 'opacity-85 bg-[#F8FAF8]' : 'bg-white'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4A6356]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-[#6B5CE0]">{opp.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {opp.location}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                        isUnlocked ? 'text-[#1E7A4C]' : 'text-[#8C6D1F]'
                      }`}
                    >
                      {isUnlocked ? (
                        <>
                          <Unlock className="w-3.5 h-3.5" />
                          <span>مفتوحة لك ({score}% توافق)</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>تفتح عند {opp.requiredXp} XP</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-[#16291F] flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>{opp.title}</span>
                  </h3>
                  <p className="text-xs font-semibold text-[#4A6356]">{opp.organization}</p>
                  <p className="text-sm text-[#355243] leading-relaxed">{opp.description}</p>
                  <p className="text-xs text-[#516D5E]">
                    المهارة المطلوبة: <strong className="text-[#16291F]">{opp.requiredSkill}</strong>{' '}
                    <span className="text-[#6B5CE0]">· {reason}</span>
                  </p>
                </div>

                <div>
                  {isClaimed ? (
                    <div className="w-full py-2.5 px-4 rounded-2xl bg-[#EFF8F2] text-[#1E7A4C] text-xs font-bold inline-flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تم إرسال ملف مهاراتك بنجاح</span>
                    </div>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => claimOpportunity(opp.id, opp.title)}
                      className="w-full miras-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>قدّم بملف مهاراتك الموثّق (+30 XP)</span>
                    </button>
                  ) : (
                    <div className="w-full py-2.5 px-4 rounded-2xl bg-[#EEF3F0] text-[#5C7667] text-xs font-semibold inline-flex items-center justify-center gap-1.5 tabular-nums">
                      <span>تبقّى {opp.requiredXp - xp} نقطة خبرة لفتح التقديم</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
