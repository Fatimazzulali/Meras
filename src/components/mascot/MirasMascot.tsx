import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MascotMood } from '../../types/miras';

interface MirasMascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  className?: string;
}

const SIZE_MAP = {
  sm: 68,
  md: 100,
  lg: 138,
  xl: 176,
};

function getPoseForMood(mood: MascotMood): { src: string; label: string } {
  switch (mood) {
    case 'celebrating':
      return {
        src: '/assets/miras/mascot-celebrate.png',
        label: 'مِراس يحتفل بالإنجاز بالكأس الذهبي',
      };
    case 'thinking':
      return {
        src: '/assets/miras/mascot-learn.png',
        label: 'مِراس يتعلّم ويطوّر مهاراته',
      };
    case 'excited':
    case 'streak':
      return {
        src: '/assets/miras/mascot-explore.png',
        label: 'مِراس يستكشف فرصاً جديدة بالمنظار',
      };
    case 'gentle':
      return {
        src: '/assets/miras/mascot-plant.png',
        label: 'مِراس يزرع بداية جديدة برفق',
      };
    case 'idle':
    case 'talking':
    case 'encouraging':
    default:
      return {
        src: '/assets/miras/mascot-wave.png',
        label: 'مِراس يلوّح ويرحّب بك',
      };
  }
}

export const MirasMascot: React.FC<MirasMascotProps> = ({
  mood = 'idle',
  size = 'lg',
  onClick,
  className = '',
}) => {
  const px = SIZE_MAP[size];
  const pose = getPoseForMood(mood);
  const [imgError, setImgError] = useState(false);

  const bodyAnimation = (() => {
    switch (mood) {
      case 'celebrating':
        return {
          y: [0, -10, 0, -6, 0],
          rotate: [0, -3, 3, -2, 0],
          scale: [1, 1.05, 1],
          transition: { duration: 1.05, repeat: 2, ease: 'easeInOut' as const },
        };
      case 'excited':
        return {
          y: [0, -6, 0],
          rotate: [0, 2.5, -2.5, 0],
          transition: { duration: 0.85, repeat: 2, ease: 'easeInOut' as const },
        };
      case 'streak':
        return {
          y: [0, -5, 0],
          scale: [1, 1.04, 1],
          transition: { duration: 1.0, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'thinking':
        return {
          y: [0, -3, 0],
          rotate: [0, -2, 0],
          transition: { duration: 2.0, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'talking':
        return {
          y: [0, -4, 0],
          rotate: [0, 1.8, -1.8, 0],
          transition: { duration: 0.75, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'encouraging':
        return {
          y: [0, -5, 0],
          rotate: [0, -3, 3, 0],
          transition: { duration: 1.4, repeat: 2, ease: 'easeInOut' as const },
        };
      case 'gentle':
        return {
          y: [0, 2, 0],
          rotate: [0, 1.5, 0],
          transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const },
        };
      default:
        return {
          y: [0, -4, 0],
          transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' as const },
        };
    }
  })();

  const isCelebrating = mood === 'celebrating';
  const isStreak = mood === 'streak';
  const isExcited = mood === 'excited';
  const isThinking = mood === 'thinking';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={`${pose.label} — اضغط للتحدث مع مِراس`}
      animate={bodyAnimation}
      whileHover={{ scale: 1.06, rotate: 1.5 }}
      whileTap={{ scale: 0.94 }}
      className={`relative inline-flex items-center justify-center select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1E7A4C]/30 rounded-3xl ${
        onClick ? 'cursor-pointer' : 'cursor-default'
      } ${className}`}
      style={{ width: px, height: px }}
    >
      {/* Subtle ambient glow matching current state */}
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full opacity-65 blur-md transition-colors duration-300 pointer-events-none"
        style={{
          background: isCelebrating
            ? 'radial-gradient(circle, rgba(244,180,26,0.42), rgba(71,122,56,0.10))'
            : isStreak
              ? 'radial-gradient(circle, rgba(242,140,82,0.40), rgba(244,180,26,0.10))'
              : 'radial-gradient(circle, rgba(163,217,154,0.38), rgba(30,122,76,0.06))',
        }}
      />

      {/* Contextual external accents (keeps original mascot pixels untouched) */}
      {(isCelebrating || isExcited || isStreak) && (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 1.3, repeat: Infinity }}
          className="absolute -top-1 right-1 z-20 text-sm pointer-events-none"
        >
          {isStreak ? '🔥' : '✨'}
        </motion.span>
      )}

      {isThinking && (
        <motion.span
          aria-hidden="true"
          animate={{ y: [0, -3, 0], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute -top-1 left-2 z-20 flex items-center gap-1 pointer-events-none"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#7C6EE6]" />
          <span className="w-2 h-2 rounded-full bg-[#7C6EE6]" />
        </motion.span>
      )}

      {/* Official MIRAS Mascot Pose */}
      <AnimatePresence mode="wait">
        {!imgError ? (
          <motion.img
            key={pose.src}
            src={pose.src}
            alt={pose.label}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            draggable={false}
            className="relative z-10 w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(22,41,31,0.16)]"
          />
        ) : (
          <span className="relative z-10 w-full h-full rounded-3xl bg-[#EFF8F2] border-2 border-[#C8E0D0] flex items-center justify-center font-display font-bold text-[#1E7A4C] text-lg">
            مِراس
          </span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
