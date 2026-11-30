import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import confetti from 'canvas-confetti';
import {
  BADGES,
  INITIAL_CHALLENGES,
  INITIAL_EVIDENCE,
  INITIAL_LEADERBOARD,
  INITIAL_SKILLS,
  MASCOT_DIALOGUES,
  MIRAS_LEVELS,
  OPPORTUNITIES,
  ORGANIZATION_NEEDS,
  SAMPLE_AVAILABLE_VOLUNTEERS,
} from '../data/mirasData';
import {
  AiChatMessage,
  AiRoleMode,
  AnonymizedAvailableVolunteer,
  Badge,
  CelebrationPayload,
  Challenge,
  EvidenceRecord,
  FloatingXpEvent,
  LeaderboardEntry,
  MascotBubbleMessage,
  MascotDialogueCategory,
  MascotMood,
  MatchResult,
  MirasLevel,
  NavTab,
  Opportunity,
  TrackId,
  VolunteerAvailability,
} from '../types/miras';
import {
  addDaysISO,
  getTodayISO,
  isAvailabilityValid,
  matchVolunteerWithNeeds,
  scoreOpportunityCompatibility,
} from '../utils/matching';
import { mirasSounds } from '../utils/soundEffects';

const STORAGE_KEY = 'miras_explorer_state_v1';

interface PersistedState {
  userName: string;
  xp: number;
  streakDays: number;
  checkedInToday: boolean;
  activeDaysOfMonth: number[];
  joinedChallengeIds: string[];
  completedStepIds: string[];
  completedChallengeIds: string[];
  earnedBadgeIds: string[];
  evidenceRecords: EvidenceRecord[];
  unlockedOpportunityIds: string[];
  joinedCommunityIds: string[];
  joinedNeedIds: string[];
  kudosGivenIds: string[];
  privacyAnonymous: boolean;
  soundEnabled: boolean;
  selectedTrack: TrackId;
  availability: VolunteerAvailability;
  availabilityRewardClaimed: boolean;
  aiMessages: AiChatMessage[];
}

const todayDefault = getTodayISO();

const DEFAULT_AVAILABILITY: VolunteerAvailability = {
  isActive: false,
  readinessLabel: 'أنا جاهزة',
  startDate: todayDefault,
  endDate: addDaysISO(todayDefault, 14),
  preferences: ['skills', 'remote'],
  preferredTracks: ['tech', 'education'],
  mode: 'hybrid',
  skills: ['الحلول الرقمية وتنظيم الأثر', 'الإلقاء والتواصل الفعّال'],
  hoursPerWeek: 6,
  availableDays: ['الثلاثاء', 'الخميس', 'السبت'],
  city: 'الرياض',
  updatedAt: '',
};

const DEFAULT_PERSISTED_STATE: PersistedState = {
  userName: 'ليان السبيعي',
  xp: 95,
  streakDays: 2,
  checkedInToday: false,
  activeDaysOfMonth: [24, 25, 28, 29],
  joinedChallengeIds: ['presenter-challenge'],
  completedStepIds: ['p-1'],
  completedChallengeIds: [],
  earnedBadgeIds: [],
  evidenceRecords: INITIAL_EVIDENCE,
  unlockedOpportunityIds: [],
  joinedCommunityIds: [],
  joinedNeedIds: [],
  kudosGivenIds: [],
  privacyAnonymous: false,
  soundEnabled: false,
  selectedTrack: 'all',
  availability: DEFAULT_AVAILABILITY,
  availabilityRewardClaimed: false,
  aiMessages: [],
};

function getLevelForXp(xp: number): MirasLevel {
  let current = MIRAS_LEVELS[0];
  for (const lvl of MIRAS_LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl;
    }
  }
  return current;
}

function getNextLevelForXp(xp: number): MirasLevel | null {
  for (const lvl of MIRAS_LEVELS) {
    if (xp < lvl.minXp) {
      return lvl;
    }
  }
  return null;
}

function fireMirasConfetti() {
  try {
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#1E7A4C', '#F4B41A', '#F28C52', '#7C6EE6', '#86EFAC'],
    });
  } catch {
    // Ignore confetti errors in headless environments
  }
}

