import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Filter,
  HeartHandshake,
  Info,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import { INITIAL_CHALLENGES, SAMPLE_IMPACT_RECORDS, TRACK_OPTIONS } from '../../data/mirasData';
import { TrackId } from '../../types/miras';

type DateRangeFilter = 'all' | 'last3' | 'last6';

const TRACK_COLORS: Record<string, { bar: string; light: string; text: string }> = {
  tech: { bar: '#7C6EE6', light: '#F1EFFD', text: '#5748C8' },
  education: { bar: '#F4B41A', light: '#FEF7E0', text: '#8E5B00' },
  environment: { bar: '#1E7A4C', light: '#EFF8F2', text: '#1E7A4C' },
  leadership: { bar: '#F28C52', light: '#FFF2EA', text: '#C85319' },
};

export const ImpactDashboardView: React.FC = () => {
  const { evidenceRecords, completedChallengeIds, joinedNeedIds, isAvailabilityActive } =
    useMiras();

  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [selectedTrack, setSelectedTrack] = useState<TrackId>('all');
  const [selectedOrg, setSelectedOrg] = useState<string>('all');
  const [selectedInitiative, setSelectedInitiative] = useState<string>('all');
  const [hoveredMonthKey, setHoveredMonthKey] = useState<string | null>(null);
  const [hoveredValueMonthKey, setHoveredValueMonthKey] = useState<string | null>(null);
  const [activeCategoryKey, setActiveCategoryKey] = useState<string | null>(null);

  // Live session additions calculated honestly from current user's verified session actions
  const sessionHours = useMemo(
    () => evidenceRecords.reduce((acc, ev) => acc + ev.hours, 0),
    [evidenceRecords]
  );
  const sessionCompletedChallenges = completedChallengeIds.length;
  const sessionNeedsJoined = joinedNeedIds.length;
  const sessionEstimatedValue = sessionHours * 75 + sessionNeedsJoined * 300;

  const organizations = useMemo(() => {
    return Array.from(new Set(SAMPLE_IMPACT_RECORDS.map((r) => r.organization)));
  }, []);

  const initiatives = useMemo(() => {
    return Array.from(
      new Set(
        SAMPLE_IMPACT_RECORDS.filter(
          (r) =>
            (selectedOrg === 'all' || r.organization === selectedOrg) &&
            (selectedTrack === 'all' || r.track === selectedTrack)
        ).map((r) => r.initiative)
      )
    );
  }, [selectedOrg, selectedTrack]);

  const filteredRecords = useMemo(() => {
    const allowedMonths =
      dateRange === 'last3'
        ? ['2026-09', '2026-10', '2026-11']
        : dateRange === 'last6'
          ? ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
          : null;

    return SAMPLE_IMPACT_RECORDS.filter((rec) => {
      if (allowedMonths && !allowedMonths.includes(rec.monthKey)) return false;
      if (selectedTrack !== 'all' && rec.track !== selectedTrack) return false;
      if (selectedOrg !== 'all' && rec.organization !== selectedOrg) return false;
      if (selectedInitiative !== 'all' && rec.initiative !== selectedInitiative) return false;
      return true;
    });
  }, [dateRange, selectedInitiative, selectedOrg, selectedTrack]);

  // 8 Core KPIs
  const kpis = useMemo(() => {
    const includeLive = selectedTrack === 'all' && selectedOrg === 'all' && selectedInitiative === 'all';
    const baseTotalHours = filteredRecords.reduce((s, r) => s + r.totalHours, 0);
    const baseSkillHours = filteredRecords.reduce((s, r) => s + r.skillBasedHours, 0);
    const baseCompletedNeeds = filteredRecords.reduce((s, r) => s + r.completedNeeds, 0);
    const baseBeneficiaries = filteredRecords.reduce((s, r) => s + r.beneficiaries, 0);
    const baseEconomicValue = filteredRecords.reduce((s, r) => s + r.economicValueSAR, 0);
    const uniqueOrgs = new Set(filteredRecords.map((r) => r.organization));
    const uniqueSkills = new Set(filteredRecords.flatMap((r) => r.skillsUsed));
    const peakMonthlyVolunteers = filteredRecords.reduce(
      (max, r) => Math.max(max, r.activeVolunteers),
      0
    );
    const distinctMonthCount = Math.max(1, new Set(filteredRecords.map((r) => r.monthKey)).size);
    const avgActiveVolunteers = Math.round(
      filteredRecords.reduce((s, r) => s + r.activeVolunteers, 0) / distinctMonthCount
    );
    const activeVolunteersDisplay = Math.max(peakMonthlyVolunteers, avgActiveVolunteers);

    const totalHours = baseTotalHours + (includeLive ? sessionHours : 0);
    const skillHours = baseSkillHours + (includeLive ? sessionHours : 0);
    const completedNeeds =
      baseCompletedNeeds + (includeLive ? sessionCompletedChallenges + sessionNeedsJoined : 0);
    const economicValue = baseEconomicValue + (includeLive ? sessionEstimatedValue : 0);
    const matchedTotal = filteredRecords.reduce((s, r) => s + r.matchedVolunteers, 0);
    const openSlotsTotal = filteredRecords.reduce((s, r) => s + r.openSlots, 0);

    return {
      totalHours,
      skillHours,
      skillRatio: totalHours > 0 ? Math.round((skillHours / totalHours) * 100) : 0,
      completedNeeds,
      beneficiaries: baseBeneficiaries,
      activeVolunteers: activeVolunteersDisplay + (includeLive && isAvailabilityActive ? 1 : 0),
      organizationsCount: uniqueOrgs.size,
      skillsCount: uniqueSkills.size,
      economicValue,
      matchedTotal,
      openSlotsTotal,
      matchRate: openSlotsTotal > 0 ? Math.round((matchedTotal / openSlotsTotal) * 100) : 0,
    };
  }, [
    filteredRecords,
    isAvailabilityActive,
    selectedInitiative,
    selectedOrg,
    selectedTrack,
    sessionCompletedChallenges,
    sessionEstimatedValue,
    sessionHours,
    sessionNeedsJoined,
  ]);

  // Monthly Timeline Series
  const monthlySeries = useMemo(() => {
    const map = new Map<
      string,
      {
        monthKey: string;
        monthLabel: string;
        totalHours: number;
        skillBasedHours: number;
        beneficiaries: number;
        activeVolunteers: number;
        matchedVolunteers: number;
        openSlots: number;
        economicValueSAR: number;
      }
    >();

    filteredRecords.forEach((rec) => {
      const existing = map.get(rec.monthKey) || {
        monthKey: rec.monthKey,
        monthLabel: rec.monthLabel,
        totalHours: 0,
        skillBasedHours: 0,
        beneficiaries: 0,
        activeVolunteers: 0,
        matchedVolunteers: 0,
        openSlots: 0,
        economicValueSAR: 0,
      };
      existing.totalHours += rec.totalHours;
      existing.skillBasedHours += rec.skillBasedHours;
      existing.beneficiaries += rec.beneficiaries;
      existing.activeVolunteers += rec.activeVolunteers;
      existing.matchedVolunteers += rec.matchedVolunteers;
      existing.openSlots += rec.openSlots;
      existing.economicValueSAR += rec.economicValueSAR;
      map.set(rec.monthKey, existing);
    });

    return Array.from(map.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [filteredRecords]);

  // Most Requested Skills
  const topSkills = useMemo(() => {
    const counts = new Map<string, { hours: number; requests: number }>();
    filteredRecords.forEach((rec) => {
      rec.skillsUsed.forEach((skill) => {
        const cur = counts.get(skill) || { hours: 0, requests: 0 };
        cur.hours += Math.round(rec.skillBasedHours / rec.skillsUsed.length);
        cur.requests += rec.completedNeeds;
        counts.set(skill, cur);
      });
    });
    return Array.from(counts.entries())
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 6);
  }, [filteredRecords]);

  // Distribution by Category / Track
  const categoryDistribution = useMemo(() => {
    const map = new Map<string, { track: string; label: string; hours: number; needs: number }>();
    filteredRecords.forEach((rec) => {
      const cur = map.get(rec.track) || {
        track: rec.track,
        label: rec.category,
        hours: 0,
        needs: 0,
      };
      cur.hours += rec.totalHours;
      cur.needs += rec.completedNeeds;
      map.set(rec.track, cur);
    });
    const list = Array.from(map.values());
    const total = list.reduce((s, x) => s + x.hours, 0);
    return list
      .map((item) => ({
        ...item,
        percent: total > 0 ? Math.round((item.hours / total) * 100) : 0,
      }))
      .sort((a, b) => b.hours - a.hours);
  }, [filteredRecords]);

  // Organization & Initiative Breakdown
  const orgBreakdown = useMemo(() => {
    const map = new Map<
      string,
      {
        organization: string;
        initiatives: Set<string>;
        totalHours: number;
        skillHours: number;
        beneficiaries: number;
        completedNeeds: number;
        economicValueSAR: number;
      }
    >();
    filteredRecords.forEach((rec) => {
      const cur = map.get(rec.organization) || {
        organization: rec.organization,
        initiatives: new Set<string>(),
        totalHours: 0,
        skillHours: 0,
        beneficiaries: 0,
        completedNeeds: 0,
        economicValueSAR: 0,
      };
      cur.initiatives.add(rec.initiative);
      cur.totalHours += rec.totalHours;
      cur.skillHours += rec.skillBasedHours;
      cur.beneficiaries += rec.beneficiaries;
      cur.completedNeeds += rec.completedNeeds;
      cur.economicValueSAR += rec.economicValueSAR;
      map.set(rec.organization, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.totalHours - a.totalHours);
  }, [filteredRecords]);

  const resetFilters = () => {
    setDateRange('all');
    setSelectedTrack('all');
    setSelectedOrg('all');
    setSelectedInitiative('all');
  };

  const hasActiveFilters =
    dateRange !== 'all' ||
    selectedTrack !== 'all' ||
    selectedOrg !== 'all' ||
    selectedInitiative !== 'all';

  const maxMonthlyHours = Math.max(1, ...monthlySeries.map((m) => m.totalHours));
  const maxMonthlyValue = Math.max(1, ...monthlySeries.map((m) => m.economicValueSAR));
  const maxSkillHours = Math.max(1, ...topSkills.map((s) => s.hours));

  const hoveredMonth =
    monthlySeries.find((m) => m.monthKey === hoveredMonthKey) ||
    monthlySeries[monthlySeries.length - 1] ||
    null;

  const hoveredValueMonth =
    monthlySeries.find((m) => m.monthKey === hoveredValueMonthKey) ||
    monthlySeries[monthlySeries.length - 1] ||
    null;

  return (
    <div className="space-y-6">
      {/* Hero + Honest Sample Dataset Transparency Notice */}
      <section className="miras-card rounded-3xl p-6 sm:p-7 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#FEF7E0]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1E7A4C]">
              <BarChart3 className="w-4 h-4" />
              <span>لوحة قياس الأثر التطوعي والاقتصادي</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] text-balance">
              أثر يتجاوز عدد الساعات إلى قيمة مجتمعية ومهنية ملموسة
            </h1>
            <p className="text-sm text-[#385445] max-w-2xl leading-relaxed">
              تتبع مؤشرات التطوع المهاري، المهارات الأكثر طلباً، تغطية احتياجات الجمعيات، والقيمة الاقتصادية المقدّرة عبر الزمن مع فلاتر تفاعلية دقيقة.
            </p>
          </div>

          {/* Transparent Data Provenance Card */}
          <div className="rounded-2xl bg-white/95 border-2 border-[#D4E7DA] p-4 max-w-md shrink-0 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E7A4C]">
              <Info className="w-4 h-4 shrink-0" />
              <span>مصدر البيانات: بيانات نموذجية تجريبية + جلستك الحية</span>
            </div>
            <p className="text-xs text-[#4A6356] leading-relaxed">
              الأرقام الإجمالية تمثّل مجموعة بيانات نموذجية مرجعية (Sample Dataset) مهيأة للربط المباشر بقاعدة البيانات، ويُضاف إليها تلقائياً{' '}
              <strong className="text-[#16291F] tabular-nums">{sessionHours} ساعات موثقة</strong>{' '}
              و<strong className="text-[#16291F] tabular-nums">{sessionCompletedChallenges} تحديات</strong> من جلستك الحالية.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Filters Bar */}
      <section className="miras-card rounded-3xl p-4 sm:p-5 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#16291F]">
            <Filter className="w-4 h-4 text-[#1E7A4C]" />
            <span>تصفية مؤشرات الأثر</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C85319] hover:text-[#9D3D0E] px-3 py-1.5 rounded-xl bg-[#FFF3EB] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط الفلاتر</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="impact-date-range" className="block text-xs font-semibold text-[#4A6356] mb-1">
              الفترة الزمنية
            </label>
            <select
              id="impact-date-range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
              className="w-full rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-3 py-2 text-xs font-bold text-[#16291F] focus:outline-none focus:border-[#1E7A4C]"
            >
              <option value="all">كل الفترة المسجلة (2026)</option>
              <option value="last3">آخر 3 أشهر (سبتمبر – نوفمبر)</option>
              <option value="last6">آخر 6 أشهر (يونيو – نوفمبر)</option>
            </select>
          </div>

          <div>
            <label htmlFor="impact-track" className="block text-xs font-semibold text-[#4A6356] mb-1">
              فئة / مسار التطوع
            </label>
            <select
              id="impact-track"
              value={selectedTrack}
              onChange={(e) => {
                setSelectedTrack(e.target.value as TrackId);
                setSelectedInitiative('all');
              }}
              className="w-full rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-3 py-2 text-xs font-bold text-[#16291F] focus:outline-none focus:border-[#1E7A4C]"
            >
              {TRACK_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="impact-org" className="block text-xs font-semibold text-[#4A6356] mb-1">
              الجهة أو الجمعية الشريكة
            </label>
            <select
              id="impact-org"
              value={selectedOrg}
              onChange={(e) => {
                setSelectedOrg(e.target.value);
                setSelectedInitiative('all');
              }}
              className="w-full rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-3 py-2 text-xs font-bold text-[#16291F] focus:outline-none focus:border-[#1E7A4C]"
            >
              <option value="all">جميع الجهات الشريكة</option>
              {organizations.map((org) => (
                <option key={org} value={org}>
                  {org}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="impact-initiative" className="block text-xs font-semibold text-[#4A6356] mb-1">
              المبادرة
            </label>
            <select
              id="impact-initiative"
              value={selectedInitiative}
              onChange={(e) => setSelectedInitiative(e.target.value)}
              className="w-full rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-3 py-2 text-xs font-bold text-[#16291F] focus:outline-none focus:border-[#1E7A4C]"
            >
              <option value="all">جميع المبادرات</option>
              {initiatives.map((init) => (
                <option key={init} value={init}>
                  {init}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {filteredRecords.length === 0 ? (
        <div className="miras-card rounded-3xl p-10 text-center space-y-3 bg-white">
          <p className="font-bold text-base text-[#16291F]">
            لا توجد سجلات تطابق الفلاتر المختارة حالياً
          </p>
          <p className="text-xs text-[#4A6356]">
            جرّب اختيار فترة أوسع أو إعادة ضبط الفلاتر لعرض لوحة القياس كاملة.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="miras-btn-primary px-5 py-2.5 rounded-2xl text-xs font-bold"
          >
            عرض جميع البيانات
          </button>
        </div>
      ) : (
        <>
          {/* 8 KPI Cards */}
          <section aria-label="مؤشرات الأثر الرئيسية" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'إجمالي ساعات التطوع',
                value: `${kpis.totalHours.toLocaleString('en-US')}`,
                sub: 'ساعة تطوعية موثقة (نموذجي + جلستك)',
                icon: Clock,
                bg: 'bg-[#EFF8F2]',
                iconColor: 'text-[#1E7A4C]',
              },
              {
                label: 'ساعات التطوع بالمهارات',
                value: `${kpis.skillHours.toLocaleString('en-US')}`,
                sub: `تمثل ${kpis.skillRatio}% من إجمالي الساعات`,
                icon: Sparkles,
                bg: 'bg-[#F1EFFD]',
                iconColor: 'text-[#6B5CE0]',
              },
              {
                label: 'الاحتياجات المجتمعية المكتملة',
                value: `${kpis.completedNeeds.toLocaleString('en-US')}`,
                sub: `من أصل ${INITIAL_CHALLENGES.length + 125} مساراً مفعّلاً`,
                icon: CheckCircle2,
                bg: 'bg-[#FEF7E0]',
                iconColor: 'text-[#C98D07]',
              },
              {
                label: 'عدد المستفيدين',
                value: `${kpis.beneficiaries.toLocaleString('en-US')}`,
                sub: 'مستفيد مباشر من البرامج والمبادرات',
                icon: HeartHandshake,
                bg: 'bg-[#FFF2EA]',
                iconColor: 'text-[#D8652B]',
              },
              {
                label: 'المتطوعون النشطون',
                value: `${kpis.activeVolunteers.toLocaleString('en-US')}`,
                sub: isAvailabilityActive ? 'يشمل تفعيل جاهزيتك الآن' : 'متطوع مشارك في الفترة المحددة',
                icon: Users,
                bg: 'bg-[#EFF8F2]',
                iconColor: 'text-[#1E7A4C]',
              },
              {
                label: 'الجهات المشاركة',
                value: `${kpis.organizationsCount}`,
                sub: 'جمعيات ومراكز تنموية فاعلة',
                icon: Building2,
                bg: 'bg-[#EBF7FA]',
                iconColor: 'text-[#0E7490]',
              },
              {
                label: 'المهارات الموظَّفة',
                value: `${kpis.skillsCount}`,
                sub: 'كفاءة مهنية وتقنية وقيادية مفعّلة',
                icon: Award,
                bg: 'bg-[#FEF7E0]',
                iconColor: 'text-[#B45309]',
              },
              {
                label: 'القيمة الاقتصادية المقدَّرة',
                value: `${kpis.economicValue.toLocaleString('en-US')} ر.س`,
                sub: 'تقدير معياري لعائد الساعات والمهارات',
                icon: Wallet,
                bg: 'bg-[#F1EFFD]',
                iconColor: 'text-[#6B5CE0]',
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                  className="miras-card rounded-3xl p-4 sm:p-5 bg-white flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4A6356]">{card.label}</span>
                    <span className={`w-9 h-9 rounded-2xl ${card.bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-4 h-4 ${card.iconColor}`} />
                    </span>
                  </div>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] tabular-nums">
                      {card.value}
                    </p>
                    <p className="text-[11px] text-[#5B7567] mt-1 leading-snug">{card.sub}</p>
                  </div>
                </motion.div>
              );
            })}
          </section>

          {/* Row 1 Charts: Volunteering Impact Over Time & Economic Value Over Time */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 1: Volunteering Impact Over Time (Total vs Skill-based Hours) */}
            <section className="lg:col-span-7 miras-card rounded-3xl p-5 sm:p-6 bg-white space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-base text-[#16291F]">
                    تطوّر ساعات التطوع والأثر عبر الزمن
                  </h2>
                  <p className="text-xs text-[#4A6356] mt-0.5">
                    مقارنة إجمالي الساعات بساعات التطوع المبني على المهارات — مرّر على أي شهر للتفاصيل
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#1E7A4C]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1E7A4C]" />
                    إجمالي الساعات
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#6B5CE0]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#7C6EE6]" />
                    ساعات بالمهارات
                  </span>
                </div>
              </div>

              {/* Interactive Tooltip Bar Summary */}
              {hoveredMonth && (
                <div className="rounded-2xl bg-[#FAF7EE] border border-[#DCEBE1] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-[#16291F]">شهر {hoveredMonth.monthLabel} 2026:</span>
                  <div className="flex flex-wrap items-center gap-4 tabular-nums">
                    <span className="font-bold text-[#1E7A4C]">
                      {hoveredMonth.totalHours.toLocaleString('en-US')} ساعة إجمالية
                    </span>
                    <span className="font-bold text-[#6B5CE0]">
                      {hoveredMonth.skillBasedHours.toLocaleString('en-US')} ساعة مهارية
                    </span>
                    <span className="text-[#4A6356]">
                      {hoveredMonth.beneficiaries.toLocaleString('en-US')} مستفيد
                    </span>
                  </div>
                </div>
              )}

              {/* Grouped Interactive Column Visualization */}
              <div className="pt-2">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 items-end h-52 pt-4 pb-2 border-b border-[#E5EFE8]">
                  {monthlySeries.map((m) => {
                    const totalH = Math.max(12, Math.round((m.totalHours / maxMonthlyHours) * 100));
                    const skillH = Math.max(10, Math.round((m.skillBasedHours / maxMonthlyHours) * 100));
                    const isHovered = hoveredMonth?.monthKey === m.monthKey;

                    return (
                      <button
                        key={m.monthKey}
                        type="button"
                        onMouseEnter={() => setHoveredMonthKey(m.monthKey)}
                        onFocus={() => setHoveredMonthKey(m.monthKey)}
                        onClick={() => setHoveredMonthKey(m.monthKey)}
                        className={`group flex flex-col items-center justify-end h-full rounded-2xl px-1.5 py-2 transition-colors focus:outline-none ${
                          isHovered ? 'bg-[#EFF8F2]/80' : 'hover:bg-[#FAF7EE]'
                        }`}
                      >
                        <span className="text-[11px] font-bold text-[#16291F] tabular-nums mb-1.5">
                          {m.totalHours.toLocaleString('en-US')}
                        </span>
                        <div className="w-full flex items-end justify-center gap-1.5 h-36">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${totalH}%` }}
                            transition={{ duration: 0.4 }}
                            className="w-4 sm:w-5 rounded-t-xl bg-[#1E7A4C] group-hover:bg-[#16603B] transition-colors"
                            title={`إجمالي الساعات: ${m.totalHours}`}
                          />
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${skillH}%` }}
                            transition={{ duration: 0.45 }}
                            className="w-4 sm:w-5 rounded-t-xl bg-[#7C6EE6] group-hover:bg-[#6252D6] transition-colors"
                            title={`ساعات المهارات: ${m.skillBasedHours}`}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#4A6356] mt-2">{m.monthLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Chart 2: Economic Value Generated Over Time */}
            <section className="lg:col-span-5 miras-card rounded-3xl p-5 sm:p-6 bg-white space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base text-[#16291F]">
                    القيمة الاقتصادية المتولدة عبر الزمن
                  </h2>
                  <p className="text-xs text-[#4A6356] mt-0.5">
                    العائد التقديري بالريال السعودي من الساعات المهارية والميدانية
                  </p>
                </div>
                <TrendingUp className="w-5 h-5 text-[#D99307] shrink-0" />
              </div>

              {hoveredValueMonth && (
                <div className="rounded-2xl bg-[#FEF7E0] border border-[#F2D57E] px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#8E5B00]">شهر {hoveredValueMonth.monthLabel}</span>
                  <span className="font-bold text-[#16291F] tabular-nums">
                    {hoveredValueMonth.economicValueSAR.toLocaleString('en-US')} ر.س
                  </span>
                </div>
              )}

              {/* Interactive Sparkline + Bars */}
              <div className="space-y-2.5 pt-1">
                {monthlySeries.map((m) => {
                  const pct = Math.max(8, Math.round((m.economicValueSAR / maxMonthlyValue) * 100));
                  const active = hoveredValueMonth?.monthKey === m.monthKey;
                  return (
                    <button
                      key={m.monthKey}
                      type="button"
                      onMouseEnter={() => setHoveredValueMonthKey(m.monthKey)}
                      onClick={() => setHoveredValueMonthKey(m.monthKey)}
                      className={`w-full text-right rounded-xl p-2 transition-colors ${
                        active ? 'bg-[#FFFDF2]' : 'hover:bg-[#FAF7EE]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-[#16291F]">{m.monthLabel}</span>
                        <span className="font-bold text-[#8E5B00] tabular-nums">
                          {m.economicValueSAR.toLocaleString('en-US')} ر.س
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-[#F4F0E2] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.45 }}
                          className="h-full rounded-full bg-gradient-to-l from-[#F4B41A] to-[#F28C52]"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Row 2 Charts: Most Requested Skills + Category Distribution + Matching & Participation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 3: Most Requested Skills */}
            <section className="lg:col-span-5 miras-card rounded-3xl p-5 sm:p-6 bg-white space-y-4">
              <div>
                <h2 className="font-bold text-base text-[#16291F]">أكثر المهارات طلباً وتوظيفاً</h2>
                <p className="text-xs text-[#4A6356] mt-0.5">
                  ترتيب المهارات حسب الساعات المهارية وعدد الاحتياجات المغطاة
                </p>
              </div>

              <div className="space-y-3.5">
                {topSkills.map((skill, idx) => {
                  const pct = Math.max(12, Math.round((skill.hours / maxSkillHours) * 100));
                  return (
                    <div key={skill.name} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#16291F] truncate">
                          {idx + 1}. {skill.name}
                        </span>
                        <span className="font-bold text-[#1E7A4C] tabular-nums shrink-0">
                          {skill.hours.toLocaleString('en-US')} ساعة · {skill.requests} احتياج
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#EBF3EE] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.45 }}
                          className="h-full rounded-full bg-gradient-to-l from-[#1E7A4C] to-[#47B875]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Chart 4: Distribution of Volunteering Categories */}
            <section className="lg:col-span-4 miras-card rounded-3xl p-5 sm:p-6 bg-white space-y-4">
              <div>
                <h2 className="font-bold text-base text-[#16291F]">توزيع فئات ومسارات التطوع</h2>
                <p className="text-xs text-[#4A6356] mt-0.5">
                  نسبة الساعات التطوعية لكل مسار — اضغط على أي فئة لاستعراضها
                </p>
              </div>

              {/* Segmented Interactive Stacked Bar + Breakdown */}
              <div className="h-5 rounded-full overflow-hidden flex bg-[#EEF3F0] border border-[#DCEBE1]">
                {categoryDistribution.map((cat) => {
                  const palette = TRACK_COLORS[cat.track] || TRACK_COLORS.environment;
                  return (
                    <button
                      key={cat.track}
                      type="button"
                      onClick={() =>
                        setActiveCategoryKey((prev) => (prev === cat.track ? null : cat.track))
                      }
                      style={{
                        width: `${Math.max(6, cat.percent)}%`,
                        backgroundColor: palette.bar,
                      }}
                      className="h-full transition-opacity hover:opacity-85 focus:outline-none"
                      title={`${cat.label}: ${cat.percent}%`}
                      aria-label={`${cat.label} ${cat.percent}%`}
                    />
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-1">
                {categoryDistribution.map((cat) => {
                  const palette = TRACK_COLORS[cat.track] || TRACK_COLORS.environment;
                  const highlighted = activeCategoryKey === cat.track;
                  return (
                    <button
                      key={cat.track}
                      type="button"
                      onClick={() =>
                        setActiveCategoryKey((prev) => (prev === cat.track ? null : cat.track))
                      }
                      className={`w-full rounded-2xl p-3 border text-right transition-all flex items-center justify-between gap-3 ${
                        highlighted
                          ? 'border-[#1E7A4C] bg-[#FAF7EE]'
                          : 'border-[#E6EFE8] bg-[#FFFDF7] hover:bg-[#FAF7EE]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{ backgroundColor: palette.bar }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#16291F] truncate">{cat.label}</p>
                          <p className="text-[11px] text-[#4A6356] tabular-nums">
                            {cat.hours.toLocaleString('en-US')} ساعة · {cat.needs} احتياجات مكتملة
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-sm font-bold tabular-nums shrink-0"
                        style={{ color: palette.text }}
                      >
                        {cat.percent}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Chart 5: Participation Trends & Volunteer-to-Opportunity Matching Stats */}
            <section className="lg:col-span-3 miras-card rounded-3xl p-5 sm:p-6 bg-white flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-bold text-base text-[#16291F]">
                  كفاءة المطابقة والإقبال
                </h2>
                <p className="text-xs text-[#4A6356] mt-0.5">
                  معدل تغطية الفرص بالمتطوعين المتاحين
                </p>
              </div>

              {/* Matching Rate Gauge */}
              <div className="rounded-2xl bg-[#EFF8F2] border border-[#CBE7D6] p-4 text-center space-y-2">
                <p className="text-xs font-bold text-[#1E7A4C]">نسبة مطابقة المتطوعين للفرص</p>
                <p className="font-display text-4xl font-bold text-[#16291F] tabular-nums">
                  {kpis.matchRate}%
                </p>
                <div className="w-full h-3 rounded-full bg-white border border-[#CBE7D6] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${kpis.matchRate}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-[#1E7A4C]"
                  />
                </div>
                <p className="text-[11px] text-[#3B5949] tabular-nums">
                  تمت مواءمة {kpis.matchedTotal.toLocaleString('en-US')} متطوعاً من أصل{' '}
                  {kpis.openSlotsTotal.toLocaleString('en-US')} مقعداً مطلوباً
                </p>
              </div>

              {/* Participation Trend Mini Bars */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#16291F]">توجّه مشاركة المتطوعين شهرياً</p>
                <div className="space-y-1.5">
                  {monthlySeries.slice(-4).map((m) => (
                    <div key={m.monthKey} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-[#4A6356] font-semibold w-14 shrink-0">
                        {m.monthLabel}
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-[#EEF3F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#F28C52]"
                          style={{
                            width: `${Math.min(100, Math.round((m.activeVolunteers / Math.max(1, kpis.activeVolunteers * 1.8)) * 100))}%`,
                          }}
                        />
                      </div>
                      <span className="font-bold text-[#16291F] tabular-nums w-12 text-left">
                        {m.activeVolunteers}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Row 3: Impact by Organization & Initiative */}
          <section className="miras-card rounded-3xl p-5 sm:p-6 bg-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-base text-[#16291F]">
                  الأثر حسب الجهة الشريكة والمبادرة
                </h2>
                <p className="text-xs text-[#4A6356] mt-0.5">
                  تفصيل مساهمات الجمعيات والجهات ضمن الفترة والفلاتر المحددة
                </p>
              </div>
              <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
                {orgBreakdown.length} جهات نشطة
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#E5EFE8] text-[#4A6356] text-xs">
                    <th className="py-3 px-3 font-bold">الجهة الشريكة</th>
                    <th className="py-3 px-3 font-bold">المبادرات</th>
                    <th className="py-3 px-3 font-bold">إجمالي الساعات</th>
                    <th className="py-3 px-3 font-bold">الساعات المهارية</th>
                    <th className="py-3 px-3 font-bold">المستفيدون</th>
                    <th className="py-3 px-3 font-bold">القيمة المقدَّرة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F0]">
                  {orgBreakdown.map((org) => (
                    <tr key={org.organization} className="hover:bg-[#FAF7EE] transition-colors">
                      <td className="py-3.5 px-3 font-bold text-[#16291F] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-[#1E7A4C] shrink-0" />
                          {org.organization}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-[#355243]">
                        {Array.from(org.initiatives).join(' · ')}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-[#1E7A4C] tabular-nums whitespace-nowrap">
                        {org.totalHours.toLocaleString('en-US')} ساعة
                      </td>
                      <td className="py-3.5 px-3 font-bold text-[#6B5CE0] tabular-nums whitespace-nowrap">
                        {org.skillHours.toLocaleString('en-US')} ساعة
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-[#16291F] tabular-nums whitespace-nowrap">
                        {org.beneficiaries.toLocaleString('en-US')}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-[#8E5B00] tabular-nums whitespace-nowrap">
                        {org.economicValueSAR.toLocaleString('en-US')} ر.س
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
