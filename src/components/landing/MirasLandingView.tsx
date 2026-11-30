import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Eye,
  HeartHandshake,
  Search,
  Sparkles,
  Sprout,
  Target,
  Users,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { MascotMood } from '../../types/miras';
import { MirasMascot } from '../mascot/MirasMascot';

const OFFICIAL_LOGO_SRC = '/assets/aistudio/Add_a_subheading-1.pdf_4_7debc67b.png';

type KnowledgeRoleId = 'learner' | 'practitioner' | 'expert';
type PartnerPortalKind = 'organization' | 'company' | null;

const KNOWLEDGE_ROLES: {
  id: KnowledgeRoleId;
  num: string;
  title: string;
  summary: string;
  points: string[];
  note: string;
  accentBg: string;
  accentBorder: string;
}[] = [
  {
    id: 'learner',
    num: '٠١',
    title: 'المتعلّم',
    summary: 'يبدأ رحلته باكتشاف مجالات تطوعية جديدة وبناء أولى المهارات العملية.',
    points: [
      'ينضم لفرص ميدانية وتحديات ميسّرة',
      'يتعلّم أساسيات العمل التطوعي المنظّم',
      'يوثّق أولى تجاربه بشواهد موثوقة',
    ],
    note: 'البداية الواثقة تفتح أبواب التخصّص والممارسة.',
    accentBg: '#EFF8F2',
    accentBorder: '#A9D6B9',
  },
  {
    id: 'practitioner',
    num: '٠٢',
    title: 'الممارس',
    summary: 'يطوّر كفاءاته من خلال تحديات حقيقية خارج منطقة الراحة وتجارب موثّقة.',
    points: [
      'يخوض مهام في مجالات متنوعة وتطبيقية',
      'يبني سجلاً من المهارات المرتبطة بدليل',
      'يحصل على تقييمات نوعية من الجهات الشريكة',
    ],
    note: 'الترقي يعتمد على المهارات الموثّقة وجودة الأداء.',
    accentBg: '#FEF7E0',
    accentBorder: '#EED17C',
  },
  {
    id: 'expert',
    num: '٠٣',
    title: 'الخبير والممكّن',
    summary: 'يقود ويرشد وينقل معرفته للجيل التالي ويصمم مبادرات ذات أثر ممتد.',
    points: [
      'يقود الفرق والمبادرات المجتمعية',
      'يرشد المتطوعين الجدد ويقدّم ورش عمل تدريبية',
      'يقيّم المشاريع والفعاليات ويقدّم التوجيه المهني',
    ],
    note: 'يساهم بمرونة: إرشاد عن بُعد، تقييم، أو ساعة استشارة دون التزام ميداني كامل.',
    accentBg: '#FFF2EA',
    accentBorder: '#F4C1A3',
  },
];

const INTERACTIVE_JOURNEY_STEPS: {
  id: string;
  label: string;
  headline: string;
  desc: string;
  mood: MascotMood;
  xpPreview: string;
}[] = [
  {
    id: 'explore',
    label: '١. استكشف',
    headline: 'تحديات تخرجك من المألوف',
    desc: 'اختر فرصة أو تحدياً جديداً في مجالات التقنية أو التعليم أو القيادة بضغطة واحدة.',
    mood: 'excited',
    xpPreview: '+65 XP',
  },
  {
    id: 'plant',
    label: '٢. التزم بهدوء',
    headline: 'استمرارية يومية بدون ضغط',
    desc: 'حافظ على سلسلة عطائك بخطوات خفيفة وتقويم محفّز يحتفي بكل يوم حضور.',
    mood: 'gentle',
    xpPreview: '+25 XP يومياً',
  },
  {
    id: 'learn',
    label: '٣. ابنِ مهاراتك',
    headline: 'مارس مهارات حقيقية في الميدان',
    desc: 'كل مهمة تكملها ترفع رصيدك في الإلقاء، القيادة، والتنظيم الرقمي.',
    mood: 'thinking',
    xpPreview: '+90 XP',
  },
  {
    id: 'celebrate',
    label: '٤. اصنع الفرصة',
    headline: 'أوسمة وشواهد تفتح الأبواب',
    desc: 'حوّل إنجازاتك الميدانية إلى فرص تدريب تعاوني ومقابلات وظيفية حقيقية.',
    mood: 'celebrating',
    xpPreview: 'فتح الفرص',
  },
];

