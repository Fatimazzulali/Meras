import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowLeft } from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { MirasMascot } from './MirasMascot';

export const MascotCompanionDock: React.FC = () => {
  const {
    mascotMood,
    mascotBubble,
    dismissMascotBubble,
    pokeMascot,
    setActiveTab,
  } = useMiras();

  return (
    <div
      className="fixed bottom-20 left-4 md:bottom-6 md:left-6 z-40 flex items-end gap-3 max-w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {/* Interactive Mascot Character */}
      <div className="pointer-events-auto shrink-0">
        <MirasMascot mood={mascotMood} size="md" onClick={pokeMascot} />
      </div>

      {/* Contextual Saudi Arabic Speech Bubble */}
      <AnimatePresence mode="wait">
        {mascotBubble && (
          <motion.div
            key={mascotBubble.id}
            initial={{ opacity: 0, scale: 0.88, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto relative max-w-[270px] sm:max-w-[310px] rounded-2xl bg-white border-2 border-[#C7DFCE] shadow-[0_12px_28px_-8px_rgba(22,41,31,0.18)] p-3.5 text-right"
          >
            {/* Speech Tail pointing toward mascot on the left in RTL */}
            <div
              aria-hidden="true"
              className="absolute bottom-4 -left-2.5 w-4 h-4 bg-white border-b-2 border-l-2 border-[#C7DFCE] rotate-45"
            />

            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium leading-relaxed text-[#16291F]">
                {mascotBubble.text}
              </p>
              <button
                type="button"
                onClick={dismissMascotBubble}
                aria-label="إغلاق رسالة مراس"
                className="shrink-0 p-1 rounded-lg text-[#5E7A6A] hover:text-[#16291F] hover:bg-[#EFF8F2] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mascotBubble.ctaLabel && mascotBubble.ctaTab && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab(mascotBubble.ctaTab!);
                  dismissMascotBubble();
                }}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E7A4C] hover:text-[#145836] bg-[#EFF8F2] hover:bg-[#E1F3E7] px-3 py-1.5 rounded-xl transition-colors"
              >
                <span>{mascotBubble.ctaLabel}</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
