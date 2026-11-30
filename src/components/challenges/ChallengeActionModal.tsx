import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, Sparkles, Star, X } from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { MirasMascot } from '../mascot/MirasMascot';

export const ChallengeActionModal: React.FC = () => {
  const {
    challenges,
    activeChallengeModalId,
    setActiveChallengeModalId,
    joinedChallengeIds,
    completedStepIds,
    completedChallengeIds,
    joinChallenge,
    toggleChallengeStep,
    completeChallenge,
  } = useMiras();

  const [reflection, setReflection] = useState('');

  const challenge = challenges.find((c) => c.id === activeChallengeModalId);
  if (!challenge) return null;

  const isJoined = joinedChallengeIds.includes(challenge.id);
  const isCompleted = completedChallengeIds.includes(challenge.id);
  const doneCount = challenge.steps.filter((s) => completedStepIds.includes(s.id)).length;
  const progressPct = Math.round((doneCount / challenge.steps.length) * 100);
  const allStepsDone = doneCount === challenge.steps.length;

  const handleClose = () => {
    setReflection('');
    setActiveChallengeModalId(null);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#16291F]/45 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl rounded-3xl bg-[#FFFDF7] border-2 border-[#D4E7DA] shadow-2xl overflow-hidden text-right"
        >
          {/* Top Modal Header */}
          <div className="bg-[#EFF8F2] px-6 py-5 border-b border-[#DCEBE1] flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-white border-2 border-[#CBE3D4] flex items-center justify-center text-2xl shrink-0">
                {challenge.emoji}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4A6356] mb-1">
                  <span>{challenge.trackLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{challenge.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {challenge.estimatedTime}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#16291F]">
                  {challenge.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="إغلاق النافذة"
              className="p-2 rounded-xl text-[#4A6356] hover:text-[#16291F] hover:bg-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
            <p className="text-sm text-[#314A3D] leading-relaxed">{challenge.subtitle}</p>

            {/* Skills & Reward Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-[#E1EDE5] px-4 py-3">
              <div className="text-xs text-[#4A6356]">
                <span className="font-semibold text-[#16291F]">المهارات المكتسبة: </span>
                <span>{challenge.skillsGained.join(' · ')}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#9A6200] tabular-nums">
                <Star className="w-4 h-4 fill-[#F4B41A] text-[#F4B41A]" />
                <span>+{challenge.xpReward} XP</span>
              </div>
            </div>

            {/* Interactive Steps Checklist */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-bold text-[#16291F]">خطوات تنفيذ التحدي</h3>
                <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
                  {doneCount} / {challenge.steps.length} ({progressPct}%)
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-[#E6EFE9] overflow-hidden mb-3">
                <div
                  className="h-full rounded-full bg-[#1E7A4C] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="space-y-2.5">
                {challenge.steps.map((step) => {
                  const checked = completedStepIds.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      disabled={isCompleted}
                      onClick={() => toggleChallengeStep(challenge.id, step.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border-2 text-right transition-all ${
                        checked
                          ? 'bg-[#EFF8F2] border-[#9FD3B2] text-[#145836]'
                          : 'bg-white border-[#E1EDE5] hover:border-[#B6D7C2] text-[#16291F]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border-2 transition-colors ${
                          checked
                            ? 'bg-[#1E7A4C] border-[#1E7A4C] text-white'
                            : 'border-[#C5D8CB] bg-[#FAF7EE]'
                        }`}
                      >
                        {checked && <Check className="w-4 h-4" />}
                      </span>
                      <span className={`text-sm font-medium ${checked ? 'line-through opacity-80' : ''}`}>
                        {step.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Impact Reflection */}
            {!isCompleted && (
              <div>
                <label
                  htmlFor="challenge-reflection"
                  className="block text-xs font-semibold text-[#314A3D] mb-1.5"
                >
                  وثّق أثرك بجملة سريعة (اختياري — يُضاف تلقائياً لسجل المهارات)
                </label>
                <textarea
                  id="challenge-reflection"
                  rows={2}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="مثال: قدّمت ورشة تعريفية أمام 12 متطوعاً وتعلّمت إدارة الأسئلة بمرونة..."
                  className="w-full rounded-2xl border-2 border-[#DCEBE1] bg-white px-3.5 py-2.5 text-sm text-[#16291F] placeholder:text-[#869D90] focus:outline-none focus:border-[#1E7A4C]"
                />
              </div>
            )}

            {/* Mascot Encouragement Strip */}
            <div className="flex items-center gap-3 rounded-2xl bg-[#FAF7EE] border border-[#E5EFE8] p-3">
              <MirasMascot mood={allStepsDone ? 'celebrating' : 'encouraging'} size="sm" />
              <p className="text-xs font-medium text-[#355243] leading-relaxed">
                {isCompleted
                  ? 'هذا التحدي مكتمل وموثّق في رحلتك! فخورون بأثرك المستمر.'
                  : allStepsDone
                    ? 'يا سلام! كل الخطوات جاهزة — اضغط زر الإتمام واستلم نقاطك الآن!'
                    : 'علّم على الخطوات كلما أنجزتها، ومتى ما خلّصت اضغط إتمام التحدي.'}
              </p>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="px-6 py-4 bg-white border-t border-[#E4EFE8] flex items-center justify-end gap-3">
            {!isJoined && !isCompleted && (
              <button
                type="button"
                onClick={() => joinChallenge(challenge.id)}
                className="miras-btn-secondary px-5 py-2.5 rounded-2xl text-sm font-bold"
              >
                انضم للتحدي أولاً
              </button>
            )}

            {isCompleted ? (
              <button
                type="button"
                onClick={handleClose}
                className="miras-btn-secondary px-6 py-2.5 rounded-2xl text-sm font-bold"
              >
                إغلاق
              </button>
            ) : (
              <button
                type="button"
                onClick={() => completeChallenge(challenge.id, reflection)}
                className="miras-btn-primary px-6 py-2.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>إتمام التحدي واستلام +{challenge.xpReward} XP</span>
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
