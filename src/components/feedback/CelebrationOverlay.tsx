import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Sparkles, Star } from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { MirasMascot } from '../mascot/MirasMascot';

export const CelebrationOverlay: React.FC = () => {
  const { activeCelebration, dismissCelebration } = useMiras();

  return (
    <AnimatePresence>
      {activeCelebration && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#16291F]/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={dismissCelebration}
        >
          <motion.div
            initial={{ scale: 0.85, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 14, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#D4E7DA] shadow-2xl p-6 text-center"
          >
            <div className="flex justify-center mb-3">
              <MirasMascot mood="celebrating" size="lg" />
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E7A4C] mb-2">
              {activeCelebration.type === 'badge' ? (
                <Award className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {activeCelebration.type === 'levelup'
                  ? 'ترقية مستوى جديدة'
                  : activeCelebration.type === 'badge'
                    ? 'إنجاز ووسام جديد'
                    : 'إتمام تحدٍ بنجاح'}
              </span>
            </div>

            <h2 className="font-display text-2xl font-bold text-[#16291F] mb-2">
              {activeCelebration.title}
            </h2>
            <p className="text-sm text-[#4A6356] leading-relaxed mb-5">
              {activeCelebration.subtitle}
            </p>

            {activeCelebration.xpAwarded > 0 && (
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FEF7E0] border border-[#F2DA8B] px-4 py-2 mb-6 text-[#8E5B00] font-bold text-sm tabular-nums">
                <Star className="w-4 h-4 fill-[#F4B41A] text-[#F4B41A]" />
                <span>+{activeCelebration.xpAwarded} نقطة خبرة</span>
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={dismissCelebration}
                className="w-full miras-btn-primary py-3 px-6 rounded-2xl text-sm font-bold"
              >
                متابعة الرحلة
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
