import {
  AnonymizedAvailableVolunteer,
  MatchResult,
  Opportunity,
  OrganizationNeed,
  TrackId,
  VolunteerAvailability,
  WorkMode,
} from '../types/miras';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function isAvailabilityValid(
  av: VolunteerAvailability,
  todayISO: string = getTodayISO()
): boolean {
  if (!av.isActive) return false;
  if (!av.startDate || !av.endDate) return false;
  if (av.startDate > av.endDate) return false;
  if (av.endDate < todayISO) return false;
  return true;
}

export function isModeCompatible(volMode: WorkMode, targetMode: WorkMode): boolean {
  return volMode === 'hybrid' || targetMode === 'hybrid' || volMode === targetMode;
}

export function getModeLabel(mode: WorkMode): string {
  switch (mode) {
    case 'onsite':
      return 'حضوري';
    case 'remote':
      return 'عن بُعد';
    case 'hybrid':
      return 'هجين';
  }
}

export function scoreNeedMatch(
  av: VolunteerAvailability,
  need: OrganizationNeed,
  todayISO: string = getTodayISO()
): MatchResult {
  let score = 0;
  const reasons: string[] = [];

  const matchedSkills = need.requiredSkills.filter((skill) =>
    av.skills.some((s) => s.includes(skill) || skill.includes(s))
  );
  if (matchedSkills.length > 0) {
    const ratio = matchedSkills.length / Math.max(1, need.requiredSkills.length);
    score += Math.round(ratio * 42);
    reasons.push(`تطابق مهارات (${matchedSkills.join('، ')})`);
  }

  if (av.preferredTracks.includes(need.track)) {
    score += 22;
    reasons.push(`ضمن مسارك المفضل: ${need.trackLabel}`);
  }

  if (isModeCompatible(av.mode, need.mode)) {
    score += 14;
    reasons.push(`نمط مناسب (${getModeLabel(need.mode)})`);
  }

  const avStart = av.startDate || todayISO;
  const avEnd = av.endDate || addDaysISO(todayISO, 30);
  if (avStart <= need.endDate && avEnd >= need.startDate) {
    score += 14;
    reasons.push('الفترة الزمنية متوافقة');
  }

  const prefOverlap = need.preferenceTags.filter((p) => av.preferences.includes(p));
  if (prefOverlap.length > 0) {
    score += 8;
  }

  if (
    need.mode !== 'remote' &&
    av.city.trim() &&
    (need.location.includes(av.city.trim()) || need.location.includes('جميع'))
  ) {
    score += 6;
    reasons.push(`متاح في ${av.city.trim()}`);
  }

  return {
    need,
    score: Math.min(100, score),
    matchedSkills,
    reasons,
  };
}

export function matchVolunteerWithNeeds(
  av: VolunteerAvailability,
  needs: OrganizationNeed[],
  todayISO: string = getTodayISO()
): MatchResult[] {
  if (!isAvailabilityValid(av, todayISO)) return [];
  return needs
    .map((need) => scoreNeedMatch(av, need, todayISO))
    .filter((m) => m.score >= 38)
    .sort((a, b) => b.score - a.score);
}

export function scoreOpportunityCompatibility(
  av: VolunteerAvailability,
  opp: Opportunity,
  userXp: number
): { score: number; reason: string } {
  let score = userXp >= opp.requiredXp ? 30 : 12;
  const parts: string[] = [];

  if (
    av.skills.some(
      (s) => s.includes(opp.requiredSkill) || opp.requiredSkill.includes(s)
    )
  ) {
    score += 38;
    parts.push(`مهارة ${opp.requiredSkill}`);
  }

  if (opp.track && av.preferredTracks.includes(opp.track)) {
    score += 18;
    parts.push('المسار المفضل');
  }

  if (opp.mode && isModeCompatible(av.mode, opp.mode)) {
    score += 14;
    parts.push(`نمط ${getModeLabel(opp.mode)}`);
  } else if (
    av.city.trim() &&
    (opp.location.includes(av.city.trim()) || opp.location.includes('جميع') || opp.location.includes('عن بُعد'))
  ) {
    score += 10;
    parts.push('توافق الموقع');
  }

  return {
    score: Math.min(99, score),
    reason: parts.length > 0 ? `تطابق في: ${parts.join(' · ')}` : 'مرتبطة بتقدّمك في المنصة',
  };
}

export interface VolunteerDiscoveryFilters {
  skillQuery: string;
  mode: WorkMode | 'all';
  track: TrackId;
  dateFilter: string;
}

export function filterAvailableVolunteers(
  volunteers: AnonymizedAvailableVolunteer[],
  filters: VolunteerDiscoveryFilters
): AnonymizedAvailableVolunteer[] {
  const q = filters.skillQuery.trim().toLowerCase();
  return volunteers.filter((v) => {
    if (filters.mode !== 'all' && !isModeCompatible(v.mode, filters.mode)) {
      return false;
    }
    if (filters.track !== 'all' && !v.preferredTracks.includes(filters.track)) {
      return false;
    }
    if (filters.dateFilter) {
      if (v.startDate > filters.dateFilter || v.endDate < filters.dateFilter) {
        return false;
      }
    }
    if (q) {
      const hay = `${v.skills.join(' ')} ${v.city} ${v.levelTitle}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
