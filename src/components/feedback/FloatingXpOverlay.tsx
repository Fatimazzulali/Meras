import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Star } from 'lucide-react';
import { useMiras } from '../../context/MirasContext';

export const FloatingXpOverlay: React.FC = () => {
  const { floatingXpEvents } = useMiras();

  return (
    <div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {floatingXpEvents.map((ev) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, y: 16, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.94 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2 rounded-2xl bg-[#16291F] text-white px-4 py-2 shadow-xl border border-[#2C4C3A] text-sm font-bold"
          >
            <Star className="w-4 h-4 fill-[#F4B41A] text-[#F4B41A]" />
            <span className="text-[#F8CC54] tabular-nums">+{ev.amount} XP</span>
            <span className="text-xs font-normal text-[#D3E6DA] max-w-[200px] truncate">
              {ev.label}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
