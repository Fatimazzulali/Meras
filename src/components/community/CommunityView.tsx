import React, { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Flame,
  HeartHandshake,
  Share2,
  Star,
  Users,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { COMMUNITY_MISSIONS } from '../../data/mirasData';

export const CommunityView: React.FC = () => {
  const {
    userName,
    xp,
    currentLevel,
    streakDays,
    completedChallengeIds,
    joinedCommunityIds,
    joinCommunityMission,
    leaderboard,
    privacyAnonymous,
    togglePrivacyAnonymous,
    kudosGivenIds,
    sendKudos,
  } = useMiras();

  const [copiedShare, setCopiedShare] = useState(false);

  const shareText = `أنجزت ${completedChallengeIds.length} تحديات تطوعية وجمعت ${xp} نقطة خبرة برتبة "${currentLevel.title}" في منصة مِراس! 🌱✨`;

  const handleCopyShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="miras-card rounded-3xl p-6 sm:p-7 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#FFF2EA]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#1E7A4C] mb-1">مجتمع مِراس المتعاون</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] text-balance">
              معاً نصنع أثراً أوسع ونحتفي بكل خطوة
            </h1>
            <p className="text-sm text-[#4A6356] mt-1.5 max-w-2xl leading-relaxed">
              انضم إلى مبادرات الفرق الجماعية، شارك إنجازاتك بأسلوب محفّز، وتحكّم بخصوصيتك في أي وقت.
            </p>
          </div>

          <button
            type="button"
            onClick={togglePrivacyAnonymous}
            className="miras-btn-secondary px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-2 self-start shrink-0"
          >
            {privacyAnonymous ? (
              <>
                <EyeOff className="w-4 h-4 text-[#6B5CE0]" />
                <span>الوضع المخفي مفعّل</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-[#1E7A4C]" />
                <span>اسمي ظاهر في المجتمع</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Collaborative Community Missions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#16291F]">
            مهام جماعية مفتوحة للتعاون
          </h2>
          <span className="text-xs text-[#4A6356]">تكاتف المتطوعين يضاعف الأثر</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMMUNITY_MISSIONS.map((mission) => {
            const joined = joinedCommunityIds.includes(mission.id);
            const participants = mission.currentParticipants + (joined ? 1 : 0);
            const pct = Math.min(100, Math.round((participants / mission.targetParticipants) * 100));

            return (
              <article
                key={mission.id}
                className="miras-card-interactive rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#4A6356]">
                    <span className="font-semibold text-[#1E7A4C]">{mission.field}</span>
                    <span>{mission.deadlineLabel}</span>
                  </div>

                  <h3 className="font-bold text-base text-[#16291F] leading-snug">
                    {mission.title}
                  </h3>
                  <p className="text-xs font-medium text-[#5A7566]">{mission.organization}</p>
                  <p className="text-sm text-[#355243] leading-relaxed">{mission.description}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#EDF4EF]">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#4A6356] inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5" />
                        {participants} / {mission.targetParticipants} متطوعاً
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

                  {joined ? (
                    <div className="w-full py-2.5 px-4 rounded-2xl bg-[#EFF8F2] text-[#1E7A4C] text-xs font-bold text-center">
                      أنت مساهم في هذه المهمة ✓
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        joinCommunityMission(mission.id, mission.xpReward, mission.title)
                      }
                      className="w-full miras-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold"
                    >
                      انضم للفريق (+{mission.xpReward} XP)
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Encouraging Leaderboard + Shareable Milestone Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Privacy-conscious Inspiration Board */}
        <section className="lg:col-span-7 miras-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base text-[#16291F]">لوحة الإلهام والتشجيع</h2>
              <p className="text-xs text-[#4A6356]">
                أرسل تحية تشجيع لزملائك واحصل على نقاط تفاعل إيجابية
              </p>
            </div>
            <span className="text-xs font-semibold text-[#1E7A4C]">مساحة آمنة ومحفّزة</span>
          </div>

          <div className="divide-y divide-[#EDF4EF]">
            {leaderboard.map((entry, idx) => {
              const displayName =
                entry.isCurrentUser && privacyAnonymous
                  ? entry.anonymousAlias
                  : entry.name;
              const gaveKudos = kudosGivenIds.includes(entry.id);

              return (
                <div
                  key={entry.id}
                  className={`py-3.5 px-3 rounded-2xl flex items-center justify-between gap-3 ${
                    entry.isCurrentUser ? 'bg-[#EFF8F2]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                        idx === 0
                          ? 'bg-[#FEF7E0] text-[#9A6200] border border-[#F2DA8B]'
                          : 'bg-[#F4F8F5] text-[#4A6356]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#16291F] truncate">
                        {displayName}
                        {entry.isCurrentUser ? ' (أنت)' : ''}
                      </p>
                      <p className="text-xs text-[#4A6356] truncate">
                        {entry.levelTitle} · {entry.topSkill}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-left text-xs tabular-nums">
                      <p className="font-bold text-[#16291F] flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#F4B41A] text-[#F4B41A]" />
                        <span>{entry.xp}</span>
                      </p>
                      <p className="text-[#C85319] flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-[#F28C52] text-[#F28C52]" />
                        <span>{entry.streakDays}ي</span>
                      </p>
                    </div>

                    {!entry.isCurrentUser && (
                      <button
                        type="button"
                        disabled={gaveKudos}
                        onClick={() => sendKudos(entry.id, entry.name)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                          gaveKudos
                            ? 'bg-[#EFF8F2] text-[#1E7A4C]'
                            : 'bg-white border border-[#DCEBE1] text-[#355243] hover:bg-[#FFF6F0] hover:border-[#F6C8AD]'
                        }`}
                      >
                        <HeartHandshake className="w-3.5 h-3.5" />
                        <span>{gaveKudos ? 'تم التشجيع' : 'شجّع'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Shareable Milestone Card */}
        <section className="lg:col-span-5 miras-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1E7A4C]">
            <Share2 className="w-4 h-4" />
            <span>بطاقة إنجاز قابلة للمشاركة</span>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#1E7A4C] to-[#145836] text-white p-5 space-y-4 shadow-md">
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold">مِراس</span>
              <span className="text-xs text-[#B9F3CE]">بطاقة مستكشف أثر</span>
            </div>

            <div>
              <p className="text-xs text-[#B9F3CE]">المتطوع</p>
              <p className="text-lg font-bold">
                {privacyAnonymous ? 'مستكشف مِراس الملهم' : userName}
              </p>
              <p className="text-xs text-[#FCE192] font-semibold mt-0.5">{currentLevel.title}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-center">
              <div>
                <p className="text-base font-bold tabular-nums">{xp}</p>
                <p className="text-[11px] text-[#CBEAD6]">نقطة خبرة</p>
              </div>
              <div>
                <p className="text-base font-bold tabular-nums">{completedChallengeIds.length}</p>
                <p className="text-[11px] text-[#CBEAD6]">تحديات</p>
              </div>
              <div>
                <p className="text-base font-bold tabular-nums">{streakDays}</p>
                <p className="text-[11px] text-[#CBEAD6]">أيام متصلة</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyShare}
            className="w-full miras-btn-secondary py-2.5 px-4 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            {copiedShare ? (
              <>
                <Check className="w-4 h-4 text-[#1E7A4C]" />
                <span>تم نسخ نص الإنجاز لمشاركته!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>نسخ ملخص الإنجاز للمشاركة</span>
              </>
            )}
          </button>
        </section>
      </div>
    </div>
  );
};