interface MirasContextValue {
  viewMode: 'landing' | 'volunteer';
  enterVolunteerPortal: (tab?: NavTab) => void;
  goToLandingPage: () => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  userName: string;
  xp: number;
  currentLevel: MirasLevel;
  nextLevel: MirasLevel | null;
  levelProgressPercent: number;
  streakDays: number;
  checkedInToday: boolean;
  activeDaysOfMonth: number[];
  challenges: Challenge[];
  joinedChallengeIds: string[];
  completedStepIds: string[];
  completedChallengeIds: string[];
  earnedBadgeIds: string[];
  evidenceRecords: EvidenceRecord[];
  unlockedOpportunityIds: string[];
  joinedCommunityIds: string[];
  kudosGivenIds: string[];
  privacyAnonymous: boolean;
  soundEnabled: boolean;
  selectedTrack: TrackId;
  activeChallengeModalId: string | null;
  setActiveChallengeModalId: (id: string | null) => void;
  setSelectedTrack: (track: TrackId) => void;
  toggleSound: () => void;
  togglePrivacyAnonymous: () => void;
  checkInStreak: () => void;
  joinChallenge: (challengeId: string) => void;
  toggleChallengeStep: (challengeId: string, stepId: string) => void;
  completeChallenge: (challengeId: string, reflectionNote?: string) => void;
  addEvidenceRecord: (payload: Omit<EvidenceRecord, 'id' | 'dateLabel' | 'verified'>) => void;
  claimOpportunity: (opportunityId: string, title: string) => void;
  joinCommunityMission: (missionId: string, xpReward: number, title: string) => void;
  sendKudos: (entryId: string, recipientName: string) => void;
  leaderboard: LeaderboardEntry[];
  skillMasteryMap: Record<string, number>;
  mascotMood: MascotMood;
  mascotBubble: MascotBubbleMessage | null;
  dismissMascotBubble: () => void;
  triggerMascotMessage: (
    category: MascotDialogueCategory,
    mood?: MascotMood,
    ctaLabel?: string,
    ctaTab?: NavTab
  ) => void;
  pokeMascot: () => void;
  floatingXpEvents: FloatingXpEvent[];
  activeCelebration: CelebrationPayload | null;
  dismissCelebration: () => void;
  resetDemoProgress: () => void;
  // Volunteer Availability ("أنا جاهز / أنا جاهزة")
  availability: VolunteerAvailability;
  isAvailabilityActive: boolean;
  availabilityExpiredNotice: boolean;
  dismissAvailabilityExpiredNotice: () => void;
  saveAvailability: (next: Omit<VolunteerAvailability, 'isActive' | 'updatedAt'>) => {
    ok: boolean;
    error?: string;
  };
  deactivateAvailability: () => void;
  matchedNeeds: MatchResult[];
  matchedOpportunities: Array<{ opportunity: Opportunity; score: number; reason: string }>;
  joinedNeedIds: string[];
  joinOrganizationNeed: (needId: string, title: string, xpReward: number) => void;
  availableVolunteerPool: AnonymizedAvailableVolunteer[];
  // MIRAS AI Assistant
  aiRoleMode: AiRoleMode;
  setAiRoleMode: (mode: AiRoleMode) => void;
  aiMessages: AiChatMessage[];
  aiLoading: boolean;
  aiConfigured: boolean | null;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  sendAiMessage: (text: string, overrideRoleMode?: AiRoleMode) => Promise<void>;
  clearAiChat: (roleMode?: AiRoleMode) => void;
}

const MirasContext = createContext<MirasContextValue | null>(null);

