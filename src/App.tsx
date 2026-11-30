import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MirasProvider, useMiras } from './context/MirasContext';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { UserStatsHeader } from './components/layout/UserStatsHeader';
import { JourneyAdventureView } from './components/journey/JourneyAdventureView';
import { ChallengesHubView } from './components/challenges/ChallengesHubView';
import { OpportunitiesView } from './components/opportunities/OpportunitiesView';
import { VolunteerAvailabilityView } from './components/availability/VolunteerAvailabilityView';
import { ImpactDashboardView } from './components/impact/ImpactDashboardView';
import { MirasAiFloatingAssistant, MirasAiView } from './components/assistant/MirasAiView';
import { SkillsImpactView } from './components/skills/SkillsImpactView';
import { CommunityView } from './components/community/CommunityView';
import { AchievementsView } from './components/achievements/AchievementsView';
import { ChallengeActionModal } from './components/challenges/ChallengeActionModal';
import { MascotCompanionDock } from './components/mascot/MascotCompanionDock';
import { FloatingXpOverlay } from './components/feedback/FloatingXpOverlay';
import { CelebrationOverlay } from './components/feedback/CelebrationOverlay';
import { MirasLandingView } from './components/landing/MirasLandingView';

const MirasShell: React.FC = () => {
  const { viewMode, activeTab } = useMiras();

  if (viewMode === 'landing') {
    return (
      <>
        <MirasLandingView />
        <ChallengeActionModal />
      </>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF7EE] text-[#16291F] lg:pr-[256px]">
      <Sidebar />
      <UserStatsHeader />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'journey' && <JourneyAdventureView />}
            {activeTab === 'challenges' && <ChallengesHubView />}
            {activeTab === 'opportunities' && <OpportunitiesView />}
            {activeTab === 'availability' && <VolunteerAvailabilityView />}
            {activeTab === 'impact' && <ImpactDashboardView />}
            {activeTab === 'assistant' && <MirasAiView />}
            {activeTab === 'skills' && <SkillsImpactView />}
            {activeTab === 'community' && <CommunityView />}
            {activeTab === 'achievements' && <AchievementsView />}
          </motion.div>
        </AnimatePresence>
      </main>

      <MobileNav />
      <MascotCompanionDock />
      <MirasAiFloatingAssistant />
      <ChallengeActionModal />
      <FloatingXpOverlay />
      <CelebrationOverlay />
    </div>
  );
};

export default function App() {
  return (
    <MirasProvider>
      <MirasShell />
    </MirasProvider>
  );
}
