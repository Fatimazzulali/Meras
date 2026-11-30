import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Bot,
  Building2,
  Maximize2,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { AiRoleMode } from '../../types/miras';
import { MirasMascot } from '../mascot/MirasMascot';

const VOLUNTEER_PROMPTS = [
  'اقترح لي تحدياً مناسباً لمهاراتي الحالية ووقتي',
  'ما الفرص المتطابقة مع حالة جاهزيتي؟',
  'أريد تحدياً خارج منطقة الراحة يطور مهاراتي',
  'ابنِ لي خطة رحلة تطوعية لأسبوعين قادمين',
  'لخّص نقاط قوتي وإنجازاتي الحالية في مِراس',
];

const ORGANIZATION_PROMPTS = [
  'ساعدني في تشخيص احتياج مجتمعي وصياغة تحدٍ تطوعي',
  'ما المهارات المطلوبة لمبادرة تدريبية للشباب؟',
  'رشّح لي متطوعين متاحين يطابقون احتياجاً تقنياً',
  'اقترح خطة تنفيذ ومؤشرات قياس أثر لمبادرة بيئية',
];

interface MirasAiChatPanelProps {
  compact?: boolean;
  onExpandFull?: () => void;
  onClose?: () => void;
}

export const MirasAiChatPanel: React.FC<MirasAiChatPanelProps> = ({
  compact = false,
  onExpandFull,
  onClose,
}) => {
  const {
    userName,
    xp,
    currentLevel,
    isAvailabilityActive,
    aiRoleMode,
    setAiRoleMode,
    aiMessages,
    aiLoading,
    aiConfigured,
    sendAiMessage,
    clearAiChat,
  } = useMiras();

  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  const visibleMessages = aiMessages.filter((m) => m.roleMode === aiRoleMode);
  const prompts = aiRoleMode === 'volunteer' ? VOLUNTEER_PROMPTS : ORGANIZATION_PROMPTS;

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [visibleMessages.length, aiLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || aiLoading) return;
    const msg = input;
    setInput('');
    await sendAiMessage(msg, aiRoleMode);
  };

  return (
    <div className="flex flex-col h-full bg-[#FFFDF7] rounded-3xl border-2 border-[#C7DFCE] overflow-hidden shadow-[0_14px_32px_-12px_rgba(22,41,31,0.14)]">
      {/* Top Assistant Header */}
      <div className="bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#FEF7E0] border-b border-[#DCEBE1] px-4 py-3.5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MirasMascot
              mood={aiLoading ? 'thinking' : 'talking'}
              size="sm"
              className="shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-[#16291F] truncate">
                  مساعد مِراس الذكي
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${
                    aiConfigured === false
                      ? 'bg-[#FFF3EB] text-[#C85319]'
                      : 'bg-[#EFF8F2] text-[#1E7A4C]'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{aiConfigured === false ? 'بانتظار الإعداد' : 'متصل'}</span>
                </span>
              </div>
              <p className="text-xs text-[#4A6356] truncate">
                {aiRoleMode === 'volunteer'
                  ? `سياق نشط: ${userName} · ${currentLevel.title} (${xp} XP)${
                      isAvailabilityActive ? ' · 🟢 متاح للتطوع' : ''
                    }`
                  : 'وضع الجهات: تشخيص الاحتياج، تصميم التحديات، ومطابقة المتطوعين'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {visibleMessages.length > 0 && (
              <button
                type="button"
                onClick={() => clearAiChat(aiRoleMode)}
                title="مسح المحادثة"
                aria-label="مسح المحادثة"
                className="p-2 rounded-xl border border-[#DCEBE1] bg-white text-[#5D7869] hover:text-[#C85319] hover:bg-[#FFF3EB] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {compact && onExpandFull && (
              <button
                type="button"
                onClick={onExpandFull}
                title="فتح الصفحة الكاملة"
                aria-label="فتح الصفحة الكاملة"
                className="p-2 rounded-xl border border-[#DCEBE1] bg-white text-[#1E7A4C] hover:bg-[#EFF8F2] transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                title="إغلاق"
                aria-label="إغلاق مساعد مِراس"
                className="p-2 rounded-xl border border-[#DCEBE1] bg-white text-[#4A6356] hover:bg-[#F5F9F6] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Role Switcher: Volunteer vs Organization */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white border border-[#DCEBE1]">
          {(
            [
              { id: 'volunteer', label: 'مساعد المتطوع', icon: User },
              { id: 'organization', label: 'مساعد الجمعيات والجهات', icon: Building2 },
            ] as { id: AiRoleMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((mode) => {
            const Icon = mode.icon;
            const active = aiRoleMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setAiRoleMode(mode.id)}
                className={`py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#1E7A4C] text-white shadow-sm'
                    : 'text-[#4A6356] hover:text-[#16291F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Missing API Key Honest Alert */}
      {aiConfigured === false && (
        <div className="mx-4 mt-3 rounded-2xl bg-[#FFF3EB] border border-[#F6B995] px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#9D3D0E]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            ملاحظة: خدمة الذكاء الاصطناعي على الخادم غير مفعّلة حالياً لعدم توفر مفتاح التشغيل البيئي. عند توفره سيعمل المساعد مباشرة بالربط الحي.
          </span>
        </div>
      )}

      {/* Messages Area */}
      <div
        ref={listRef}
        className={`flex-1 overflow-y-auto px-4 py-4 space-y-3 ${
          compact ? 'min-h-[260px] max-h-[380px]' : 'min-h-[360px] max-h-[520px]'
        }`}
      >
        {visibleMessages.length === 0 ? (
          <div className="space-y-4 py-2">
            <div className="rounded-2xl bg-[#EFF8F2] border border-[#CBE7D6] p-4 space-y-1.5">
              <p className="text-sm font-bold text-[#16291F]">
                {aiRoleMode === 'volunteer'
                  ? `يا حيّ الله ${userName.split(' ')[0]}! أنا مساعد مِراس الذكي 🌱`
                  : 'أهلاً بفريق الشركاء والجمعيات! أنا مساعد مِراس للتصميم التطوعي 🤝'}
              </p>
              <p className="text-xs text-[#385445] leading-relaxed">
                {aiRoleMode === 'volunteer'
                  ? 'أقدر أرشّح لك تحديات تناسب وقتك، أشرح لك الفرص المتطابقة مع جاهزيتك، وأساعدك تبني مسار مهاراتك خطوة بخطوة.'
                  : 'أقدر أساعدكم في تشخيص الاحتياج المجتمعي، تصميم تحدٍ متكامل، ترشيح المتطوعين المتاحين (دون كشف هويتهم)، ووضع مؤشرات قياس الأثر.'}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#4A6356]">جرّب أحد هذه الأسئلة السريعة:</p>
              <div className="flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={aiLoading}
                    onClick={() => sendAiMessage(prompt, aiRoleMode)}
                    className="text-right px-3 py-2 rounded-2xl bg-white border border-[#DCEBE1] hover:border-[#1E7A4C] hover:bg-[#EFF8F2] text-xs font-semibold text-[#16291F] transition-colors disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {visibleMessages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#1E7A4C] text-white rounded-br-sm'
                        : msg.isError
                          ? 'bg-[#FFF1EE] border border-[#F5B8AA] text-[#9D2E16] rounded-bl-sm'
                          : 'bg-white border-2 border-[#E2EDE6] text-[#16291F] rounded-bl-sm shadow-sm'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span
                      className={`block text-[10px] mt-1.5 tabular-nums ${
                        isUser ? 'text-white/75' : 'text-[#6A8476]'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {aiLoading && (
              <div className="flex justify-end">
                <div className="rounded-2xl bg-white border-2 border-[#E2EDE6] px-4 py-3 text-xs font-semibold text-[#1E7A4C] inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#1E7A4C] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#F4B41A] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-[#F28C52] animate-bounce [animation-delay:0.3s]" />
                  <span>مِراس يجهز لك التوصية...</span>
                </div>
              </div>
            )}

            {/* Quick follow-up chips */}
            {!aiLoading && visibleMessages.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {prompts.slice(0, 3).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendAiMessage(prompt, aiRoleMode)}
                    className="px-2.5 py-1 rounded-xl bg-[#FAF7EE] border border-[#DCEBE1] hover:border-[#1E7A4C] text-[11px] font-semibold text-[#355243] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSend}
        className="border-t border-[#DCEBE1] bg-white p-3 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={aiLoading}
          placeholder={
            aiRoleMode === 'volunteer'
              ? 'اسأل مِراس: وش أنسب تحدي لي اليوم؟'
              : 'اسأل مِراس: ساعدني أصمم تحدياً أو أطابق متطوعين...'
          }
          className="flex-1 rounded-2xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-4 py-2.5 text-sm text-[#16291F] focus:outline-none focus:border-[#1E7A4C] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={aiLoading || !input.trim()}
          aria-label="إرسال الرسالة"
          className="miras-btn-primary px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">إرسال</span>
        </button>
      </form>
    </div>
  );
};

export const MirasAiView: React.FC = () => {
  return (
    <div className="space-y-5">
      <section className="miras-card rounded-3xl p-6 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#FEF7E0]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E7A4C]">
              <Bot className="w-4 h-4" />
              <span>مساعد مِراس بالذكاء الاصطناعي</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F]">
              مستشارك الشخصي للتطوع وتصميم المبادرات
            </h1>
            <p className="text-sm text-[#385445] max-w-2xl">
              بدّل بين وضع المتطوع ووضع الجمعيات للحصول على ترشيحات دقيقة وتخطيط ذكي مبني على ملفك وحالة جاهزيتك الحالية.
            </p>
          </div>
        </div>
      </section>

      <MirasAiChatPanel />
    </div>
  );
};

export const MirasAiFloatingAssistant: React.FC = () => {
  const { activeTab, aiDrawerOpen, setAiDrawerOpen, setActiveTab } = useMiras();

  // Hide floating trigger when already viewing full assistant tab
  if (activeTab === 'assistant') {
    return null;
  }

  return (
    <>
      {/* Floating Trigger on Bottom-Right (away from MascotCompanionDock on Bottom-Left) */}
      <button
        type="button"
        onClick={() => setAiDrawerOpen(!aiDrawerOpen)}
        aria-label="فتح مساعد مِراس الذكي"
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-[280px] z-40 miras-btn-primary px-4 py-3 rounded-2xl shadow-[0_12px_28px_-8px_rgba(30,122,76,0.45)] flex items-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap"
      >
        <Bot className="w-4 h-4 shrink-0" />
        <span>اسأل مساعد مِراس</span>
      </button>

      {/* Slide-over / Floating Responsive AI Drawer */}
      <AnimatePresence>
        {aiDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-36 right-4 lg:bottom-20 lg:right-[280px] z-50 w-[min(420px,calc(100vw-2rem))]"
          >
            <MirasAiChatPanel
              compact
              onClose={() => setAiDrawerOpen(false)}
              onExpandFull={() => {
                setAiDrawerOpen(false);
                setActiveTab('assistant');
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
