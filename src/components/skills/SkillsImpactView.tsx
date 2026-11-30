import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  FilePlus2,
  Lock,
  MapPin,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { INITIAL_SKILLS, OPPORTUNITIES } from '../../data/mirasData';

export const SkillsImpactView: React.FC = () => {
  const {
    xp,
    skillMasteryMap,
    evidenceRecords,
    addEvidenceRecord,
    unlockedOpportunityIds,
    claimOpportunity,
  } = useMiras();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [skillName, setSkillName] = useState(INITIAL_SKILLS[0].name);
  const [hours, setHours] = useState(3);
  const [impactSummary, setImpactSummary] = useState('');

  const handleSubmitEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organization.trim() || !impactSummary.trim()) return;
    addEvidenceRecord({
      title: title.trim(),
      organization: organization.trim(),
      skillName,
      hours: Math.max(1, hours),
      impactSummary: impactSummary.trim(),
    });
    setTitle('');
    setOrganization('');
    setImpactSummary('');
    setHours(3);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Core Value Proposition Pipeline */}
      <section className="miras-card rounded-3xl p-6 sm:p-7 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#F1EFFD]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold text-[#1E7A4C] mb-1">القيمة المهنية في مِراس</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] text-balance">
              من عطاء تطوعي إلى كفاءة مهنية موثّقة
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="miras-btn-primary px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-2 self-start shrink-0"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>{showForm ? 'إخفاء النموذج' : 'وثّق أثراً جديداً (+35 XP)'}</span>
          </button>
        </div>

        {/* 4-Step Visual Chain */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { step: '01', label: 'تجربة تطوعية', desc: 'مشاركة فعلية أو تحدٍ ميداني' },
            { step: '02', label: 'مهارة مكتسبة', desc: 'ممارسة عملية تنمّي كفاءتك' },
            { step: '03', label: 'إثبات موثّق', desc: 'شهادة رقمية وأثر بالأرقام' },
            { step: '04', label: 'فرصة مستقبلية', desc: 'تدريب، منحة، أو مسار وظيفي' },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-white/90 border border-[#DCEBE1] p-3.5"
            >
              <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">{item.step}</span>
              <p className="font-bold text-sm text-[#16291F] mt-0.5">{item.label}</p>
              <p className="text-xs text-[#4A6356] mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Document Impact Form */}
      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmitEvidence}
          className="miras-card rounded-3xl p-6 space-y-4 bg-white"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#16291F]">إضافة إثبات أثر جديد لسجلك</h2>
            <span className="text-xs font-bold text-[#1E7A4C]">+35 نقطة خبرة عند التوثيق</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#314A3D] mb-1">
                عنوان المبادرة أو المهمة
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: تنظيم ملتقى التوجيه المهني"
                className="w-full rounded-xl border-2 border-[#DCEBE1] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1E7A4C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#314A3D] mb-1">
                الجهة أو الجمعية الشريكة
              </label>
              <input
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="مثال: جمعية بناء القدرات"
                className="w-full rounded-xl border-2 border-[#DCEBE1] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1E7A4C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#314A3D] mb-1">
                المهارة الرئيسية المطبّقة
              </label>
              <select
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                className="w-full rounded-xl border-2 border-[#DCEBE1] px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#1E7A4C]"
              >
                {INITIAL_SKILLS.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#314A3D] mb-1">
                عدد الساعات الموثقة
              </label>
              <input
                type="number"
                min={1}
                max={40}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full rounded-xl border-2 border-[#DCEBE1] px-3.5 py-2 text-sm tabular-nums focus:outline-none focus:border-[#1E7A4C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#314A3D] mb-1">
              النتيجة والأثر القابل للقياس
            </label>
            <textarea
              required
              rows={2}
              value={impactSummary}
              onChange={(e) => setImpactSummary(e.target.value)}
              placeholder="مثال: إعداد جدول المتطوعين لـ 30 مشاركاً ورفع كفاءة التنسيق اليومي..."
              className="w-full rounded-xl border-2 border-[#DCEBE1] px-3.5 py-2 text-sm focus:outline-none focus:border-[#1E7A4C]"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="miras-btn-secondary px-4 py-2 rounded-xl text-xs font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="miras-btn-primary px-5 py-2 rounded-xl text-xs font-bold"
            >
              حفظ وتوثيق الأثر
            </button>
          </div>
        </motion.form>
      )}

      {/* Skills Mastery & Verified Evidence Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Acquired Skills Matrix */}
        <section className="lg:col-span-5 miras-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#16291F]">الكفاءات والمهارات المكتسبة</h2>
            <span className="text-xs text-[#4A6356]">تتحدث تلقائياً مع التحديات</span>
          </div>

          <div className="space-y-4">
            {INITIAL_SKILLS.map((skill) => {
              const score = skillMasteryMap[skill.id] ?? skill.baseLevel;
              return (
                <div key={skill.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#16291F]">{skill.name}</p>
                      <p className="text-[11px] text-[#4A6356]">{skill.category}</p>
                    </div>
                    <span className="text-sm font-bold text-[#1E7A4C] tabular-nums">{score}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#E8F0EB] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-l from-[#1E7A4C] to-[#56C281]"
                      initial={{ width: 0 }}
                      animate={{ width: `${score}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <p className="text-xs text-[#557061] leading-relaxed">{skill.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Verified Evidence Log */}
        <section className="lg:col-span-7 miras-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#16291F]">سجل الإثباتات والشواهد الموثقة</h2>
            <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
              {evidenceRecords.length} شواهد موثقة
            </span>
          </div>

          <div className="space-y-3">
            {evidenceRecords.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl bg-[#FAF7EE] border border-[#E2EDE6] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#4A6356] mb-1">
                      <span className="font-semibold text-[#1E7A4C]">{ev.organization}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{ev.hours} ساعات</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.dateLabel}</span>
                    </div>
                    <h3 className="font-bold text-sm text-[#16291F]">{ev.title}</h3>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E7A4C] shrink-0">
                    <BadgeCheck className="w-4 h-4" />
                    <span>موثّق</span>
                  </span>
                </div>

                <p className="text-xs text-[#355243] leading-relaxed">{ev.impactSummary}</p>
                <p className="text-xs font-medium text-[#6B5CE0]">
                  الكفاءة المرتبطة: {ev.skillName}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Professional Opportunities Unlocked by Impact */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#16291F]">
              بوابة الفرص المهنية والقيادية
            </h2>
            <p className="text-xs text-[#4A6356] mt-0.5">
              تُفتح تلقائياً كلما جمعت نقاط خبرة ووثّقت مهاراتك من الميدان
            </p>
          </div>
          <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
            رصيدك الحالي: {xp} XP
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OPPORTUNITIES.map((opp) => {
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
                          <span>مفتوحة لك</span>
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
                    المهارة المطلوبة: <strong className="text-[#16291F]">{opp.requiredSkill}</strong>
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