const FAQ_ITEMS = [
  {
    q: 'هل تحدد النقاط والساعات مستواي في مِراس؟',
    a: 'النقاط والساعات تكافئ مشاركتك اليومية وتحفّزك، لكن الانتقال من مستوى المتعلّم إلى الممارس فالخبير يعتمد على المهارات الموثّقة، جودة الأداء، وتقييمات الجهات.',
  },
  {
    q: 'كيف تُوثّق مهاراتي في المنصة؟',
    a: 'كل مهارة في ملفك ترتبط بدليل عملي وجهة شاركت معها ووثّقت أداءك؛ لتصبح سجل كفاءات حقيقي لا مجرد عدّاد ساعات.',
  },
  {
    q: 'لماذا تقترح مِراس تحديات خارج تخصصي؟',
    a: 'التطوع خارج التخصص المعتاد يكشف قدرات جديدة مثل التقديم والقيادة وحل المشكلات، ويرفع جاهزيتك لفرص المستقبل.',
  },
  {
    q: 'كيف تختار الشركات والمؤسسات المواهب؟',
    a: 'تصل الشركات إلى مرشحين أثبتوا مهاراتهم في الميدان عبر ترتيب شفاف يعتمد على الكفاءة الموثّقة والخبرة ذات الصلة وجودة الأداء.',
  },
  {
    q: 'هل يمكن للخبير أن يساهم دون التزام ميداني كامل؟',
    a: 'نعم، يمكن للخبير والممكّن المساهمة بمرونة تامة عبر جلسات إرشاد عن بُعد، مراجعة المبادرات، أو تقديم استشارات تخصصية.',
  },
];

const HERO_LINE_1 = ['عطاء', 'يُقدّر،', 'وكفاءة'];
const HERO_LINE_2 = ['تُثبت،', 'وفرص', 'تُصنع.'];
const HERO_GREETINGS = [
  'هلا بالمغامر! اضغط عليّ أو ابدأ مسارك 🌱',
  'مستعد تحوّل عطاءك لمهارات وفرص حقيقية؟ ✨',
  'كل خطوة صغيرة اليوم تصنع أثراً كبيراً بكرة 🌿',
];

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

const AnimatedStatNumber: React.FC<{
  target: number;
  prefix?: string;
  className?: string;
}> = ({ target, prefix = '', className = '' }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1100;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <p ref={ref} className={className}>
      {prefix}
      {display.toLocaleString('en-US')}
    </p>
  );
};

