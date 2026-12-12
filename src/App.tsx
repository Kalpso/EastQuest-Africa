import React from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PassportPage } from './pages/PassportPage.tsx';
import { ExploreGemsPage } from './pages/ExploreGemsPage.tsx';
import { ChallengesPage } from './pages/ChallengesPage.tsx';
import { MigrationTrackerPage } from './pages/MigrationTrackerPage.tsx';
import { GuidesPage } from './pages/GuidesPage.tsx';
import { ExperiencesPage } from './pages/ExperiencesPage.tsx';
import { QuizPage } from './pages/QuizPage.tsx';
import { AssistantView, IdentifyView } from './pages/AssistantIdentifyPage.tsx';
import { SunTrackerPage } from './pages/SunTrackerPage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { LeaderboardPage, RewardsPage, JournalPage } from './pages/LeaderboardSocialPage.tsx';
import {
  BookingsTripsPage,
  SettingsPrivacyPage,
  GuidePortalPage,
  VendorPortalPage,
  AdminPage,
} from './pages/RoleDashboards.tsx';

const RouteView: React.FC = () => {
  const { route } = useApp();
  const clean = route === '/' ? '/' : route.replace(/\/+$/, '');

  if (clean === '/') return <HomePage />;
  if (clean === '/quiz') return <QuizPage />;
  if (clean === '/explore') return <ExploreGemsPage defaultGemsOnly={false} />;
  if (clean === '/gems') return <ExploreGemsPage defaultGemsOnly={true} />;
  if (clean === '/challenges') return <ChallengesPage />;
  if (clean.startsWith('/challenges/')) return <ChallengesPage slug={clean.replace('/challenges/', '')} />;
  if (clean === '/migration') return <MigrationTrackerPage />;
  if (clean === '/guides') return <GuidesPage />;
  if (clean.startsWith('/guides/')) return <GuidesPage slug={clean.replace('/guides/', '')} />;
  if (clean === '/experiences') return <ExperiencesPage mode="all" />;
  if (clean.startsWith('/experiences/')) return <ExperiencesPage slug={clean.replace('/experiences/', '')} />;
  if (clean === '/culture') return <ExperiencesPage mode="culture" />;
  if (clean === '/extreme') return <ExperiencesPage mode="extreme" />;
  if (clean === '/sun') return <SunTrackerPage />;
  if (clean === '/shop') return <ShopPage />;
  if (clean === '/leaderboard') return <LeaderboardPage />;
  if (clean === '/identify') return <IdentifyView />;
  if (clean === '/assistant') return <AssistantView />;
  if (clean === '/passport' || clean === '/passport/stamps') return <PassportPage />;
  if (clean === '/trips' || clean === '/bookings') return <BookingsTripsPage />;
  if (clean === '/rewards') return <RewardsPage />;
  if (clean === '/journal') return <JournalPage />;
  if (clean === '/settings') return <SettingsPrivacyPage />;
  if (clean.startsWith('/guide/')) return <GuidePortalPage />;
  if (clean.startsWith('/vendor/')) return <VendorPortalPage />;
  if (clean === '/admin') return <AdminPage />;

  return <HomePage />;
};

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <RouteView />
      </Layout>
    </AppProvider>
  );
}
