import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Bot,
  Briefcase,
  Compass,
  Home,
  MoreHorizontal,
  Sparkles,
  Target,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { NavTab } from '../../types/miras';

const PRIMARY_MOBILE_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'journey', label: 'رحلتي', icon: Compass },
  { id: 'challenges', label: 'التحديات', icon: Target },
  { id: 'availability', label: 'أنا جاهز', icon: UserCheck },
  { id: 'impact', label: 'الأثر', icon: BarChart3 },
];

const MORE_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'opportunities', label: 'الفرص', icon: Sparkles },
  { id: 'assistant', label: 'مساعد مِراس', icon: Bot },
  { id: 'skills', label: 'المهارات', icon: Briefcase },
  { id: 'community', label: 'المجتمع', icon: Users },
  { id: 'achievements', label: 'الإنجازات', icon: Trophy },
];

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, goToLandingPage, isAvailabilityActive } = useMiras();
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = MORE_ITEMS.some((i) => i.id === activeTab);

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden fixed bottom-18 inset-x-3 z-50 rounded-3xl bg-[#FFFDF7] border-2 border-[#C7DFCE] shadow-[0_18px_40px_-12px_rgba(22,41,31,0.28)] p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#16291F]">أقسام منصة مِراس</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="إغلاق القائمة"
                className="p-1 rounded-lg text-[#5A7566] hover:bg-[#EFF8F2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMoreOpen(false);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#EFF8F2] border-[#9FD3B2] text-[#1E7A4C]'
                        : 'bg-white border-[#E5EFE8] text-[#355243]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  goToLandingPage();
                }}
                className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border bg-white border-[#E5EFE8] text-[#355243] text-xs font-bold"
              >
                <Home className="w-4 h-4" />
                <span className="whitespace-nowrap">عن المبادرة</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        aria-label="التنقل السريع للجوال"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#FFFDF7]/95 backdrop-blur-md border-t-2 border-[#DFECE3] px-2 flex items-center justify-around"
      >
        {PRIMARY_MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setActiveTab(item.id);
              }}
              className={`relative flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl min-w-[56px] transition-colors ${
                isActive ? 'text-[#1E7A4C] bg-[#EFF8F2]' : 'text-[#5A7566] hover:text-[#16291F]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold whitespace-nowrap">{item.label}</span>
              {item.id === 'availability' && isAvailabilityActive && (
                <span className="absolute top-1.5 left-2 w-2 h-2 rounded-full bg-[#22C55E]" />
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((prev) => !prev)}
          className={`flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl min-w-[56px] transition-colors ${
            moreOpen || isMoreActive
              ? 'text-[#1E7A4C] bg-[#EFF8F2]'
              : 'text-[#5A7566] hover:text-[#16291F]'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[11px] font-semibold whitespace-nowrap">المزيد</span>
        </button>
      </nav>
    </>
  );
};