export const MirasLandingView: React.FC = () => {
  const { enterVolunteerPortal, setAiRoleMode, xp, completedChallengeIds } = useMiras();

  const [activeRole, setActiveRole] = useState<KnowledgeRoleId>('expert');
  const [activePillarIdx, setActivePillarIdx] = useState<number>(0);
  const [journeyStepIdx, setJourneyStepIdx] = useState<number>(0);
  const [heroGreetingIdx, setHeroGreetingIdx] = useState<number>(0);
  const [heroMascotMood, setHeroMascotMood] = useState<MascotMood>('encouraging');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [partnerModal, setPartnerModal] = useState<PartnerPortalKind>(null);
  const [entityName, setEntityName] = useState('');
  const [entityEmail, setEntityEmail] = useState('');
  const [entitySubmitted, setEntitySubmitted] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: pageScroll } = useScroll();
  const smoothScrollBar = useSpring(pageScroll, { stiffness: 140, damping: 24 });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const logoParallaxY = useTransform(heroScroll, [0, 1], [0, -34]);
  const logoParallaxScale = useTransform(heroScroll, [0, 1], [1, 0.9]);
  const ambientParallaxY = useTransform(heroScroll, [0, 1], [0, 48]);

  const selectedRole =
    KNOWLEDGE_ROLES.find((r) => r.id === activeRole) || KNOWLEDGE_ROLES[2];
  const currentJourneyStep = INTERACTIVE_JOURNEY_STEPS[journeyStepIdx];

  const handleHeroMascotTap = () => {
    const moods: MascotMood[] = ['encouraging', 'excited', 'celebrating', 'gentle'];
    setHeroGreetingIdx((prev) => (prev + 1) % HERO_GREETINGS.length);
    setHeroMascotMood((prev) => {
      const idx = moods.indexOf(prev);
      return moods[(idx + 1) % moods.length];
    });
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityName.trim() || !entityEmail.trim()) return;
    setEntitySubmitted(true);
    window.setTimeout(() => {
      setPartnerModal(null);
      setEntitySubmitted(false);
      setEntityName('');
      setEntityEmail('');
    }, 1800);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF7EE] text-[#16291F] overflow-x-hidden">
      {/* Top Scroll Progress Line */}
      <motion.div
        style={{ scaleX: smoothScrollBar }}
        className="fixed top-0 inset-x-0 h-1 bg-gradient-to-l from-[#1E7A4C] via-[#47B875] to-[#F4B41A] origin-right z-50"
      />

      {/* Minimal Translucent Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF7EE]/88 backdrop-blur-md border-b border-[#E3EDE6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none group"
          >
            <img
              src={OFFICIAL_LOGO_SRC}
              alt="شعار مِراس"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain group-hover:scale-105 transition-transform"
            />
            <span className="font-display text-2xl font-bold text-[#16291F]">مِراس</span>
          </a>

          <nav
            aria-label="أقسام الصفحة الرئيسية"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#4A6356]"
          >
            <a
              href="#vision-mission"
              className="hover:text-[#1E7A4C] transition-colors whitespace-nowrap shrink-0"
            >
              الرؤية والرسالة
            </a>
            <a
              href="#about-miras"
              className="hover:text-[#1E7A4C] transition-colors whitespace-nowrap shrink-0"
            >
              عن مِراس
            </a>
            <a
              href="#choose-path"
              className="hover:text-[#1E7A4C] transition-colors whitespace-nowrap shrink-0"
            >
              اختر مسارك
            </a>
            <a
              href="#knowledge-cycle"
              className="hover:text-[#1E7A4C] transition-colors whitespace-nowrap shrink-0"
            >
              رحلة النمو
            </a>
            <a
              href="#faq"
              className="hover:text-[#1E7A4C] transition-colors whitespace-nowrap shrink-0"
            >
              الأسئلة الشائعة
            </a>
          </nav>

          <a
            href="#choose-path"
            className="miras-btn-primary px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <span>اختر مسارك</span>
            <ArrowLeft className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* 1. MONUMENTAL, LUMINOUS, INTERACTIVE HERO */}
      <section
        ref={heroRef}
        id="top"
        className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-8 pb-10 sm:pt-12 sm:pb-12 overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 22%, #EAF7ED 0%, #FAF7EE 58%, #FFFDF7 100%)',
        }}
      >
        {/* Floating Organic Sunlit Orbs */}
        <motion.div
          aria-hidden="true"
          style={{ y: ambientParallaxY }}
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <motion.div
            animate={{ scale: [1, 1.08, 1], x: [0, 14, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full bg-[#B9E8C7]/35 blur-3xl"
          />
          <motion.div
            animate={{ y: [0, 18, 0], opacity: [0.45, 0.7, 0.45] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-36 -right-24 w-72 h-72 rounded-full bg-[#FDE7A9]/50 blur-3xl"
          />
          <motion.div
            animate={{ y: [0, -16, 0], opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-16 -left-24 w-80 h-80 rounded-full bg-[#FAD6BE]/40 blur-3xl"
          />
        </motion.div>

        {/* Centerpiece Composition: Giant PNG Logo + Mascot + Progressive Kinetic Typography */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 flex-1 flex flex-col items-center justify-center text-center">
          <motion.div
            style={{ y: logoParallaxY, scale: logoParallaxScale }}
            initial={{ opacity: 0, scale: 0.76, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, ease: REVEAL_EASE }}
            className="relative mb-6 sm:mb-8 flex items-center justify-center"
          >
            {/* Breathing Halo */}
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.1, 1], opacity: [0.55, 0.85, 0.55] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute w-52 h-52 sm:w-72 sm:h-72 rounded-full bg-gradient-to-b from-[#BCEAC9]/65 via-[#F7EAAB]/40 to-transparent blur-2xl"
            />

            {/* Orbiting Botanical Ring */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
              className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-dashed border-[#8CC6A0]/45"
            />

            {/* Interactive Dominant PNG Logo */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.07, rotate: [0, -2, 2, 0] }}
              whileTap={{ scale: 0.96 }}
              className="relative z-10 w-40 h-40 sm:w-52 sm:h-52 rounded-[2.75rem] bg-white/88 backdrop-blur-sm border-2 border-[#D2E7D8] shadow-[0_24px_60px_-15px_rgba(30,122,76,0.24)] p-5 sm:p-7 flex items-center justify-center cursor-pointer"
            >
              <img
                src={OFFICIAL_LOGO_SRC}
                alt="الشعار الرسمي لمنصة مِراس"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_10px_22px_rgba(30,122,76,0.18)]"
              />
            </motion.div>

            {/* Interactive Official Mascot beside Logo */}
            <motion.div
              initial={{ opacity: 0, x: -28, scale: 0.85 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.5, ease: REVEAL_EASE }}
              className="hidden md:flex flex-col items-center absolute -left-36 -bottom-4"
            >
              <MirasMascot mood={heroMascotMood} size="md" onClick={handleHeroMascotTap} />
              <motion.span
                key={heroGreetingIdx}
                initial={{ opacity: 0, y: 6, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="mt-1.5 rounded-xl bg-white border border-[#CBE3D4] px-3 py-1.5 text-[11px] font-bold text-[#16291F] shadow-sm max-w-[180px]"
              >
                {HERO_GREETINGS[heroGreetingIdx]}
              </motion.span>
            </motion.div>
          </motion.div>

          {/* Brand Signature */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: REVEAL_EASE }}
            className="flex items-center justify-center gap-3 text-sm sm:text-base font-bold text-[#1E7A4C] tracking-wide mb-4"
          >
            <span>مِراس</span>
            <span aria-hidden="true" className="text-[#9EC6AD]">·</span>
            <span className="tracking-widest text-xs sm:text-sm text-[#4A6356]">MIRAS</span>
          </motion.div>

          {/* Kinetic Word-by-Word Masked Headline */}
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-[#16291F] leading-[1.2] tracking-tight text-balance">
            <span className="block overflow-hidden pb-1">
              {HERO_LINE_1.map((word, i) => (
                <motion.span
                  key={word}
                  initial={{ y: '115%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.25 + i * 0.09,
                    ease: REVEAL_EASE,
                  }}
                  className="inline-block ml-2.5 sm:ml-3.5"
                >
                  {word}
                </motion.span>
              ))}
            </span>
            <span className="block overflow-hidden pb-2 text-[#1E7A4C]">
              {HERO_LINE_2.map((word, i) => (
                <motion.span
                  key={word}
                  initial={{ y: '115%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.52 + i * 0.09,
                    ease: REVEAL_EASE,
                  }}
                  className="inline-block ml-2.5 sm:ml-3.5"
                >
                  {word}
                </motion.span>
              ))}
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.82, ease: REVEAL_EASE }}
            className="mt-4 sm:mt-5 text-base sm:text-xl text-[#3B5748] max-w-2xl leading-relaxed"
          >
            منظومة تطوع تفاعلية تحوّل عطاءك اليومي إلى مهارات حقيقية وفرص مستقبلية واعدة.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.95, ease: REVEAL_EASE }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => enterVolunteerPortal('journey')}
              className="miras-btn-primary px-7 py-3.5 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center gap-2"
            >
              <span>ابدأ رحلتك كمتطوع</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <a
              href="#vision-mission"
              className="miras-btn-secondary px-6 py-3.5 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-[#1E7A4C]" />
              <span>اكتشف مِراس</span>
            </a>
          </motion.div>

          {(xp > 95 || completedChallengeIds.length > 0) && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.12 }}
              className="mt-4 text-xs font-bold text-[#1E7A4C] tabular-nums"
            >
              تقدّمك محفوظ في رحلة المتطوع: {xp} نقطة خبرة · {completedChallengeIds.length} تحديات مكتملة
            </motion.p>
          )}
        </div>

        {/* Bottom Anchor of Opening Scene: Partners + Animated Count-up Real Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0, ease: REVEAL_EASE }}
          className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 mt-10 pt-7 border-t border-[#DCEBE1]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 grid grid-cols-3 gap-3">
              <motion.div
                whileHover={{ y: -3, scale: 1.02 }}
                className="rounded-2xl bg-white/92 border border-[#D9E9DF] px-3 py-3.5 text-center shadow-sm"
              >
                <AnimatedStatNumber
                  target={14000}
                  prefix="+"
                  className="font-display text-xl sm:text-3xl font-bold text-[#1E7A4C] tabular-nums"
                />
                <p className="text-[11px] sm:text-xs font-bold text-[#3B5748] mt-1">
                  ساعة تطوعية
                </p>
              </motion.div>

              <motion.div
                whileHover={{ y: -3, scale: 1.02 }}
                className="rounded-2xl bg-white/92 border border-[#D9E9DF] px-3 py-3.5 text-center shadow-sm"
              >
                <AnimatedStatNumber
                  target={67}
                  className="font-display text-xl sm:text-3xl font-bold text-[#D99307] tabular-nums"
                />
                <p className="text-[11px] sm:text-xs font-bold text-[#3B5748] mt-1">
                  جمعية مشاركة
                </p>
              </motion.div>

              <motion.div
                whileHover={{ y: -3, scale: 1.02 }}
                className="rounded-2xl bg-white/92 border border-[#D9E9DF] px-3 py-3.5 text-center shadow-sm"
              >
                <AnimatedStatNumber
                  target={290}
                  prefix="+"
                  className="font-display text-xl sm:text-3xl font-bold text-[#E07036] tabular-nums"
                />
                <p className="text-[11px] sm:text-xs font-bold text-[#3B5748] mt-1">
                  مقابلة وظيفية تمت من خلالنا
                </p>
              </motion.div>
            </div>

            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold text-[#4A6356] mb-2 text-center lg:text-right">
                شركاء مِراس
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <motion.div
                  whileHover={{ y: -2 }}
                  className="rounded-xl bg-white/85 border border-[#E2EEE6] px-2 py-2"
                >
                  <p className="text-xs font-bold text-[#16291F]">MHCC</p>
                  <p className="text-[10px] text-[#4A6356] truncate">رأس المال البشري بالمدينة</p>
                </motion.div>
                <motion.div
                  whileHover={{ y: -2 }}
                  className="rounded-xl bg-white/85 border border-[#E2EEE6] px-2 py-2"
                >
                  <p className="text-xs font-bold text-[#16291F]">مورد</p>
                  <p className="text-[10px] text-[#4A6356] truncate">جمعية مورد المدينة</p>
                </motion.div>
                <motion.div
                  whileHover={{ y: -2 }}
                  className="rounded-xl bg-white/85 border border-[#E2EEE6] px-2 py-2"
                >
                  <p className="text-xs font-bold text-[#16291F]">Misk</p>
                  <p className="text-[10px] text-[#4A6356] truncate">مؤسسة مسك</p>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-20">
        {/* 2. الهدف والرسالة والرؤية (تفاعلية عند الضغط أو المرور) */}
        <section id="vision-mission" className="space-y-8 scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: REVEAL_EASE }}
            className="text-center max-w-2xl mx-auto space-y-2"
          >
            <p className="text-xs font-bold text-[#1E7A4C]">الركائز الأساسية للمبادرة</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#16291F] text-balance">
              هدفنا، رسالتنا، ورؤيتنا
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: Target,
                title: 'الهدف',
                body: 'بناء منظومة تطوع ذكية تحوّل الساعات التطوعية إلى تجارب عملية ومهارات موثّقة تفتح أمام المتطوعين فرصاً حقيقية في التدريب والتوظيف والقيادة المجتمعية.',
                bg: 'bg-[#EFF8F2]',
                activeBorder: 'border-[#1E7A4C]',
                iconBg: 'bg-white border-[#CBE3D4] text-[#1E7A4C]',
                textColor: 'text-[#314E3E]',
              },
              {
                icon: HeartHandshake,
                title: 'الرسالة',
                body: 'تمكين الشباب والجمعيات والشركات من خلال رحلة نمو تفاعلية ممتعة تُقدّر العطاء الميداني، وتُثبت الكفاءات بأدلة واضحة، وتصل المواهب بمن يستحقها.',
                bg: 'bg-[#FEF7E0]',
                activeBorder: 'border-[#D99307]',
                iconBg: 'bg-white border-[#F0DC9B] text-[#C68304]',
                textColor: 'text-[#4A3B12]',
              },
              {
                icon: Eye,
                title: 'الرؤية',
                body: 'أن يكون التطوع في المملكة والعالم العربي مساراً معترفاً به لصناعة الكفاءات الوطنية وبناء أثر مجتمعي ومهني ممتد ومستدام.',
                bg: 'bg-[#FFF2EA]',
                activeBorder: 'border-[#E07036]',
                iconBg: 'bg-white border-[#F5CEB8] text-[#D8652B]',
                textColor: 'text-[#4D2E1D]',
              },
            ].map((pillar, idx) => {
              const Icon = pillar.icon;
              const isSelected = activePillarIdx === idx;
              return (
                <motion.button
                  key={pillar.title}
                  type="button"
                  onClick={() => setActivePillarIdx(idx)}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: REVEAL_EASE }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className={`rounded-3xl p-6 sm:p-7 text-right border-2 transition-all space-y-3.5 ${pillar.bg} ${
                    isSelected
                      ? `${pillar.activeBorder} shadow-lg`
                      : 'border-[#DFECE3] hover:border-[#B6D7C2]'
                  }`}
                >
                  <span
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${pillar.iconBg}`}
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#16291F]">{pillar.title}</h3>
                  <p className={`text-sm sm:text-base leading-relaxed ${pillar.textColor}`}>
                    {pillar.body}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* 3. عن مِراس والفكرة العامة + محاكاة تفاعلية حية للرحلة */}
        <section id="about-miras" className="scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: REVEAL_EASE }}
            className="miras-card rounded-[2rem] p-7 sm:p-10 bg-gradient-to-l from-white via-[#FFFDF7] to-[#EFF8F2] space-y-8"
          >
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-bold text-[#1E7A4C]">عن مِراس والفكرة العامة</p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#16291F] leading-snug text-balance">
                كل عطاء يترك{' '}
                <span className="text-[#1E7A4C]">أثراً</span>، وكل مهارة تفتح{' '}
                <span className="text-[#D99307]">فرصة.</span>
              </h2>
              <p className="text-base sm:text-lg text-[#355243] leading-relaxed">
                تحوّل مِراس التطوع إلى <strong className="text-[#1E7A4C]">رحلة نمو تفاعلية</strong>،
                تربط العطاء الهادف بالمهارات والخبرات وفرص المستقبل. جرّب محاكاة الخطوات بالأسفل:
              </p>
            </div>

            {/* Interactive Stepper Playground (replaces the deleted static cards) */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {INTERACTIVE_JOURNEY_STEPS.map((step, idx) => {
                  const active = idx === journeyStepIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setJourneyStepIdx(idx)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                        active
                          ? 'bg-[#1E7A4C] text-white shadow-[0_3px_0_#145836]'
                          : 'bg-white border border-[#DCEBE1] text-[#3B5748] hover:bg-[#EFF8F2]'
                      }`}
                    >
                      {step.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentJourneyStep.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: REVEAL_EASE }}
                  className="rounded-3xl bg-white border-2 border-[#D6E7DC] p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-6"
                >
                  <div className="space-y-2.5 text-right flex-1">
                    <span className="text-xs font-bold text-[#D99307] tabular-nums">
                      {currentJourneyStep.xpPreview}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#16291F]">
                      {currentJourneyStep.headline}
                    </h3>
                    <p className="text-sm sm:text-base text-[#3B5748] leading-relaxed max-w-xl">
                      {currentJourneyStep.desc}
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => enterVolunteerPortal('journey')}
                        className="miras-btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2"
                      >
                        <span>جرّبها داخل منصة المتطوع</span>
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <MirasMascot
                      mood={currentJourneyStep.mood}
                      size="lg"
                      onClick={() =>
                        setJourneyStepIdx((prev) => (prev + 1) % INTERACTIVE_JOURNEY_STEPS.length)
                      }
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </section>

        {/* 4. من أنت؟ اختر مسارك في مِراس (3 مسارات فقط) */}
        <section id="choose-path" className="space-y-8 scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="text-center max-w-xl mx-auto space-y-2"
          >
            <p className="text-xs font-bold text-[#1E7A4C]">من أنت؟</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#16291F]">
              اختر مسارك في مِراس
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Path 1: أنا متطوع */}
            <motion.article
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0, ease: REVEAL_EASE }}
              whileHover={{ y: -5 }}
              className="miras-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 bg-white"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-12 h-12 rounded-2xl bg-[#EFF8F2] text-[#1E7A4C] flex items-center justify-center">
                    <Sprout className="w-6 h-6" />
                  </span>
                  <span className="text-xs font-bold text-[#4A6356] tabular-nums">٠١</span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#16291F]">أنا متطوع</h3>
                  <p className="text-xs font-semibold text-[#1E7A4C] mt-0.5">
                    ابدأ رحلة نمو تُرى وتُقاس
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-[#355243]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>اكتشف الفرص</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>ابنِ مهاراتك</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>تابع نموك</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => enterVolunteerPortal('journey')}
                className="w-full miras-btn-primary py-3 px-4 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <span>ابدأ من هنا</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </motion.article>

            {/* Path 2: أنا جهة / جمعية */}
            <motion.article
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: REVEAL_EASE }}
              whileHover={{ y: -5 }}
              className="miras-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 bg-[#EFF8F2]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-12 h-12 rounded-2xl bg-white text-[#1E7A4C] border border-[#D4E6DA] flex items-center justify-center">
                    <Users className="w-6 h-6" />
                  </span>
                  <span className="text-xs font-bold text-[#4A6356] tabular-nums">٠٢</span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#16291F]">أنا جهة / جمعية</h3>
                  <p className="text-xs font-semibold text-[#1E7A4C] mt-0.5">
                    اصنع فرصاً وابنِ فرقاً تُحدث أثراً
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-[#355243]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>أنشئ فرصاً تطوعية</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>اكتشف المتطوعين المناسبين</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>ابنِ الفرق وأدرها</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>قيّم الأداء</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setPartnerModal('organization')}
                className="w-full miras-btn-secondary py-3 px-4 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <span>ابدأ من هنا</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </motion.article>

            {/* Path 3: أنا شركة */}
            <motion.article
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.16, ease: REVEAL_EASE }}
              whileHover={{ y: -5 }}
              className="miras-card-interactive rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 bg-white"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-12 h-12 rounded-2xl bg-[#FEF7E0] text-[#B87B00] flex items-center justify-center">
                    <Search className="w-6 h-6" />
                  </span>
                  <span className="text-xs font-bold text-[#4A6356] tabular-nums">٠٣</span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#16291F]">أنا شركة</h3>
                  <p className="text-xs font-semibold text-[#B87B00] mt-0.5">
                    اكتشف مواهب أثبتت نفسها بالتجربة
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-[#355243]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>اكتشف المواهب الصاعدة</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>استعرض المهارات الموثّقة</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>ابحث عن مرشحين محتملين</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                    <span>تواصل مع الكفاءات</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setPartnerModal('company')}
                className="w-full miras-btn-gold py-3 px-4 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <span>ابدأ من هنا</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </motion.article>
          </div>
        </section>

        {/* 5. رحلة لا تنتهي عند التمييز — دورة المعرفة التفاعلية */}
        <section
          id="knowledge-cycle"
          className="miras-card rounded-[2rem] p-7 sm:p-10 bg-white space-y-8 scroll-mt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold text-[#1E7A4C]">دورة المعرفة والنمو</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#16291F]">
                رحلة لا تنتهي عند التمييز
              </h2>
              <p className="text-sm sm:text-base text-[#4A6356] leading-relaxed">
                ثلاثة مستويات تدور في دورة واحدة: الخبراء يرشدون الجدد، والمتعلّمون ينمون،
                والممارسون يكتسبون الخبرة، ثم تنتقل المعرفة إلى الجيل التالي.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-[#EFF8F2] border border-[#D4E7DA] rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#145836]">
              <BadgeCheck className="w-4 h-4 text-[#1E7A4C] shrink-0" />
              <span>الترقي يعتمد على المهارات الموثّقة وجودة الأداء، لا الساعات وحدها</span>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Orbital Circular Knowledge Cycle Diagram */}
            <div className="lg:col-span-5 flex items-center justify-center py-4">
              <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-gradient-to-b from-[#FAF7EE] to-[#EFF8F2] flex items-center justify-center p-8 text-center">
                <motion.div
                  aria-hidden="true"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full border-2 border-dashed border-[#9ACFB0]"
                />
                <div className="relative z-10 space-y-1">
                  <p className="font-display text-xl font-bold text-[#1E7A4C]">دورة المعرفة</p>
                  <p className="text-xs text-[#4A6356]">اضغط على أي مرحلة لاستعراضها</p>
                </div>

                {/* Top Node: 01 المتعلم */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setActiveRole('learner')}
                  className={`absolute -top-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-2xl border-2 text-xs font-bold transition-colors whitespace-nowrap z-20 ${
                    activeRole === 'learner'
                      ? 'bg-[#1E7A4C] text-white border-[#145836] shadow-md'
                      : 'bg-white text-[#16291F] border-[#D4E6DA] hover:border-[#1E7A4C]'
                  }`}
                >
                  ٠١ · المتعلّم
                </motion.button>

                {/* Bottom Right Node: 02 الممارس */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setActiveRole('practitioner')}
                  className={`absolute bottom-3 -right-3 px-4 py-2 rounded-2xl border-2 text-xs font-bold transition-colors whitespace-nowrap z-20 ${
                    activeRole === 'practitioner'
                      ? 'bg-[#F4B41A] text-[#2B1E02] border-[#C98D07] shadow-md'
                      : 'bg-white text-[#16291F] border-[#D4E6DA] hover:border-[#F4B41A]'
                  }`}
                >
                  ٠٢ · الممارس
                </motion.button>

                {/* Bottom Left Node: 03 الخبير والممكن */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setActiveRole('expert')}
                  className={`absolute bottom-3 -left-3 px-4 py-2 rounded-2xl border-2 text-xs font-bold transition-colors whitespace-nowrap z-20 ${
                    activeRole === 'expert'
                      ? 'bg-[#F28C52] text-white border-[#D1682E] shadow-md'
                      : 'bg-white text-[#16291F] border-[#D4E6DA] hover:border-[#F28C52]'
                  }`}
                >
                  ٠٣ · الخبير والممكّن
                </motion.button>
              </div>
            </div>

            {/* Active Stage Details Card */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedRole.id}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: REVEAL_EASE }}
                  className="rounded-3xl p-6 sm:p-7 space-y-4 border-2"
                  style={{
                    backgroundColor: selectedRole.accentBg,
                    borderColor: selectedRole.accentBorder,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1E7A4C]">
                      المرحلة {selectedRole.num} من دورة المعرفة
                    </span>
                    <Sparkles className="w-4 h-4 text-[#F4B41A]" />
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F]">
                    {selectedRole.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#355243] leading-relaxed">
                    {selectedRole.summary}
                  </p>

                  <ul className="space-y-2 text-sm text-[#16291F]">
                    {selectedRole.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="text-xs font-semibold text-[#4A6356] pt-2 border-t border-black/10">
                    {selectedRole.note}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* 6. FAQ Accordion */}
        <section id="faq" className="miras-card rounded-3xl p-6 sm:p-8 bg-white space-y-5 scroll-mt-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#1E7A4C] mb-1">إجابات سريعة</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F]">
              الأسئلة الشائعة
            </h2>
          </div>

          <div className="divide-y divide-[#E6EFE9]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-right font-bold text-sm sm:text-base text-[#16291F] hover:text-[#1E7A4C] transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#1E7A4C]' : 'text-[#5A7566]'
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="text-sm text-[#4A6356] leading-relaxed mt-2.5"
                      >
                        {item.a}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Clean Light Footer */}
      <footer className="border-t border-[#DFECE3] bg-[#FFFDF7] py-8 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <img
                src={OFFICIAL_LOGO_SRC}
                alt="شعار مِراس"
                referrerPolicy="no-referrer"
                className="w-7 h-7 object-contain"
              />
              <span className="font-display text-xl font-bold text-[#16291F]">مِراس</span>
            </div>
            <p className="text-xs text-[#4A6356]">
              عطاء يُقدّر، وكفاءة تُثبت، وفرص تُصنع.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#16291F]">المسارات</p>
            <div className="flex flex-col items-start gap-1.5 text-xs text-[#4A6356]">
              <button
                type="button"
                onClick={() => enterVolunteerPortal('journey')}
                className="hover:text-[#1E7A4C]"
              >
                أنا متطوع
              </button>
              <button
                type="button"
                onClick={() => setPartnerModal('organization')}
                className="hover:text-[#1E7A4C]"
              >
                أنا جهة / جمعية
              </button>
              <button
                type="button"
                onClick={() => setPartnerModal('company')}
                className="hover:text-[#1E7A4C]"
              >
                أنا شركة
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#16291F]">المنصة</p>
            <div className="flex flex-col items-start gap-1.5 text-xs text-[#4A6356]">
              <a href="#vision-mission" className="hover:text-[#1E7A4C]">
                الهدف والرسالة والرؤية
              </a>
              <a href="#about-miras" className="hover:text-[#1E7A4C]">
                عن مِراس
              </a>
              <a href="#faq" className="hover:text-[#1E7A4C]">
                الأسئلة الشائعة
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Organization / Company Modal */}
      {partnerModal && (
        <div
          className="fixed inset-0 z-50 bg-[#16291F]/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPartnerModal(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FFFDF7] border-2 border-[#D4E7DA] shadow-2xl p-6 text-right space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E7A4C]">
              <Building2 className="w-4 h-4" />
              <span>
                {partnerModal === 'organization'
                  ? 'بوابة الجهات والجمعيات'
                  : 'بوابة الشركات وشركاء التوظيف'}
              </span>
            </div>

            <h3 className="font-display text-xl font-bold text-[#16291F]">
              {partnerModal === 'organization'
                ? 'سجّل جمعيتك لصناعة الفرص التطوعية'
                : 'انضم كشركة لاكتشاف المواهب الموثّقة'}
            </h3>

            {entitySubmitted ? (
              <div className="rounded-2xl bg-[#EFF8F2] p-4 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[#1E7A4C] mx-auto" />
                <p className="text-sm font-bold text-[#16291F]">
                  تم استلام طلبكم بنجاح! سيتواصل فريق مِراس معكم قريباً.
                </p>
              </div>
            ) : (
              <form onSubmit={handlePartnerSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#314A3D] mb-1">
                    {partnerModal === 'organization' ? 'اسم الجمعية أو الجهة' : 'اسم الشركة'}
                  </label>
                  <input
                    type="text"
                    required
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    placeholder={
                      partnerModal === 'organization'
                        ? 'مثال: جمعية أثر للتنمية'
                        : 'مثال: شركة سُبل للاستدامة'
                    }
                    className="w-full rounded-xl border-2 border-[#DCEBE1] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1E7A4C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#314A3D] mb-1">
                    البريد الرسمي للتواصل
                  </label>
                  <input
                    type="email"
                    required
                    value={entityEmail}
                    onChange={(e) => setEntityEmail(e.target.value)}
                    placeholder="contact@organization.sa"
                    className="w-full rounded-xl border-2 border-[#DCEBE1] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#1E7A4C]"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPartnerModal(null)}
                    className="miras-btn-secondary px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="miras-btn-primary px-5 py-2 rounded-xl text-xs font-bold"
                  >
                    إرسال الطلب
                  </button>
                </div>

                {partnerModal === 'organization' && (
                  <div className="pt-3 border-t border-[#E5EFE8] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setPartnerModal(null);
                        enterVolunteerPortal('impact');
                      }}
                      className="font-bold text-[#1E7A4C] hover:underline"
                    >
                      استعراض لوحة قياس الأثر
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPartnerModal(null);
                        setAiRoleMode('organization');
                        enterVolunteerPortal('assistant');
                      }}
                      className="font-bold text-[#8E5B00] hover:underline"
                    >
                      تجربة مساعد الجمعيات الذكي
                    </button>
                  </div>
                )}
              </form>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};