export const MirasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PERSISTED_STATE,
          ...parsed,
          availability: {
            ...DEFAULT_AVAILABILITY,
            ...(parsed?.availability || {}),
          },
          joinedNeedIds: Array.isArray(parsed?.joinedNeedIds) ? parsed.joinedNeedIds : [],
          aiMessages: Array.isArray(parsed?.aiMessages) ? parsed.aiMessages : [],
        };
      }
    } catch {
      // Fallback to default
    }
    return DEFAULT_PERSISTED_STATE;
  });

  const [viewMode, setViewMode] = useState<'landing' | 'volunteer'>('landing');
  const [activeTab, setActiveTabRaw] = useState<NavTab>('journey');
  const [activeChallengeModalId, setActiveChallengeModalId] = useState<string | null>(null);
  const [mascotMood, setMascotMood] = useState<MascotMood>('encouraging');
  const [mascotBubble, setMascotBubble] = useState<MascotBubbleMessage | null>(null);
  const [floatingXpEvents, setFloatingXpEvents] = useState<FloatingXpEvent[]>([]);
  const [activeCelebration, setActiveCelebration] = useState<CelebrationPayload | null>(null);
  const [celebrationQueue, setCelebrationQueue] = useState<CelebrationPayload[]>([]);
  const [availabilityExpiredNotice, setAvailabilityExpiredNotice] = useState(false);

  const [aiRoleMode, setAiRoleMode] = useState<AiRoleMode>('volunteer');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  const lastMessageRef = useRef<Partial<Record<MascotDialogueCategory, string>>>({});
  const moodTimeoutRef = useRef<number | null>(null);
  const inactivityTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  // Automatic availability expiration when endDate has passed
  useEffect(() => {
    const today = getTodayISO();
    if (
      state.availability.isActive &&
      state.availability.endDate &&
      state.availability.endDate < today
    ) {
      setState((prev) => ({
        ...prev,
        availability: {
          ...prev.availability,
          isActive: false,
        },
      }));
      setAvailabilityExpiredNotice(true);
    }
  }, [state.availability.isActive, state.availability.endDate]);

  // Probe server AI availability status cleanly
  useEffect(() => {
    let active = true;
    fetch('/api/ai/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === 'boolean') {
          setAiConfigured(data.configured);
        }
      })
      .catch(() => {
        if (active) setAiConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const pickNonRepeatingMessage = useCallback((category: MascotDialogueCategory): string => {
    const pool = MASCOT_DIALOGUES[category] || MASCOT_DIALOGUES.spontaneous;
    const last = lastMessageRef.current[category];
    const candidates = pool.length > 1 ? pool.filter((m) => m !== last) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    lastMessageRef.current[category] = chosen;
    return chosen;
  }, []);

  const triggerMascotMessage = useCallback(
    (
      category: MascotDialogueCategory,
      mood: MascotMood = 'talking',
      ctaLabel?: string,
      ctaTab?: NavTab
    ) => {
      const text = pickNonRepeatingMessage(category);
      setMascotMood(mood);
      setMascotBubble({
        id: `${Date.now()}-${Math.random()}`,
        text,
        category,
        ctaLabel,
        ctaTab,
      });

      if (moodTimeoutRef.current) {
        window.clearTimeout(moodTimeoutRef.current);
      }
      moodTimeoutRef.current = window.setTimeout(() => {
        setMascotMood('idle');
      }, 4200);
    },
    [pickNonRepeatingMessage]
  );

  const enterVolunteerPortal = useCallback(
    (tab: NavTab = 'journey') => {
      setViewMode('volunteer');
      setActiveTabRaw(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => {
        triggerMascotMessage('welcome', 'encouraging', 'استكشف تحدي اليوم', 'challenges');
      }, 350);
    },
    [triggerMascotMessage]
  );

  const goToLandingPage = useCallback(() => {
    setViewMode('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Gentle inactivity encouragement timer (non-intrusive, active inside volunteer portal)
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimeoutRef.current) {
      window.clearTimeout(inactivityTimeoutRef.current);
    }
    inactivityTimeoutRef.current = window.setTimeout(() => {
      if (viewMode === 'volunteer' && !activeChallengeModalId && !activeCelebration) {
        triggerMascotMessage('inactivity', 'gentle', 'جرّب تحدي سريع', 'challenges');
      }
    }, 45000);
  }, [activeChallengeModalId, activeCelebration, triggerMascotMessage, viewMode]);

  useEffect(() => {
    resetInactivityTimer();
    const handleActivity = () => resetInactivityTimer();
    window.addEventListener('pointerdown', handleActivity);
    window.addEventListener('keydown', handleActivity);
    return () => {
      window.removeEventListener('pointerdown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      if (inactivityTimeoutRef.current) {
        window.clearTimeout(inactivityTimeoutRef.current);
      }
    };
  }, [resetInactivityTimer]);

  // Process queued celebration modals sequentially
  useEffect(() => {
    if (!activeCelebration && celebrationQueue.length > 0) {
      const [next, ...rest] = celebrationQueue;
      setActiveCelebration(next);
      setCelebrationQueue(rest);
    }
  }, [activeCelebration, celebrationQueue]);

  const queueCelebration = useCallback((payload: CelebrationPayload) => {
    setCelebrationQueue((prev) => [...prev, payload]);
  }, []);

  const spawnFloatingXp = useCallback((amount: number, label: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setFloatingXpEvents((prev) => [...prev, { id, amount, label }]);
    window.setTimeout(() => {
      setFloatingXpEvents((prev) => prev.filter((item) => item.id !== id));
    }, 2200);
  }, []);

  const evaluateUnlocksAndAwardXp = useCallback(
    (
      prevState: PersistedState,
      baseXpGain: number,
      xpLabel: string,
      overrides?: Partial<PersistedState>
    ): PersistedState => {
      const merged: PersistedState = {
        ...prevState,
        ...overrides,
      };

      let bonusXp = 0;
      const newlyUnlockedBadges: Badge[] = [];

      const tryUnlock = (badgeId: string, condition: boolean) => {
        if (condition && !merged.earnedBadgeIds.includes(badgeId)) {
          const badge = BADGES.find((b) => b.id === badgeId);
          if (badge) {
            merged.earnedBadgeIds = [...merged.earnedBadgeIds, badgeId];
            bonusXp += badge.xpBonus;
            newlyUnlockedBadges.push(badge);
          }
        }
      };

      tryUnlock('first-volunteer', merged.completedChallengeIds.length >= 1);
      tryUnlock('three-challenges', merged.completedChallengeIds.length >= 3);
      tryUnlock(
        'new-field-explorer',
        merged.completedChallengeIds.includes('outside-field-challenge')
      );
      tryUnlock('team-leader', merged.completedChallengeIds.includes('lead-team-challenge'));
      tryUnlock(
        'skill-teacher',
        merged.completedChallengeIds.includes('presenter-challenge') ||
          merged.completedChallengeIds.includes('teach-skill-challenge')
      );
      tryUnlock('streak-keeper', merged.streakDays >= 3);
      tryUnlock('impact-documenter', merged.evidenceRecords.length >= 3);
      tryUnlock('community-connector', merged.joinedCommunityIds.length >= 1);

      const totalGain = baseXpGain + bonusXp;
      const oldLevel = getLevelForXp(prevState.xp);
      const nextXp = prevState.xp + totalGain;
      const newLevel = getLevelForXp(nextXp);
      merged.xp = nextXp;

      if (totalGain > 0) {
        spawnFloatingXp(totalGain, xpLabel);
      }

      if (newlyUnlockedBadges.length > 0) {
        mirasSounds.badgeUnlock(merged.soundEnabled);
        fireMirasConfetti();
        newlyUnlockedBadges.forEach((badge) => {
          queueCelebration({
            id: `badge-${badge.id}-${Date.now()}`,
            type: 'badge',
            title: `وسام جديد: ${badge.title}`,
            subtitle: badge.description,
            xpAwarded: badge.xpBonus,
            badge,
          });
        });
        triggerMascotMessage('unlock_badge', 'celebrating');
      }

      if (newLevel.level > oldLevel.level) {
        mirasSounds.levelUp(merged.soundEnabled);
        fireMirasConfetti();
        queueCelebration({
          id: `lvl-${newLevel.level}-${Date.now()}`,
          type: 'levelup',
          title: `ترقية إلى مستوى: ${newLevel.title}`,
          subtitle: newLevel.subtitle,
          xpAwarded: 0,
          level: newLevel,
        });
        triggerMascotMessage('level_up', 'celebrating');
      }

      return merged;
    },
    [queueCelebration, spawnFloatingXp, triggerMascotMessage]
  );

  const setActiveTab = useCallback(
    (tab: NavTab) => {
      setActiveTabRaw(tab);
      if (tab === 'skills') {
        triggerMascotMessage('skills_tip', 'thinking');
      } else if (tab === 'community') {
        triggerMascotMessage('community_tip', 'encouraging');
      } else if (tab === 'challenges') {
        triggerMascotMessage('new_field', 'excited');
      }
    },
    [triggerMascotMessage]
  );

  const checkInStreak = useCallback(() => {
    setState((prev) => {
      if (prev.checkedInToday) return prev;
      const nextStreak = prev.streakDays + 1;
      const updatedDays = prev.activeDaysOfMonth.includes(30)
        ? prev.activeDaysOfMonth
        : [...prev.activeDaysOfMonth, 30];

      mirasSounds.xpEarned(prev.soundEnabled);
      fireMirasConfetti();
      triggerMascotMessage('streak', 'streak');

      return evaluateUnlocksAndAwardXp(prev, 25, 'تثبيت سلسلة اليوم 🔥', {
        streakDays: nextStreak,
        checkedInToday: true,
        activeDaysOfMonth: updatedDays,
      });
    });
  }, [evaluateUnlocksAndAwardXp, triggerMascotMessage]);

  const joinChallenge = useCallback(
    (challengeId: string) => {
      const challenge = INITIAL_CHALLENGES.find((c) => c.id === challengeId);
      setState((prev) => {
        if (prev.joinedChallengeIds.includes(challengeId)) return prev;
        mirasSounds.stepTick(prev.soundEnabled);
        return {
          ...prev,
          joinedChallengeIds: [...prev.joinedChallengeIds, challengeId],
        };
      });

      if (challenge?.isOutsideComfortZone) {
        triggerMascotMessage('new_field', 'excited');
      } else {
        triggerMascotMessage('start_challenge', 'excited');
      }
    },
    [triggerMascotMessage]
  );

  const toggleChallengeStep = useCallback((challengeId: string, stepId: string) => {
    setState((prev) => {
      const exists = prev.completedStepIds.includes(stepId);
      const nextSteps = exists
        ? prev.completedStepIds.filter((s) => s !== stepId)
        : [...prev.completedStepIds, stepId];

      const joined = prev.joinedChallengeIds.includes(challengeId)
        ? prev.joinedChallengeIds
        : [...prev.joinedChallengeIds, challengeId];

      if (!exists) {
        mirasSounds.stepTick(prev.soundEnabled);
      }

      return {
        ...prev,
        joinedChallengeIds: joined,
        completedStepIds: nextSteps,
      };
    });
  }, []);

  const completeChallenge = useCallback(
    (challengeId: string, reflectionNote?: string) => {
      const challenge = INITIAL_CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) return;

      setState((prev) => {
        if (prev.completedChallengeIds.includes(challengeId)) return prev;

        const allStepIds = challenge.steps.map((s) => s.id);
        const mergedSteps = Array.from(new Set([...prev.completedStepIds, ...allStepIds]));
        const mergedJoined = Array.from(new Set([...prev.joinedChallengeIds, challengeId]));
        const mergedCompleted = [...prev.completedChallengeIds, challengeId];

        const nextEvidence: EvidenceRecord[] = reflectionNote?.trim()
          ? [
              {
                id: `ev-${Date.now()}`,
                title: challenge.title,
                organization: challenge.partnerOrg,
                skillName: challenge.skillsGained[0] || 'مهارة تطوعية',
                hours: 2,
                dateLabel: 'نوفمبر 2026',
                impactSummary: reflectionNote.trim(),
                verified: true,
              },
              ...prev.evidenceRecords,
            ]
          : prev.evidenceRecords;

        mirasSounds.challengeComplete(prev.soundEnabled);
        fireMirasConfetti();

        queueCelebration({
          id: `chal-${challengeId}-${Date.now()}`,
          type: 'challenge',
          title: `أتممت: ${challenge.title}`,
          subtitle: `اكتسبت مهارات: ${challenge.skillsGained.join(' · ')}`,
          xpAwarded: challenge.xpReward,
        });

        triggerMascotMessage('complete_challenge', 'celebrating');

        return evaluateUnlocksAndAwardXp(prev, challenge.xpReward, challenge.title, {
          joinedChallengeIds: mergedJoined,
          completedStepIds: mergedSteps,
          completedChallengeIds: mergedCompleted,
          evidenceRecords: nextEvidence,
        });
      });

      setActiveChallengeModalId(null);
    },
    [evaluateUnlocksAndAwardXp, queueCelebration, triggerMascotMessage]
  );

  const addEvidenceRecord = useCallback(
    (payload: Omit<EvidenceRecord, 'id' | 'dateLabel' | 'verified'>) => {
      setState((prev) => {
        const record: EvidenceRecord = {
          ...payload,
          id: `ev-${Date.now()}`,
          dateLabel: 'نوفمبر 2026',
          verified: true,
        };
        mirasSounds.xpEarned(prev.soundEnabled);
        fireMirasConfetti();
        triggerMascotMessage('earn_xp', 'celebrating');

        return evaluateUnlocksAndAwardXp(prev, 35, 'توثيق أثر جديد', {
          evidenceRecords: [record, ...prev.evidenceRecords],
        });
      });
    },
    [evaluateUnlocksAndAwardXp, triggerMascotMessage]
  );

  const claimOpportunity = useCallback(
    (opportunityId: string, title: string) => {
      setState((prev) => {
        if (prev.unlockedOpportunityIds.includes(opportunityId)) return prev;
        mirasSounds.challengeComplete(prev.soundEnabled);
        fireMirasConfetti();
        triggerMascotMessage('complete_challenge', 'celebrating');
        return evaluateUnlocksAndAwardXp(prev, 30, `التقديم على: ${title}`, {
          unlockedOpportunityIds: [...prev.unlockedOpportunityIds, opportunityId],
        });
      });
    },
    [evaluateUnlocksAndAwardXp, triggerMascotMessage]
  );

  const joinCommunityMission = useCallback(
    (missionId: string, xpReward: number, title: string) => {
      setState((prev) => {
        if (prev.joinedCommunityIds.includes(missionId)) return prev;
        mirasSounds.xpEarned(prev.soundEnabled);
        fireMirasConfetti();
        triggerMascotMessage('community_tip', 'excited');
        return evaluateUnlocksAndAwardXp(prev, xpReward, `انضمام: ${title}`, {
          joinedCommunityIds: [...prev.joinedCommunityIds, missionId],
        });
      });
    },
    [evaluateUnlocksAndAwardXp, triggerMascotMessage]
  );

  const sendKudos = useCallback(
    (entryId: string, recipientName: string) => {
      setState((prev) => {
        if (prev.kudosGivenIds.includes(entryId)) return prev;
        mirasSounds.stepTick(prev.soundEnabled);
        triggerMascotMessage('earn_xp', 'encouraging');
        return evaluateUnlocksAndAwardXp(prev, 10, `تحية تشجيع لـ ${recipientName}`, {
          kudosGivenIds: [...prev.kudosGivenIds, entryId],
        });
      });
    },
    [evaluateUnlocksAndAwardXp, triggerMascotMessage]
  );

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const next = !prev.soundEnabled;
      if (next) {
        mirasSounds.stepTick(true);
      }
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const togglePrivacyAnonymous = useCallback(() => {
    setState((prev) => ({ ...prev, privacyAnonymous: !prev.privacyAnonymous }));
  }, []);

  const setSelectedTrack = useCallback((track: TrackId) => {
    setState((prev) => ({ ...prev, selectedTrack: track }));
  }, []);

  const dismissMascotBubble = useCallback(() => {
    setMascotBubble(null);
  }, []);

  const pokeMascot = useCallback(() => {
    mirasSounds.stepTick(state.soundEnabled);
    triggerMascotMessage('spontaneous', 'excited');
  }, [state.soundEnabled, triggerMascotMessage]);

  const dismissCelebration = useCallback(() => {
    setActiveCelebration(null);
  }, []);

  const resetDemoProgress = useCallback(() => {
    setState(DEFAULT_PERSISTED_STATE);
    localStorage.removeItem(STORAGE_KEY);
    setActiveCelebration(null);
    setCelebrationQueue([]);
    triggerMascotMessage('welcome', 'encouraging');
  }, [triggerMascotMessage]);

  const currentLevel = useMemo(() => getLevelForXp(state.xp), [state.xp]);
  const nextLevel = useMemo(() => getNextLevelForXp(state.xp), [state.xp]);

  const levelProgressPercent = useMemo(() => {
    if (!nextLevel) return 100;
    const span = nextLevel.minXp - currentLevel.minXp;
    const progress = state.xp - currentLevel.minXp;
    return Math.min(100, Math.max(4, Math.round((progress / span) * 100)));
  }, [currentLevel.minXp, nextLevel, state.xp]);

  const skillMasteryMap = useMemo(() => {
    const map: Record<string, number> = {};
    INITIAL_SKILLS.forEach((skill) => {
      let score = skill.baseLevel;
      if (skill.id === 'skill-communication') {
        if (state.completedChallengeIds.includes('presenter-challenge')) score += 25;
        if (state.completedChallengeIds.includes('discover-community-challenge')) score += 15;
      }
      if (skill.id === 'skill-leadership') {
        if (state.completedChallengeIds.includes('lead-team-challenge')) score += 35;
        if (state.completedChallengeIds.includes('launch-initiative-challenge')) score += 20;
      }
      if (skill.id === 'skill-adaptability') {
        if (state.completedChallengeIds.includes('outside-field-challenge')) score += 30;
        score += Math.min(20, state.joinedCommunityIds.length * 10);
      }
      if (skill.id === 'skill-digital') {
        if (state.completedChallengeIds.includes('teach-skill-challenge')) score += 25;
        if (state.completedChallengeIds.includes('document-impact-challenge')) score += 15;
      }
      score += Math.min(15, (state.evidenceRecords.length - INITIAL_EVIDENCE.length) * 6);
      map[skill.id] = Math.min(100, score);
    });
    return map;
  }, [
    state.completedChallengeIds,
    state.evidenceRecords.length,
    state.joinedCommunityIds.length,
  ]);

  const leaderboard = useMemo(() => {
    const entries: LeaderboardEntry[] = [
      ...INITIAL_LEADERBOARD.map((entry) => ({
        ...entry,
        kudosCount: entry.kudosCount + (state.kudosGivenIds.includes(entry.id) ? 1 : 0),
      })),
      {
        id: 'current-user',
        name: state.userName,
        anonymousAlias: 'أنت (مستكشف مِراس)',
        levelTitle: currentLevel.title,
        xp: state.xp,
        streakDays: state.streakDays,
        topSkill: 'القيادة والتواصل',
        isCurrentUser: true,
        kudosCount: 14,
      },
    ];
    return entries.sort((a, b) => b.xp - a.xp);
  }, [currentLevel.title, state.kudosGivenIds, state.streakDays, state.userName, state.xp]);

  const isAvailabilityActive = useMemo(
    () => isAvailabilityValid(state.availability),
    [state.availability]
  );

  const matchedNeeds = useMemo(
    () => matchVolunteerWithNeeds(state.availability, ORGANIZATION_NEEDS),
    [state.availability]
  );

  const matchedOpportunities = useMemo(() => {
    return OPPORTUNITIES.map((opportunity) => {
      const { score, reason } = scoreOpportunityCompatibility(
        state.availability,
        opportunity,
        state.xp
      );
      return { opportunity, score, reason };
    }).sort((a, b) => b.score - a.score);
  }, [state.availability, state.xp]);

  const availableVolunteerPool = useMemo<AnonymizedAvailableVolunteer[]>(() => {
    const pool = [...SAMPLE_AVAILABLE_VOLUNTEERS];
    if (isAvailabilityActive) {
      const totalVerifiedHours = state.evidenceRecords.reduce((acc, ev) => acc + ev.hours, 0);
      pool.unshift({
        id: 'current-user-anon',
        alias: 'أنت — مستكشف #904',
        readinessLabel: state.availability.readinessLabel,
        city: state.availability.city || 'الرياض',
        mode: state.availability.mode,
        startDate: state.availability.startDate,
        endDate: state.availability.endDate,
        skills: state.availability.skills,
        preferredTracks: state.availability.preferredTracks,
        preferences: state.availability.preferences,
        hoursPerWeek: state.availability.hoursPerWeek,
        verifiedHours: totalVerifiedHours,
        levelTitle: currentLevel.title,
        isCurrentUser: true,
      });
    }
    return pool;
  }, [currentLevel.title, isAvailabilityActive, state.availability, state.evidenceRecords]);

  const dismissAvailabilityExpiredNotice = useCallback(() => {
    setAvailabilityExpiredNotice(false);
  }, []);

  const saveAvailability = useCallback(
    (next: Omit<VolunteerAvailability, 'isActive' | 'updatedAt'>) => {
      const today = getTodayISO();
      if (!next.startDate || !next.endDate) {
        return { ok: false, error: 'يرجى تحديد تاريخ البداية والنهاية لفترة التفرغ.' };
      }
      if (next.startDate > next.endDate) {
        return { ok: false, error: 'يجب أن يكون تاريخ انتهاء الجاهزية بعد تاريخ البداية أو مساوياً له.' };
      }
      if (next.endDate < today) {
        return { ok: false, error: 'تاريخ النهاية المختار قد انتهى بالفعل، يرجى اختيار فترة حالية أو قادمة.' };
      }
      if (next.preferences.length === 0) {
        return { ok: false, error: 'اختر تفضيلاً تطوعياً واحداً على الأقل لنرشّح لك الفرص المناسبة.' };
      }

      const nextAvailability: VolunteerAvailability = {
        ...next,
        isActive: true,
        updatedAt: new Date().toISOString(),
      };

      setAvailabilityExpiredNotice(false);
      setState((prev) => {
        const firstTime = !prev.availabilityRewardClaimed;
        mirasSounds.xpEarned(prev.soundEnabled);
        if (firstTime) {
          fireMirasConfetti();
          return evaluateUnlocksAndAwardXp(prev, 20, 'تفعيل حالة: أنا جاهز للتطوع 🌱', {
            availability: nextAvailability,
            availabilityRewardClaimed: true,
          });
        }
        return {
          ...prev,
          availability: nextAvailability,
        };
      });

      triggerMascotMessage('start_challenge', 'excited', 'استعرض الفرص المطابقة', 'opportunities');
      return { ok: true };
    },
    [evaluateUnlocksAndAwardXp, triggerMascotMessage]
  );

  const deactivateAvailability = useCallback(() => {
    setState((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        isActive: false,
        updatedAt: new Date().toISOString(),
      },
    }));
    triggerMascotMessage('inactivity', 'gentle');
  }, [triggerMascotMessage]);

  const joinOrganizationNeed = useCallback(
    (needId: string, title: string, xpReward: number) => {
      setState((prev) => {
        if (prev.joinedNeedIds.includes(needId)) return prev;
        mirasSounds.challengeComplete(prev.soundEnabled);
        fireMirasConfetti();
        triggerMascotMessage('complete_challenge', 'celebrating');
        return evaluateUnlocksAndAwardXp(prev, xpReward, `تلبية احتياج: ${title}`, {
          joinedNeedIds: [...prev.joinedNeedIds, needId],
        });
      });
    },
    [evaluateUnlocksAndAwardXp, triggerMascotMessage]
  );

  const clearAiChat = useCallback((mode?: AiRoleMode) => {
    setState((prev) => ({
      ...prev,
      aiMessages: mode ? prev.aiMessages.filter((m) => m.roleMode !== mode) : [],
    }));
  }, []);

  const sendAiMessage = useCallback(
    async (text: string, overrideRoleMode?: AiRoleMode) => {
      const trimmed = text.trim();
      if (!trimmed || aiLoading) return;

      const roleToUse = overrideRoleMode ?? aiRoleMode;
      const userMsg: AiChatMessage = {
        id: `ai-u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
        roleMode: roleToUse,
      };

      const priorHistory = state.aiMessages
        .filter((m) => m.roleMode === roleToUse && !m.isError)
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));

      setState((prev) => ({
        ...prev,
        aiMessages: [...prev.aiMessages, userMsg],
      }));
      setAiLoading(true);
      setMascotMood('thinking');

      const contextSnapshot = {
        currentPage: activeTab,
        roleMode: roleToUse,
        volunteerProfile: {
          name: state.userName,
          xp: state.xp,
          level: currentLevel.title,
          streakDays: state.streakDays,
          completedChallengesCount: state.completedChallengeIds.length,
          completedChallenges: INITIAL_CHALLENGES.filter((c) =>
            state.completedChallengeIds.includes(c.id)
          ).map((c) => c.title),
          joinedChallenges: INITIAL_CHALLENGES.filter((c) =>
            state.joinedChallengeIds.includes(c.id)
          ).map((c) => c.title),
          skillsMastery: INITIAL_SKILLS.map((s) => ({
            name: s.name,
            levelPercent: skillMasteryMap[s.id] ?? s.baseLevel,
          })),
          verifiedEvidenceCount: state.evidenceRecords.length,
          verifiedHours: state.evidenceRecords.reduce((sum, ev) => sum + ev.hours, 0),
          availability: {
            isActive: isAvailabilityActive,
            label: state.availability.readinessLabel,
            startDate: state.availability.startDate,
            endDate: state.availability.endDate,
            mode: state.availability.mode,
            skills: state.availability.skills,
            preferredTracks: state.availability.preferredTracks,
            city: state.availability.city,
          },
        },
        availableChallengesCatalog: INITIAL_CHALLENGES.map((c) => ({
          title: c.title,
          track: c.trackLabel,
          difficulty: c.difficulty,
          xp: c.xpReward,
          outsideComfortZone: Boolean(c.isOutsideComfortZone),
          skills: c.skillsGained,
        })),
        organizationNeeds: ORGANIZATION_NEEDS.map((n) => ({
          title: n.title,
          organization: n.organization,
          track: n.trackLabel,
          mode: n.mode,
          location: n.location,
          requiredSkills: n.requiredSkills,
        })),
        anonymizedAvailableVolunteers: availableVolunteerPool.map((v) => ({
          alias: v.alias,
          city: v.city,
          mode: v.mode,
          dates: `${v.startDate} إلى ${v.endDate}`,
          skills: v.skills,
          hoursPerWeek: v.hoursPerWeek,
          level: v.levelTitle,
        })),
      };

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            roleMode: roleToUse,
            history: priorHistory,
            contextSnapshot,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.reply) {
          const errorMsg =
            data?.error || 'تعذر الحصول على رد من مساعد مِراس حالياً. يرجى المحاولة لاحقاً.';
          if (res.status === 503) {
            setAiConfigured(false);
          }
          setState((prev) => ({
            ...prev,
            aiMessages: [
              ...prev.aiMessages,
              {
                id: `ai-e-${Date.now()}`,
                role: 'assistant',
                text: errorMsg,
                timestamp: new Date().toLocaleTimeString('ar-SA', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                roleMode: roleToUse,
                isError: true,
              },
            ],
          }));
          setMascotMood('gentle');
        } else {
          setAiConfigured(true);
          setState((prev) => ({
            ...prev,
            aiMessages: [
              ...prev.aiMessages,
              {
                id: `ai-a-${Date.now()}`,
                role: 'assistant',
                text: data.reply,
                timestamp: new Date().toLocaleTimeString('ar-SA', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                roleMode: roleToUse,
              },
            ],
          }));
          setMascotMood('encouraging');
        }
      } catch {
        setState((prev) => ({
          ...prev,
          aiMessages: [
            ...prev.aiMessages,
            {
              id: `ai-e-${Date.now()}`,
              role: 'assistant',
              text: 'تعذر الاتصال بالخادم لإرسال الرسالة. تأكد من تشغيل الخادم ثم أعد المحاولة.',
              timestamp: new Date().toLocaleTimeString('ar-SA', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              roleMode: roleToUse,
              isError: true,
            },
          ],
        }));
        setMascotMood('gentle');
      } finally {
        setAiLoading(false);
      }
    },
    [
      activeTab,
      aiLoading,
      aiRoleMode,
      availableVolunteerPool,
      currentLevel.title,
      isAvailabilityActive,
      skillMasteryMap,
      state.aiMessages,
      state.availability,
      state.completedChallengeIds,
      state.evidenceRecords,
      state.joinedChallengeIds,
      state.streakDays,
      state.userName,
      state.xp,
    ]
  );

  const value: MirasContextValue = {
    viewMode,
    enterVolunteerPortal,
    goToLandingPage,
    activeTab,
    setActiveTab,
    userName: state.userName,
    xp: state.xp,
    currentLevel,
    nextLevel,
    levelProgressPercent,
    streakDays: state.streakDays,
    checkedInToday: state.checkedInToday,
    activeDaysOfMonth: state.activeDaysOfMonth,
    challenges: INITIAL_CHALLENGES,
    joinedChallengeIds: state.joinedChallengeIds,
    completedStepIds: state.completedStepIds,
    completedChallengeIds: state.completedChallengeIds,
    earnedBadgeIds: state.earnedBadgeIds,
    evidenceRecords: state.evidenceRecords,
    unlockedOpportunityIds: state.unlockedOpportunityIds,
    joinedCommunityIds: state.joinedCommunityIds,
    kudosGivenIds: state.kudosGivenIds,
    privacyAnonymous: state.privacyAnonymous,
    soundEnabled: state.soundEnabled,
    selectedTrack: state.selectedTrack,
    activeChallengeModalId,
    setActiveChallengeModalId,
    setSelectedTrack,
    toggleSound,
    togglePrivacyAnonymous,
    checkInStreak,
    joinChallenge,
    toggleChallengeStep,
    completeChallenge,
    addEvidenceRecord,
    claimOpportunity,
    joinCommunityMission,
    sendKudos,
    leaderboard,
    skillMasteryMap,
    mascotMood,
    mascotBubble,
    dismissMascotBubble,
    triggerMascotMessage,
    pokeMascot,
    floatingXpEvents,
    activeCelebration,
    dismissCelebration,
    resetDemoProgress,
    availability: state.availability,
    isAvailabilityActive,
    availabilityExpiredNotice,
    dismissAvailabilityExpiredNotice,
    saveAvailability,
    deactivateAvailability,
    matchedNeeds,
    matchedOpportunities,
    joinedNeedIds: state.joinedNeedIds,
    joinOrganizationNeed,
    availableVolunteerPool,
    aiRoleMode,
    setAiRoleMode,
    aiMessages: state.aiMessages,
    aiLoading,
    aiConfigured,
    aiDrawerOpen,
    setAiDrawerOpen,
    sendAiMessage,
    clearAiChat,
  };

  return <MirasContext.Provider value={value}>{children}</MirasContext.Provider>;
};

export function useMiras() {
  const ctx = useContext(MirasContext);
  if (!ctx) throw new Error('useMiras must be used inside MirasProvider');
  return ctx;
}
