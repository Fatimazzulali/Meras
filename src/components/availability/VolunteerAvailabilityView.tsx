import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  BellRing,
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useMiras } from '../../context/MirasContext';
import {
  AVAILABLE_SKILL_TAGS,
  SAUDI_CITIES,
  TRACK_OPTIONS,
  VOLUNTEERING_PREFERENCE_OPTIONS,
  WEEKDAY_OPTIONS,
} from '../../data/mirasData';
import {
  TrackId,
  VolunteeringPreference,
  WorkMode,
} from '../../types/miras';
import {
  addDaysISO,
  filterAvailableVolunteers,
  getModeLabel,
  getTodayISO,
} from '../../utils/matching';
import { MirasMascot } from '../mascot/MirasMascot';

export const VolunteerAvailabilityView: React.FC = () => {
  const {
    availability,
    isAvailabilityActive,
    availabilityExpiredNotice,
    dismissAvailabilityExpiredNotice,
    saveAvailability,
    deactivateAvailability,
    matchedNeeds,
    matchedOpportunities,
    joinedNeedIds,
    joinOrganizationNeed,
    availableVolunteerPool,
    setActiveTab,
    setAiRoleMode,
    setAiDrawerOpen,
    mascotMood,
    pokeMascot,
  } = useMiras();

  const [subView, setSubView] = useState<'volunteer' | 'discovery'>('volunteer');

  // Form state initialized from saved availability
  const [readinessLabel, setReadinessLabel] = useState<'أنا جاهز' | 'أنا جاهزة'>(
    availability.readinessLabel
  );
  const [startDate, setStartDate] = useState(availability.startDate || getTodayISO());
  const [endDate, setEndDate] = useState(
    availability.endDate || addDaysISO(getTodayISO(), 14)
  );
  const [preferences, setPreferences] = useState<VolunteeringPreference[]>(
    availability.preferences
  );
  const [preferredTracks, setPreferredTracks] = useState<Exclude<TrackId, 'all'>[]>(
    availability.preferredTracks
  );
  const [mode, setMode] = useState<WorkMode>(availability.mode);
  const [skills, setSkills] = useState<string[]>(availability.skills);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(availability.hoursPerWeek || 6);
  const [availableDays, setAvailableDays] = useState<string[]>(availability.availableDays);
  const [city, setCity] = useState<string>(availability.city || 'الرياض');

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Organization Discovery filters (anonymized pool)
  const [skillQuery, setSkillQuery] = useState('');
  const [filterMode, setFilterMode] = useState<WorkMode | 'all'>('all');
  const [filterTrack, setFilterTrack] = useState<TrackId>('all');
  const [filterDate, setFilterDate] = useState('');

  const filteredPool = useMemo(
    () =>
      filterAvailableVolunteers(availableVolunteerPool, {
        skillQuery,
        mode: filterMode,
        track: filterTrack,
        dateFilter: filterDate,
      }),
    [availableVolunteerPool, filterDate, filterMode, filterTrack, skillQuery]
  );

  const togglePreference = (id: VolunteeringPreference) => {
    setPreferences((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleTrack = (track: Exclude<TrackId, 'all'>) => {
    setPreferredTracks((prev) =>
      prev.includes(track) ? prev.filter((t) => t !== track) : [...prev, track]
    );
  };

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const toggleDay = (day: string) => {
    setAvailableDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const applyQuickDuration = (days: number) => {
    const base = getTodayISO();
    setStartDate(base);
    setEndDate(addDaysISO(base, days));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const res = saveAvailability({
      readinessLabel,
      startDate,
      endDate,
      preferences,
      preferredTracks,
      mode,
      skills,
      hoursPerWeek: Math.max(1, Math.min(40, Number(hoursPerWeek) || 4)),
      availableDays,
      city,
    });

    if (!res.ok) {
      setFormError(res.error || 'تعذر حفظ الجاهزية، تحقق من الحقول.');
      return;
    }

    setFormSuccess(
      `تم تفعيل حالتك (${readinessLabel === 'أنا جاهزة' ? 'متاحة للتطوع' : 'متاح للتطوع'}) ومواءمتك مع الفرص والجمعيات المناسبة!`
    );
  };

  const activeStatusPhrase =
    availability.readinessLabel === 'أنا جاهزة' ? 'متاحة للتطوع' : 'متاح للتطوع';

  return (
    <div className="space-y-6">
      {/* Expired Notice Banner */}
      {availabilityExpiredNotice && (
        <div className="rounded-2xl bg-[#FEF7E0] border-2 border-[#F2D57E] px-4 py-3 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#8E5B00] font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              انتهت فترة جاهزيتك السابقة تلقائياً حسب تاريخ الانتهاء المحدد. يمكنك تجديدها في أي وقت!
            </span>
          </div>
          <button
            type="button"
            onClick={dismissAvailabilityExpiredNotice}
            className="text-xs font-bold text-[#8E5B00] underline shrink-0"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* Hero + Active Readiness Status Card */}
      <section className="miras-card rounded-3xl p-6 sm:p-7 bg-gradient-to-l from-[#EFF8F2] via-[#FFFDF7] to-[#FEF7E0]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 flex-1 text-right">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1E7A4C]">
              <UserCheck className="w-4 h-4" />
              <span>ميزة التفرغ الذكي والجاهزية الفورية</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16291F] text-balance">
              {availability.readinessLabel} للتطوع وصناعة أثر! 🌱
            </h1>

            <p className="text-sm text-[#385445] leading-relaxed max-w-xl">
              حدّد الفترة التي تكون فيها متفرغاً، ومهاراتك وتفضيلاتك، لتظهر بملف مجهول الهوية أمام الجمعيات والجهات الشريكة وتصلك الفرص المتوافقة تلقائياً.
            </p>

            {/* Prominent Active Status Display */}
            {isAvailabilityActive ? (
              <div className="rounded-2xl bg-white border-2 border-[#8AD1A8] p-4 space-y-2.5 shadow-[0_6px_18px_-8px_rgba(30,122,76,0.2)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1E7A4C]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-pulse" />
                    <span>🟢 {activeStatusPhrase}</span>
                  </span>
                  <span className="text-xs font-semibold text-[#4A6356] tabular-nums">
                    من {availability.startDate} إلى {availability.endDate}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#355243]">
                  <span className="px-2.5 py-1 rounded-xl bg-[#EFF8F2] font-semibold">
                    النمط: {getModeLabel(availability.mode)}
                  </span>
                  <span className="px-2.5 py-1 rounded-xl bg-[#FAF7EE] font-semibold tabular-nums">
                    {availability.hoursPerWeek} ساعات / أسبوع
                  </span>
                  {availability.city && (
                    <span className="px-2.5 py-1 rounded-xl bg-[#FAF7EE] font-semibold">
                      {availability.city}
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-xl bg-[#FEF7E0] text-[#8E5B00] font-bold tabular-nums">
                    {matchedNeeds.length} احتياج مطابق الآن
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={deactivateAvailability}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF3EB] text-[#C85319] hover:bg-[#FFE5D4] text-xs font-bold transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>إلغاء حالة الجاهزية</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('opportunities')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFF8F2] text-[#1E7A4C] hover:bg-[#E1F3E7] text-xs font-bold transition-colors"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>عرض الفرص المطابقة ({matchedNeeds.length})</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white/85 border border-[#DCEBE1] px-4 py-3 text-xs text-[#4A6356]">
                حالتك الحالية غير مفعّلة — املأ بطاقة الجاهزية بالأسفل لتفعيل حالة{' '}
                <strong className="text-[#1E7A4C]">متاح للتطوع</strong> والحصول على ترشيحات ذكية (+20 XP لأول تفعيل).
              </div>
            )}
          </div>

          <div className="shrink-0 flex flex-col items-center gap-2">
            <MirasMascot
              mood={isAvailabilityActive ? 'excited' : mascotMood}
              size="lg"
              onClick={pokeMascot}
            />
          </div>
        </div>
      </section>

      {/* Sub-view Switcher: Volunteer Setup vs Organization Discovery */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl bg-white border-2 border-[#DCEBE1] p-1">
          <button
            type="button"
            onClick={() => setSubView('volunteer')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              subView === 'volunteer'
                ? 'bg-[#1E7A4C] text-white shadow-sm'
                : 'text-[#4A6356] hover:text-[#16291F]'
            }`}
          >
            إعداد جاهزيتي ومطابقاتي (للمتطوع)
          </button>
          <button
            type="button"
            onClick={() => setSubView('discovery')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              subView === 'discovery'
                ? 'bg-[#1E7A4C] text-white shadow-sm'
                : 'text-[#4A6356] hover:text-[#16291F]'
            }`}
          >
            اكتشاف المتطوعين المتاحين ({availableVolunteerPool.length}) للجمعيات
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setAiRoleMode(subView === 'discovery' ? 'organization' : 'volunteer');
            setAiDrawerOpen(true);
          }}
          className="miras-btn-secondary px-4 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Bot className="w-4 h-4 text-[#1E7A4C]" />
          <span>
            {subView === 'discovery'
              ? 'اسأل مساعد مِراس عن ترشيح متطوعين'
              : 'اسأل مساعد مِراس عن فرص تناسب وقتك'}
          </span>
        </button>
      </div>

      {subView === 'volunteer' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Setup / Edit Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 miras-card rounded-3xl p-5 sm:p-6 bg-white space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-base text-[#16291F]">تفاصيل التفرغ والتفضيلات</h2>
              <div className="inline-flex rounded-xl bg-[#FAF7EE] border border-[#DCEBE1] p-1">
                {(['أنا جاهز', 'أنا جاهزة'] as const).map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setReadinessLabel(label)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      readinessLabel === label
                        ? 'bg-[#1E7A4C] text-white'
                        : 'text-[#4A6356] hover:text-[#16291F]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Range + Quick Presets */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#314A3D] inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#1E7A4C]" />
                  فترة الجاهزية للتطوع
                </span>
                <div className="flex items-center gap-1.5">
                  {[
                    { days: 7, label: 'أسبوع' },
                    { days: 14, label: 'أسبوعان' },
                    { days: 30, label: 'شهر' },
                  ].map((preset) => (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() => applyQuickDuration(preset.days)}
                      className="px-2.5 py-1 rounded-lg bg-[#EFF8F2] hover:bg-[#DFEFE5] text-[#1E7A4C] text-[11px] font-bold transition-colors"
                    >
                      +{preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="av-start" className="block text-[11px] font-semibold text-[#4A6356] mb-1">
                    تاريخ البداية
                  </label>
                  <input
                    id="av-start"
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#DCEBE1] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#1E7A4C]"
                  />
                </div>
                <div>
                  <label htmlFor="av-end" className="block text-[11px] font-semibold text-[#4A6356] mb-1">
                    تاريخ النهاية (تنتهي الجاهزية تلقائياً بعده)
                  </label>
                  <input
                    id="av-end"
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#DCEBE1] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#1E7A4C]"
                  />
                </div>
              </div>
            </div>

            {/* Work Mode */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#314A3D]">نمط المشاركة المفضل</span>
              <div className="grid grid-cols-3 gap-2.5">
                {(['onsite', 'remote', 'hybrid'] as WorkMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`py-2.5 px-3 rounded-xl border-2 text-xs font-bold transition-all ${
                      mode === m
                        ? 'bg-[#EFF8F2] border-[#1E7A4C] text-[#1E7A4C]'
                        : 'bg-[#FAF7EE] border-[#E2ECE5] text-[#4A6356] hover:border-[#B6D7C2]'
                    }`}
                  >
                    {getModeLabel(m)}
                  </button>
                ))}
              </div>
            </div>

            {/* Volunteering Preferences */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#314A3D]">تفضيلات التطوع</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {VOLUNTEERING_PREFERENCE_OPTIONS.map((opt) => {
                  const checked = preferences.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => togglePreference(opt.id)}
                      className={`p-3 rounded-2xl border-2 text-right transition-all ${
                        checked
                          ? 'bg-[#EFF8F2] border-[#1E7A4C]'
                          : 'bg-[#FAF7EE] border-[#E5EFE8] hover:border-[#B8D7C3]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#16291F]">{opt.label}</span>
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            checked ? 'text-[#1E7A4C]' : 'text-[#C2D4C9]'
                          }`}
                        />
                      </div>
                      <p className="text-[11px] text-[#4A6356] mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preferred Tracks */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#314A3D]">المسارات المفضلة</span>
              <div className="flex flex-wrap gap-2">
                {TRACK_OPTIONS.filter((t) => t.id !== 'all').map((t) => {
                  const trackId = t.id as Exclude<TrackId, 'all'>;
                  const active = preferredTracks.includes(trackId);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTrack(trackId)}
                      className={`px-3.5 py-2 rounded-xl border-2 text-xs font-bold transition-all ${
                        active
                          ? 'bg-[#FEF7E0] border-[#F4B41A] text-[#8E5B00]'
                          : 'bg-white border-[#E1ECE5] text-[#4A6356] hover:border-[#C2D8CA]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skills to Contribute */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#314A3D]">
                المهارات التي ترغب في المساهمة بها
              </span>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SKILL_TAGS.map((skill) => {
                  const active = skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#1E7A4C] border-[#1E7A4C] text-white'
                          : 'bg-[#FAF7EE] border-[#DCEBE1] text-[#355243] hover:bg-[#EFF8F2]'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Hours, City, Days */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="av-hours" className="block text-xs font-bold text-[#314A3D] mb-1">
                  الساعات المتاحة أسبوعياً (اختياري)
                </label>
                <input
                  id="av-hours"
                  type="number"
                  min={1}
                  max={40}
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                  className="w-full rounded-xl border-2 border-[#DCEBE1] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#1E7A4C]"
                />
              </div>

              <div>
                <label htmlFor="av-city" className="block text-xs font-bold text-[#314A3D] mb-1">
                  المدينة / المنطقة (اختياري)
                </label>
                <select
                  id="av-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#DCEBE1] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#1E7A4C]"
                >
                  {SAUDI_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#314A3D]">الأيام المناسبة (اختياري)</span>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_OPTIONS.map((day) => {
                  const active = availableDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#F1EFFD] border-[#7C6EE6] text-[#5748C8]'
                          : 'bg-white border-[#E1ECE5] text-[#4A6356]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {formError && (
              <div className="rounded-xl bg-[#FFF1EE] border border-[#F5B8AA] px-3.5 py-2.5 text-xs font-semibold text-[#B43B21]">
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="rounded-xl bg-[#EFF8F2] border border-[#9FD3B2] px-3.5 py-2.5 text-xs font-bold text-[#1E7A4C]">
                {formSuccess}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 miras-btn-primary py-3 px-5 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isAvailabilityActive
                    ? 'تحديث جاهزيتي ومطابقة الفرص'
                    : `تفعيل حالة ${readinessLabel}`}
                </span>
              </button>

              {isAvailabilityActive && (
                <button
                  type="button"
                  onClick={deactivateAvailability}
                  className="miras-btn-secondary py-3 px-4 rounded-2xl text-xs font-bold"
                >
                  إيقاف مؤقت
                </button>
              )}
            </div>
          </form>

          {/* Right Column: Live Matching Notifications & Opportunities */}
          <aside className="lg:col-span-5 space-y-5">
            {/* In-App Notifications for Matched Organization Needs */}
            <div className="miras-card rounded-3xl p-5 bg-white space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BellRing className="w-5 h-5 text-[#1E7A4C]" />
                  <h2 className="font-bold text-base text-[#16291F]">تنبيهات المواءمة الذكية</h2>
                </div>
                {isAvailabilityActive && (
                  <span className="text-xs font-bold text-[#1E7A4C] tabular-nums">
                    {matchedNeeds.length} فرص متطابقة
                  </span>
                )}
              </div>

              {!isAvailabilityActive ? (
                <div className="rounded-2xl bg-[#FAF7EE] border border-[#E2ECE5] p-4 text-xs text-[#4A6356] leading-relaxed">
                  فعّل حالة <strong className="text-[#16291F]">{readinessLabel}</strong> من النموذج لعرض الاحتياجات التطوعية والفرص المرشحة حسب مهاراتك وتواريخك.
                </div>
              ) : matchedNeeds.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF7EE] border border-[#E2ECE5] p-4 text-xs text-[#4A6356]">
                  لم نعثر على تطابق عالٍ بالقيود الحالية — جرّب إضافة مهارات أو اختيار نمط "هجين".
                </div>
              ) : (
                <div className="space-y-3">
                  {matchedNeeds.slice(0, 4).map(({ need, score, reasons }) => {
                    const joined = joinedNeedIds.includes(need.id);
                    return (
                      <motion.div
                        key={need.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl bg-[#FAF7EE] border border-[#DCEBE1] p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-bold text-[#1E7A4C]">{need.organization}</p>
                            <h3 className="text-sm font-bold text-[#16291F] mt-0.5">{need.title}</h3>
                          </div>
                          <span className="px-2.5 py-1 rounded-xl bg-[#FEF7E0] border border-[#F2D57E] text-[#8E5B00] text-xs font-bold tabular-nums shrink-0">
                            {score}% توافق
                          </span>
                        </div>

                        <p className="text-xs text-[#4A6356]">{reasons.join(' · ')}</p>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#557061]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {need.location}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5" />
                            {need.estimatedHoursPerVolunteer} ساعات
                          </span>
                        </div>

                        {joined ? (
                          <div className="w-full py-2 px-3 rounded-xl bg-[#EFF8F2] text-[#1E7A4C] text-xs font-bold flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>تم تسجيل اهتمامك وإرساله للجمعية</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => joinOrganizationNeed(need.id, need.title, need.xpReward)}
                            className="w-full miras-btn-primary py-2 px-3 rounded-xl text-xs font-bold"
                          >
                            أكّد انضمامك (+{need.xpReward} XP)
                          </button>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Matched Career / Partner Opportunities Preview */}
            <div className="miras-card rounded-3xl p-5 bg-[#EFF8F2] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#16291F]">أعلى الفرص المهنية توافقاً</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('opportunities')}
                  className="text-xs font-bold text-[#1E7A4C] hover:underline"
                >
                  فتح كل الفرص
                </button>
              </div>
              {matchedOpportunities.slice(0, 2).map(({ opportunity, score, reason }) => (
                <div
                  key={opportunity.id}
                  className="rounded-2xl bg-white border border-[#CBE7D6] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#16291F]">{opportunity.title}</p>
                    <span className="text-xs font-bold text-[#1E7A4C] tabular-nums shrink-0">
                      {score}%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4A6356]">{reason}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      ) : (
        /* Organization Discovery View (Anonymized Available Volunteers Pool — Zero PII) */
        <section className="space-y-5">
          <div className="miras-card rounded-3xl p-5 bg-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base text-[#16291F] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#1E7A4C]" />
                  <span>بوابة الجمعيات: استكشاف المتطوعين المتاحين حالياً</span>
                </h2>
                <p className="text-xs text-[#4A6356] mt-0.5">
                  تظهر ملفات المتطوعين النشطين بمعرّفات مجهولة تحفظ الخصوصية بالكامل دون عرض أي بيانات تواصل شخصية.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E7A4C] bg-[#EFF8F2] px-3 py-1.5 rounded-xl shrink-0">
                <ShieldCheck className="w-4 h-4" />
                <span>خصوصية محمية</span>
              </span>
            </div>

            {/* Discovery Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5D7869] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="ابحث بالمهارة أو المدينة..."
                  className="w-full rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] pr-9 pl-3 py-2 text-xs focus:outline-none focus:border-[#1E7A4C]"
                />
              </div>

              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value as WorkMode | 'all')}
                aria-label="تصفية حسب نمط التطوع"
                className="rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-3 py-2 text-xs font-bold text-[#16291F] focus:outline-none focus:border-[#1E7A4C]"
              >
                <option value="all">كل الأنماط (حضوري / عن بُعد)</option>
                <option value="onsite">حضوري</option>
                <option value="remote">عن بُعد</option>
                <option value="hybrid">هجين</option>
              </select>

              <select
                value={filterTrack}
                onChange={(e) => setFilterTrack(e.target.value as TrackId)}
                aria-label="تصفية حسب المسار"
                className="rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-3 py-2 text-xs font-bold text-[#16291F] focus:outline-none focus:border-[#1E7A4C]"
              >
                {TRACK_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                aria-label="التوفر في تاريخ محدد"
                className="rounded-xl border-2 border-[#DCEBE1] bg-[#FAF7EE] px-3 py-2 text-xs font-bold text-[#16291F] tabular-nums focus:outline-none focus:border-[#1E7A4C]"
              />
            </div>
          </div>

          {filteredPool.length === 0 ? (
            <div className="miras-card rounded-3xl p-8 text-center bg-white text-sm text-[#4A6356]">
              لا يوجد متطوعون متاحون يطابقون معايير البحث الحالية.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPool.map((vol) => (
                <div
                  key={vol.id}
                  className={`miras-card rounded-3xl p-5 space-y-3 ${
                    vol.isCurrentUser ? 'bg-[#EFF8F2] border-2 border-[#8AD1A8]' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
                        <h3 className="font-bold text-base text-[#16291F]">{vol.alias}</h3>
                      </div>
                      <p className="text-xs text-[#4A6356] mt-0.5">
                        الرتبة: <strong className="text-[#1E7A4C]">{vol.levelTitle}</strong> ·{' '}
                        <span className="tabular-nums">{vol.verifiedHours} ساعة موثقة</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-[#FAF7EE] border border-[#DCEBE1] text-xs font-bold text-[#355243]">
                      {getModeLabel(vol.mode)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {vol.skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-xl bg-white border border-[#D8E8DD] text-[11px] font-semibold text-[#16291F]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6356] pt-1 border-t border-[#E6EFE9]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#1E7A4C]" />
                      {vol.city}
                    </span>
                    <span className="tabular-nums">
                      متاح: {vol.startDate} ← {vol.endDate} ({vol.hoursPerWeek} س/أسبوع)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
