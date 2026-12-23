import React from 'react';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { WelcomeView } from './components/welcome/WelcomeView';
import { ChildHomeView } from './components/worlds/ChildHomeView';
import { LearningWorldView } from './components/worlds/LearningWorldView';
import { RewardsView } from './components/worlds/RewardsView';
import { PlayZoneView } from './components/playzone/PlayZoneView';
import { AskAnswerView } from './components/ask/AskAnswerView';
import { StoryCornerView } from './components/stories/StoryCornerView';
import { TraceWriteView } from './components/tracing/TraceWriteView';
import { MusicLullabiesView } from './components/music/MusicLullabiesView';
import { ParentPortalView } from './components/parent/ParentPortalView';
import { PricingView } from './components/pricing/PricingView';
import { TeacherStudioView } from './components/teacher/TeacherStudioView';

const ActiveViewRouter: React.FC = () => {
  const { view } = useApp();

  switch (view) {
    case 'welcome':
      return <WelcomeView />;
    case 'parent_auth':
    case 'parent_dashboard':
      return <ParentPortalView />;
    case 'child_home':
      return <ChildHomeView />;
    case 'learning_world':
      return <LearningWorldView />;
    case 'play_zone':
      return <PlayZoneView />;
    case 'ask_answer':
      return <AskAnswerView />;
    case 'story_corner':
      return <StoryCornerView />;
    case 'trace_write':
      return <TraceWriteView />;
    case 'music_lullabies':
      return <MusicLullabiesView />;
    case 'rewards':
      return <RewardsView />;
    case 'pricing':
      return <PricingView />;
    case 'teacher_studio':
      return <TeacherStudioView />;
    default:
      return <WelcomeView />;
  }
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell>
          <ActiveViewRouter />
        </AppShell>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
