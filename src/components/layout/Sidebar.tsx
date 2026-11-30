import React from 'react';
import {
  BarChart3,
  Bot,
  Briefcase,
  Compass,
  Home,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { NavTab } from '../../types/miras';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'journey', label: 'رحلتي', icon: Compass },
  { id: 'challenges', label: 'التحديات', icon: Target },
  { id: 'opportunities', label: 'الفرص', icon: Sparkles },
  { id: 'availability', label: 'أنا جاهز', icon: UserCheck },
  { id: 'impact', label: 'قياس الأثر', icon: BarChart3 },
  { id: 'assistant', label: 'مساعد مِراس', icon: Bot },
  { id: 'skills', label: 'المهارات والأثر', icon: Briefcase },
  { id: 'community', label: 'المجتمع', icon: Users },
  { id: 'achievements', label: 'الإنجازات', icon: Trophy },
];

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    goToLandingPage,
    soundEnabled,
    toggleSound,
    resetDemoProgress,
    currentLevel,
    xp,
    isAvailabilityActive,
    matchedNeeds,
  } = useMiras();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:right-0 lg:w-[256px] bg-[#FFFDF7] border-l-2 border-[#DFECE3] px-4 py-5 z-30">
      {/* Brand Wordmark -> goes to Pre-login Initiative Landing Page */}
      <button
        type="button"
        onClick={goToLandingPage}
        className="flex items-center gap-3 px-3 mb-5 text-right group focus:outline-none shrink-0"
      >
        <span className="w-10 h-10 rounded-2xl bg-[#FAF7EE] border-2 border-[#D7E4CE] flex items-center justify-center p-1.5 shadow-[0_3px_0_#C9DBC0] group-hover:scale-105 transition-transform">
          <img
            src="/assets/aistudio/Add_a_subheading-1.pdf_4_7debc67b.png"
            alt="شعار مِراس"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </span>
        <div>
          <span className="font-display text-2xl font-bold tracking-tight text-[#16291F] block leading-none">
            مِراس
          </span>
          <span className="text-xs text-[#4A6356] block mt-1">نحو أثر ممتد</span>
        </div>
      </button>

      {/* Primary Navigation */}
      <nav aria-label="التنقل الرئيسي" className="flex-1 overflow-y-auto space-y-1 pr-0.5">
        <button
          type="button"
          onClick={goToLandingPage}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap text-[#4A6356] border-2 border-transparent hover:bg-[#F5F9F6] hover:text-[#16291F]"
        >
          <Home className="w-4 h-4 shrink-0 text-[#5D7869]" />
          <span>الرئيسية (عن المبادرة)</span>
        </button>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[#EFF8F2] text-[#1E7A4C] border-2 border-[#A7D7BA] shadow-[0_3px_0_#CBE7D6]'
                  : 'text-[#4A6356] border-2 border-transparent hover:bg-[#F5F9F6] hover:text-[#16291F]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#1E7A4C]' : 'text-[#5D7869]'}`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.id === 'availability' && isAvailabilityActive && (
                <span
                  className="w-2.5 h-2.5 rounded-full bg-[#22C55E] shrink-0"
                  title="حالة الجاهزية مفعّلة"
                />
              )}
              {item.id === 'opportunities' && isAvailabilityActive && matchedNeeds.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-lg bg-[#FEF7E0] text-[#8E5B00] text-[10px] font-bold tabular-nums shrink-0">
                  {matchedNeeds.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Explorer Summary + Utility Controls */}
      <div className="pt-3 border-t border-[#E5EFE8] space-y-2.5 shrink-0">
        <div className="rounded-2xl bg-[#EFF8F2] p-3 border border-[#D4E8DA]">
          <p className="text-xs text-[#4A6356]">رتبتك الحالية</p>
          <p className="text-sm font-bold text-[#16291F] mt-0.5">{currentLevel.title}</p>
          <p className="text-xs text-[#1E7A4C] font-semibold mt-0.5 tabular-nums">{xp} نقطة خبرة</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-[#DCEBE1] bg-white text-[#355243] hover:bg-[#F4FAF6] transition-colors whitespace-nowrap"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-[#1E7A4C]" />
                <span>الصوت مفعّل</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-[#6B8577]" />
                <span>الصوت صامت</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={resetDemoProgress}
            title="إعادة ضبط الرحلة التجريبية"
            aria-label="إعادة ضبط الرحلة"
            className="p-2 rounded-xl border border-[#DCEBE1] bg-white text-[#5D7869] hover:text-[#16291F] hover:bg-[#F4FAF6] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
